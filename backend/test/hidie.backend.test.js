const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHidieAppModule } = require("../src/app.module.ts");
const { ForbiddenException, BadRequestException, ConflictException } = require("../src/common/nestjs-runtime.ts");
const {
  ApprovalStatus,
  DeliveryPreference,
  SessionRole,
  WhatsAppDeliveryStatus,
  WhatsAppSourceType,
} = require("../src/hidie/hidie.types.ts");

const OWNER = {
  userId: "owner_alice",
  handle: "@alice_konva",
  role: SessionRole.REGISTERED_USER,
};

const OTHER_REGISTERED = {
  userId: "reg_charlie",
  handle: "@charlie",
  role: SessionRole.REGISTERED_USER,
};

const WHATSAPP_GUEST = {
  userId: "guest_wa_001",
  handle: "Guest#001",
  role: SessionRole.HIDIE_WHATSAPP_GUEST,
  verifiedWhatsappE164: "+260971112233",
};

test("NestJS backend enforces Guest permissions vs strict comment, inbox, chat, notification, and private-profile restrictions", () => {
  const { hidieService, hidieController } = createHidieAppModule();

  hidieService.posts.set("post_1", {
    postId: "post_1",
    authorUserId: OWNER.userId,
    authorHandle: OWNER.handle,
    content: "Public drop on KONVA",
    visibility: "PUBLIC",
    createdAtIso: new Date().toISOString(),
  });
  hidieService.privateProfiles.set(OWNER.userId, {
    userId: OWNER.userId,
    username: OWNER.handle,
    email: "alice@konva.app",
    phoneE164: "+260970000001",
    bio: "Private owner bio",
  });
  hidieService.notificationsByUser.set(OWNER.userId, [
    {
      notificationId: "notif_1",
      userId: OWNER.userId,
      title: "HIDIE Approval Pending",
      detail: "New submission waiting review",
      createdAtIso: new Date().toISOString(),
    },
  ]);

  const link = hidieController.createShareLink({ actor: OWNER }, { title: "Ask Alice" });

  // Guest allowed: read public feed posts
  const feed = hidieController.getPublicPosts({ actor: WHATSAPP_GUEST });
  assert.equal(feed.posts.length, 1);

  // Guest allowed: submit HIDIE message with WHATSAPP delivery preference
  const submitted = hidieController.submitHidieMessage(
    { actor: WHATSAPP_GUEST },
    {
      shareLinkId: link.linkId,
      promptText: "Respectful question for Alice",
      senderAlias: "Secret Fan",
      deliveryPreference: DeliveryPreference.WHATSAPP,
      recipientWhatsappE164: "+260971112233",
      whatsappNumberVerified: true,
    },
  );
  // Mandatory rule: choosing WHATSAPP NEVER automatically authorizes sends
  assert.equal(submitted.autoSendAuthorized, false);

  // Guest allowed: access their secure tracking page
  const tracking = hidieController.getTrackingPage({ actor: WHATSAPP_GUEST }, submitted.trackingToken);
  assert.equal(tracking.messageId, submitted.messageId);
  assert.equal(tracking.authorizedResponseText, null);

  // Guest RESTRICTED: cannot view or submit comments
  assert.throws(
    () => hidieController.getPostComments({ actor: WHATSAPP_GUEST }, "post_1"),
    ForbiddenException,
  );
  assert.throws(
    () => hidieController.createPostComment({ actor: WHATSAPP_GUEST }, "post_1", { body: "Guest comment" }),
    ForbiddenException,
  );

  // Guest RESTRICTED: cannot access HIDIE inbox, approvals, conversations, private profiles, or push notifications
  assert.throws(() => hidieController.getHidieInbox({ actor: WHATSAPP_GUEST }), ForbiddenException);
  assert.throws(() => hidieController.getHidieApprovals({ actor: WHATSAPP_GUEST }), ForbiddenException);
  assert.throws(() => hidieController.getRegisteredConversations({ actor: WHATSAPP_GUEST }), ForbiddenException);
  assert.throws(() => hidieController.getPrivateProfile({ actor: WHATSAPP_GUEST }, OWNER.userId), ForbiddenException);
  assert.throws(() => hidieController.getPushNotifications({ actor: WHATSAPP_GUEST }), ForbiddenException);

  // Registered KONVA user ALLOWED on all registered endpoints
  const comment = hidieController.createPostComment(
    { actor: OTHER_REGISTERED },
    "post_1",
    { body: "Registered member comment" },
  );
  assert.equal(comment.body, "Registered member comment");
  assert.equal(hidieController.getPostComments({ actor: OTHER_REGISTERED }, "post_1").comments.length, 1);
  assert.equal(hidieController.getHidieInbox({ actor: OWNER }).messages.length, 1);
  assert.equal(hidieController.getHidieApprovals({ actor: OWNER }).approvals.length, 1);
  assert.equal(hidieController.getPushNotifications({ actor: OWNER }).notifications.length, 1);
  assert.equal(hidieController.getRegisteredConversations({ actor: OWNER }).conversations.length, 1);
  assert.equal(hidieController.getPrivateProfile({ actor: OWNER }, OWNER.userId).email, "alice@konva.app");
});

test("NestJS backend enforces explicit Send Message Through WhatsApp rules: preview, single-message, audit, dedup, and no auto-forward", () => {
  const { hidieController, whatsappTransport } = createHidieAppModule();

  const link = hidieController.createShareLink({ actor: OWNER }, { title: "HIDIE Box" });
  const msg = hidieController.submitHidieMessage(
    { actor: WHATSAPP_GUEST },
    {
      shareLinkId: link.linkId,
      promptText: "When is the next show?",
      deliveryPreference: DeliveryPreference.WHATSAPP,
      recipientWhatsappE164: "+260971112233",
      whatsappNumberVerified: true,
    },
  );

  // Owner approves and drafts a response — still must NOT dispatch automatically to WhatsApp
  hidieController.moderateHidieMessage(
    { actor: OWNER },
    msg.messageId,
    { approvalStatus: ApprovalStatus.APPROVED },
  );
  const responded = hidieController.respondToHidieMessage(
    { actor: OWNER },
    msg.messageId,
    { responseText: "This Friday at 20:00 CAT!", authorizeForTrackingPage: true },
  );
  assert.equal(whatsappTransport.dispatches.length, 0);

  // Reject unconfirmed or implicit dispatch
  assert.throws(
    () =>
      hidieController.sendMessageThroughWhatsApp(
        { actor: OWNER },
        {
          conversationId: responded.conversationId,
          selectedMessageId: responded.selectedResponseId,
          selectedMessageText: responded.selectedResponseText,
          sourceType: WhatsAppSourceType.HIDIE_RESPONSE,
          recipientWhatsappE164: "+260971112233",
          recipientWhatsappVerified: true,
          explicitUserInitiated: true,
          previewConfirmed: false,
        },
      ),
    BadRequestException,
  );

  // Reject forwarding comments, replies, full conversations, other users' messages, private notifications
  for (const forbiddenSource of [
    WhatsAppSourceType.COMMENT,
    WhatsAppSourceType.REPLY,
    WhatsAppSourceType.CONVERSATION_BULK,
    WhatsAppSourceType.OTHER_USER_MESSAGE,
    WhatsAppSourceType.PRIVATE_NOTIFICATION,
  ]) {
    assert.throws(
      () =>
        hidieController.sendMessageThroughWhatsApp(
          { actor: OWNER },
          {
            conversationId: responded.conversationId,
            selectedMessageId: responded.selectedResponseId,
            selectedMessageText: responded.selectedResponseText,
            sourceType: forbiddenSource,
            recipientWhatsappE164: "+260971112233",
            recipientWhatsappVerified: true,
            explicitUserInitiated: true,
            previewConfirmed: true,
          },
        ),
      ForbiddenException,
    );
  }

  // Reject unauthorized non-participant / non-post-owner user
  assert.throws(
    () =>
      hidieController.sendMessageThroughWhatsApp(
        { actor: OTHER_REGISTERED },
        {
          conversationId: responded.conversationId,
          selectedMessageId: responded.selectedResponseId,
          selectedMessageText: responded.selectedResponseText,
          sourceType: WhatsAppSourceType.HIDIE_RESPONSE,
          recipientWhatsappE164: "+260971112233",
          recipientWhatsappVerified: true,
          explicitUserInitiated: true,
          previewConfirmed: true,
        },
      ),
    ForbiddenException,
  );

  // Valid explicit confirmed single-message WhatsApp send succeeds & records full audit fields
  const audit = hidieController.sendMessageThroughWhatsApp(
    { actor: OWNER },
    {
      conversationId: responded.conversationId,
      selectedMessageId: responded.selectedResponseId,
      selectedMessageText: responded.selectedResponseText,
      sourceType: WhatsAppSourceType.HIDIE_RESPONSE,
      recipientWhatsappE164: "+260971112233",
      recipientWhatsappVerified: true,
      explicitUserInitiated: true,
      previewConfirmed: true,
    },
  );
  assert.equal(audit.senderUserId, OWNER.userId);
  assert.equal(audit.recipientWhatsappE164, "+260971112233");
  assert.equal(audit.conversationId, responded.conversationId);
  assert.equal(audit.selectedMessageId, responded.selectedResponseId);
  assert.equal(audit.deliveryStatus, WhatsAppDeliveryStatus.SENT);
  assert.ok(audit.timestampIso.length > 0);
  assert.equal(whatsappTransport.dispatches.length, 1);

  // Guest tracking page now reflects individually authorized WhatsApp response
  const guestTracking = hidieController.getTrackingPage({ actor: WHATSAPP_GUEST }, responded.trackingToken);
  assert.equal(guestTracking.authorizedResponseText, "This Friday at 20:00 CAT!");
  assert.equal(guestTracking.whatsappDeliveryStatus, WhatsAppDeliveryStatus.SENT);

  // Duplicate send for the exact same response & conversation is strictly prevented
  assert.throws(
    () =>
      hidieController.sendMessageThroughWhatsApp(
        { actor: OWNER },
        {
          conversationId: responded.conversationId,
          selectedMessageId: responded.selectedResponseId,
          selectedMessageText: responded.selectedResponseText,
          sourceType: WhatsAppSourceType.HIDIE_RESPONSE,
          recipientWhatsappE164: "+260971112233",
          recipientWhatsappVerified: true,
          explicitUserInitiated: true,
          previewConfirmed: true,
        },
      ),
    ConflictException,
  );
  assert.equal(whatsappTransport.dispatches.length, 1);
});
