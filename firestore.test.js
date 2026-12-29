const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_uid_123";
const BOB_UID = "bob_uid_456";
const ADMIN_UID = "konva_admin_999";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

function pastDate(offsetMs = 2000) {
  return new Date(Date.now() - offsetMs);
}

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

function buildValidUserProfile(uid) {
  const ts = pastDate(5000);
  return {
    userId: uid,
    username: "@alice_konva",
    displayName: "Alice Konva",
    email: "alice@konva.app",
    countryIso: "ZM",
    authMethod: "Google (Credential Manager)",
    ageVerified18Plus: false,
    profileMode: "OPEN",
    profileThemeId: "KONVA_NEON",
    bio: "Creator & photographer",
    location: "Lusaka",
    websiteUrl: "https://konva.app/@alice",
    createdAt: ts,
    updatedAt: ts,
  };
}

test("Unauthenticated users cannot read or write protected KONVA collections", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).get());
  await assertFails(unauthDb.collection("posts").where("visibility", "==", "PUBLIC").get());
  await assertFails(unauthDb.collection("stories").where("privacy", "==", "PUBLIC").get());
  await assertFails(unauthDb.collection("publicProfiles").where("publicListing", "==", true).get());
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).set(buildValidUserProfile(ALICE_UID)));
});

test("User private profile: owner create, partial update, no id field, and cross-user isolation", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();

  // Valid create matching UserPrivateProfileDoc.toCreateMap()
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set(buildValidUserProfile(ALICE_UID))
  );

  // Reject @DocumentId 'id' leakage inside payload
  await assertFails(
    aliceDb.collection("users").doc(BOB_UID).set({
      ...buildValidUserProfile(ALICE_UID),
      id: ALICE_UID,
    })
  );

  // Reject client privilege escalation via admin fields
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      konvaAdmin: true,
      updatedAt: pastDate(1000),
    })
  );

  // Reject setting ageVerified18Plus = true directly on initial create
  await assertFails(
    bobDb.collection("users").doc(BOB_UID).set({
      ...buildValidUserProfile(BOB_UID),
      ageVerified18Plus: true,
    })
  );

  // Reject tampered future timestamp
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      bio: "Future edit",
      updatedAt: new Date(Date.now() + 120000),
    })
  );

  // Valid partial update matching UserPrivateProfileDoc.toProfileUpdateMap()
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      bio: "Updated bio",
      location: "Ndola",
      updatedAt: pastDate(1000),
    })
  );

  // Cross-user isolation on users/{userId}
  await assertFails(bobDb.collection("users").doc(ALICE_UID).get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).update({ bio: "Hijacked", updatedAt: pastDate() }));
  await assertFails(aliceDb.collection("users").get());
  await assertSucceeds(aliceDb.collection("users").where("userId", "==", ALICE_UID).get());
});

test("Age assurance 18+: strictly DOB + attestations only, no ID documents, owner isolated", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const ts = pastDate(3000);

  // Ensure user doc exists first
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set(buildValidUserProfile(ALICE_UID))
  );

  // Reject minor age (< 18)
  await assertFails(
    aliceDb.collection("ageAssurance").doc(ALICE_UID).set({
      userId: ALICE_UID,
      birthYear: 2012,
      birthMonth: 5,
      birthDay: 14,
      calculatedAgeYears: 14,
      confirmed18PlusCheckbox: true,
      performerConsentAttested: true,
      legalEligibilityAttested: true,
      privacyAssuranceMethod: "DOB_AND_18_PLUS_ATTESTATION",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Reject any national ID or document fields
  await assertFails(
    aliceDb.collection("ageAssurance").doc(ALICE_UID).set({
      userId: ALICE_UID,
      birthYear: 1998,
      birthMonth: 5,
      birthDay: 14,
      calculatedAgeYears: 28,
      confirmed18PlusCheckbox: true,
      performerConsentAttested: true,
      legalEligibilityAttested: true,
      privacyAssuranceMethod: "DOB_AND_18_PLUS_ATTESTATION",
      nationalIdNumber: "123456/78/1",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Valid DOB-only attestation matches AgeAssuranceDoc.toCreateMap()
  await assertSucceeds(
    aliceDb.collection("ageAssurance").doc(ALICE_UID).set({
      userId: ALICE_UID,
      birthYear: 1998,
      birthMonth: 5,
      birthDay: 14,
      calculatedAgeYears: 28,
      confirmed18PlusCheckbox: true,
      performerConsentAttested: true,
      legalEligibilityAttested: true,
      privacyAssuranceMethod: "DOB_AND_18_PLUS_ATTESTATION",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Updating user profile's ageVerified18Plus flag succeeds
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      ageVerified18Plus: true,
      updatedAt: pastDate(1000),
    })
  );

  // Bob cannot read Alice's ageAssurance record
  await assertFails(bobDb.collection("ageAssurance").doc(ALICE_UID).get());
});

test("Posts, comments & stories: Kotlin create payloads, query filters, and ownership checks", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const ts = pastDate(4000);

  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).set(buildValidUserProfile(ALICE_UID)));
  await assertSucceeds(
    bobDb.collection("users").doc(BOB_UID).set({
      ...buildValidUserProfile(BOB_UID),
      username: "@bob_konva",
      displayName: "Bob Konva",
      email: "bob@konva.app",
    })
  );

  // CommunityPostDoc.toCreateMap()
  await assertSucceeds(
    aliceDb.collection("posts").doc("post_1").set({
      authorUserId: ALICE_UID,
      authorHandle: "@alice_konva",
      authorDisplayName: "Alice Konva",
      anonymous: false,
      anonymousAlias: "Anon Member",
      content: "Hello KONVA network",
      caption: "First drop",
      hashtags: ["#konva"],
      mediaUris: [],
      mediaType: "NONE",
      visibility: "PUBLIC",
      moderationStatus: "VERIFIED",
      pulseCount: 0,
      edited: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Filtered repository query matches observePublicPosts()
  await assertSucceeds(aliceDb.collection("posts").where("visibility", "==", "PUBLIC").get());
  await assertSucceeds(bobDb.collection("posts").where("visibility", "==", "PUBLIC").get());

  // Unfiltered posts list rejected
  await assertFails(bobDb.collection("posts").get());

  // Bob can pulse (+1) public post, cannot edit Alice's text
  await assertSucceeds(
    bobDb.collection("posts").doc("post_1").update({
      pulseCount: 1,
      updatedAt: pastDate(1000),
    })
  );
  await assertFails(
    bobDb.collection("posts").doc("post_1").update({
      content: "Defaced",
      updatedAt: pastDate(1000),
    })
  );

  // Story creation & filtered query matching observePublicStories()
  await assertSucceeds(
    aliceDb.collection("stories").doc("story_1").set({
      authorUserId: ALICE_UID,
      authorHandle: "@alice_konva",
      authorDisplayName: "Alice Konva",
      creatorStory: false,
      mediaType: "NONE",
      caption: "Sunset mood",
      stickerText: "KONVA",
      privacy: "PUBLIC",
      expiresAtEpochMs: Date.now() + 86400000,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(bobDb.collection("stories").where("privacy", "==", "PUBLIC").get());
  await assertFails(bobDb.collection("stories").get());

  // Comment creation on public post
  await assertSucceeds(
    bobDb.collection("posts").doc("post_1").collection("comments").doc("c_1").set({
      postId: "post_1",
      authorUserId: BOB_UID,
      authorName: "Bob",
      anonymous: false,
      anonymousAlias: "Anon Member",
      body: "Great post!",
      createdAt: pastDate(1000),
    })
  );
  await assertFails(bobDb.collection("posts").doc("post_1").collection("comments").doc("c_1").get()
    .then(() => aliceDb.collection("posts").doc("post_1").collection("comments").doc("c_1").delete()));
});

test("Follows, Mutual-Follow gated threads, messages, and participant isolation", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const charlieDb = testEnv.authenticatedContext("charlie_789").firestore();
  const ts = pastDate(4000);

  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).set(buildValidUserProfile(ALICE_UID)));
  await assertSucceeds(
    bobDb.collection("users").doc(BOB_UID).set({
      ...buildValidUserProfile(BOB_UID),
      username: "@bob_konva",
      displayName: "Bob Konva",
      email: "bob@konva.app",
    })
  );

  // Thread creation fails before mutual follow
  await assertFails(
    aliceDb.collection("threads").doc("thread_ab").set({
      participantUids: [ALICE_UID, BOB_UID],
      peerHandle: "@bob",
      creatorThread: false,
      creatorPaidUnlocked: false,
      anonymousThread: false,
      wallpaperPreset: "DEFAULT_MIDNIGHT",
      lastActivityEpochMs: Date.now(),
      clearedByRetention: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Mutual follows created
  await assertSucceeds(
    aliceDb.collection("follows").doc(`${ALICE_UID}_${BOB_UID}`).set({
      followerUid: ALICE_UID,
      targetHandle: "@bob",
      targetUserId: BOB_UID,
      createdAt: ts,
    })
  );
  await assertSucceeds(
    bobDb.collection("follows").doc(`${BOB_UID}_${ALICE_UID}`).set({
      followerUid: BOB_UID,
      targetHandle: "@alice_konva",
      targetUserId: ALICE_UID,
      createdAt: ts,
    })
  );

  // Now mutual-follow thread creation succeeds
  await assertSucceeds(
    aliceDb.collection("threads").doc("thread_ab").set({
      participantUids: [ALICE_UID, BOB_UID],
      peerHandle: "@bob",
      creatorThread: false,
      creatorPaidUnlocked: false,
      anonymousThread: false,
      wallpaperPreset: "DEFAULT_MIDNIGHT",
      lastActivityEpochMs: Date.now(),
      clearedByRetention: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Message creation & filtered thread query succeed for participants
  await assertSucceeds(
    aliceDb.collection("threads").doc("thread_ab").collection("messages").doc("msg_1").set({
      threadId: "thread_ab",
      participantUids: [ALICE_UID, BOB_UID],
      senderUserId: ALICE_UID,
      senderHandle: "@alice_konva",
      anonymous: false,
      text: "Hey Bob!",
      mediaType: "NONE",
      voiceNote: false,
      voiceDurationSec: 0,
      deliveryStatus: "SENT",
      createdAt: pastDate(1000),
    })
  );
  await assertSucceeds(bobDb.collection("threads").where("participantUids", "array-contains", BOB_UID).get());
  await assertSucceeds(
    bobDb.collection("threads").doc("thread_ab").collection("messages")
      .where("participantUids", "array-contains", BOB_UID).get()
  );

  // Third party Charlie cannot access thread or messages
  await assertFails(charlieDb.collection("threads").doc("thread_ab").get());
  await assertFails(
    charlieDb.collection("threads").doc("thread_ab").collection("messages").doc("msg_1").get()
  );
});

test("PublicProfiles, Reports, Financials, and Admin isolation", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const ts = pastDate(3000);

  // Seed admin marker document server-side
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().collection("admins").doc(ADMIN_UID).set({ role: "MODERATOR" });
  });

  // PublicProfiles get on non-existent own doc (owner check first) and create
  await assertSucceeds(aliceDb.collection("publicProfiles").doc(ALICE_UID).get());
  await assertSucceeds(
    aliceDb.collection("publicProfiles").doc(ALICE_UID).set({
      userId: ALICE_UID,
      handle: "@alice_konva",
      displayName: "Alice Konva",
      bio: "Bio",
      location: "Lusaka",
      websiteUrl: "https://konva.app",
      profileMode: "OPEN",
      creatorAccount: true,
      creatorTitle: "Alice Studio",
      creatorCategory: "Visual Art",
      followerCount: 10,
      publicListing: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(bobDb.collection("publicProfiles").where("publicListing", "==", true).get());

  // Moderation report creation & privacy
  await assertSucceeds(
    aliceDb.collection("reports").doc("rep_1").set({
      reporterUserId: ALICE_UID,
      targetType: "POST",
      targetId: "post_1",
      postId: "post_1",
      reportedUserId: BOB_UID,
      wasAnonymousTarget: false,
      postExcerpt: "Suspicious message",
      reason: "Spam links",
      resolved: false,
      createdAt: ts,
    })
  );
  await assertFails(bobDb.collection("reports").doc("rep_1").get());
  await assertSucceeds(adminDb.collection("reports").doc("rep_1").get());

  // Clients cannot write to subscriptions, financialLedger, creatorPayouts, or admins
  await assertFails(aliceDb.collection("subscriptions").doc("sub_1").set({ subscriberUid: ALICE_UID }));
  await assertFails(aliceDb.collection("financialLedger").doc("tx_1").set({ payerUid: ALICE_UID }));
  await assertFails(aliceDb.collection("creatorPayouts").doc("pay_1").set({ creatorUserId: ALICE_UID }));
  await assertFails(aliceDb.collection("admins").doc(ALICE_UID).set({ role: "SUPERADMIN" }));
});

test("Rich posts metadata and creator favorites CRUD & ownership isolation", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const ts = pastDate(3000);

  await assertSucceeds(
    aliceDb.collection("posts").doc("rich_post_1").set({
      authorUserId: ALICE_UID,
      authorHandle: "@alice_konva",
      authorDisplayName: "Alice Konva",
      anonymous: false,
      anonymousAlias: "Anon Member",
      content: "Studio reel behind the scenes",
      caption: "Captured in Lusaka",
      hashtags: ["#konva", "#reel"],
      taggedHandles: ["@bob_creator"],
      locationLabel: "Lusaka, Zambia",
      musicTrackLabel: "Midnight Synthwave",
      feelingLabel: "Inspired",
      mediaUris: ["https://cdn.konva.app/video_1.mp4"],
      mediaType: "VIDEO",
      visibility: "PUBLIC",
      commentPermission: "EVERYONE",
      postKind: "REEL",
      creatorAuthor: true,
      moderationStatus: "VERIFIED",
      pulseCount: 0,
      edited: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Favorites CRUD scoped to owner
  const favId = `${ALICE_UID}_creator_99`;
  await assertSucceeds(
    aliceDb.collection("favorites").doc(favId).set({
      userId: ALICE_UID,
      creatorUserId: "creator_99",
      creatorHandle: "@studio99",
      creatorTitle: "Studio 99",
      category: "Music & DJ",
      notifyNewPosts: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    aliceDb.collection("favorites").doc(favId).update({
      notifyNewPosts: false,
      updatedAt: pastDate(1000),
    })
  );
  await assertFails(bobDb.collection("favorites").doc(favId).get());
  await assertFails(bobDb.collection("favorites").doc(favId).delete());
  await assertSucceeds(aliceDb.collection("favorites").doc(favId).delete());
});

test("HIDIE Guest restrictions: blocked from comments, inbox, approvals, conversations, notifications, and private profiles while allowed public posts, submit & tracking", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const guestUid = "wa_guest_001";
  const guestDb = testEnv.authenticatedContext(guestUid).firestore();
  const ts = pastDate(4000);

  // Seed registered owner Alice & registered peer Bob
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).set(buildValidUserProfile(ALICE_UID)));
  await assertSucceeds(
    bobDb.collection("users").doc(BOB_UID).set({
      ...buildValidUserProfile(BOB_UID),
      username: "@bob_konva",
      displayName: "Bob Konva",
      email: "bob@konva.app",
    })
  );

  // Alice creates public post + comment + shareable HIDIE link + notification
  await assertSucceeds(
    aliceDb.collection("posts").doc("post_pub_1").set({
      authorUserId: ALICE_UID,
      authorHandle: "@alice_konva",
      authorDisplayName: "Alice Konva",
      anonymous: false,
      anonymousAlias: "Anon",
      content: "Send me anonymous feedback via HIDIE!",
      caption: "",
      hashtags: ["#hidie"],
      mediaUris: [],
      mediaType: "NONE",
      visibility: "PUBLIC",
      moderationStatus: "VERIFIED",
      pulseCount: 0,
      edited: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    bobDb.collection("posts").doc("post_pub_1").collection("comments").doc("c_reg_1").set({
      postId: "post_pub_1",
      authorUserId: BOB_UID,
      authorName: "Bob Konva",
      anonymous: false,
      anonymousAlias: "Anon",
      body: "Registered comment visible only to registered users",
      createdAt: ts,
    })
  );
  await assertSucceeds(
    aliceDb.collection("hidieLinks").doc("link_alice_1").set({
      linkId: "link_alice_1",
      ownerUserId: ALICE_UID,
      ownerHandle: "@alice_konva",
      title: "Ask Alice Anonymously",
      shareUrl: "https://konva.app/hidie/link_alice_1",
      active: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("notifications").doc("notif_1").set({
      userId: ALICE_UID,
      title: "New HIDIE message",
      detail: "Awaiting approval",
      unread: true,
      createdAt: ts,
    })
  );

  // Guest registers a WhatsApp guest session (never registered on KONVA)
  await assertSucceeds(
    guestDb.collection("hidieGuests").doc(guestUid).set({
      guestUid,
      sessionRole: "HIDIE_WHATSAPP_GUEST",
      deliveryPreference: "WHATSAPP",
      verifiedWhatsappE164: "+260971112233",
      whatsappVerified: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Guest CANNOT escalate to registered user profile while in guest mode
  await assertFails(guestDb.collection("users").doc(guestUid).set(buildValidUserProfile(guestUid)));

  // Guest ALLOWED: read publicly accessible feed posts & active HIDIE link
  await assertSucceeds(guestDb.collection("posts").where("visibility", "==", "PUBLIC").get());
  await assertSucceeds(guestDb.collection("hidieLinks").doc("link_alice_1").get());

  // Guest RESTRICTED: CANNOT view or submit comments
  await assertFails(guestDb.collection("posts").doc("post_pub_1").collection("comments").doc("c_reg_1").get());
  await assertFails(guestDb.collection("posts").doc("post_pub_1").collection("comments").get());
  await assertFails(
    guestDb.collection("posts").doc("post_pub_1").collection("comments").doc("c_guest_hack").set({
      postId: "post_pub_1",
      authorUserId: guestUid,
      authorName: "Guest",
      anonymous: true,
      anonymousAlias: "Guest",
      body: "Unauthorized guest comment",
      createdAt: ts,
    })
  );

  // Guest RESTRICTED: CANNOT read private profiles, notifications, or registered threads
  await assertFails(guestDb.collection("users").doc(ALICE_UID).get());
  await assertFails(guestDb.collection("users").doc(ALICE_UID).collection("notifications").get());
  await assertFails(guestDb.collection("threads").where("participantUids", "array-contains", guestUid).get());

  // Guest CANNOT auto-authorize WhatsApp on HIDIE submission
  await assertFails(
    guestDb.collection("hidieMessages").doc("hidie_msg_bad").set({
      messageId: "hidie_msg_bad",
      shareLinkId: "link_alice_1",
      conversationId: "hidie_conv_1",
      recipientUserId: ALICE_UID,
      recipientHandle: "@alice_konva",
      senderGuestUid: guestUid,
      senderRole: "HIDIE_WHATSAPP_GUEST",
      senderAlias: "Fan #1",
      body: "Trying auto-send",
      deliveryPreference: "WHATSAPP",
      autoSendAuthorized: true,
      verifiedWhatsappE164: "+260971112233",
      whatsappNumberVerified: true,
      trackingToken: "track_bad_1",
      moderationStatus: "CLEAN",
      approvalStatus: "PENDING",
      authorizedResponseForTracking: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Guest ALLOWED: submit valid HIDIE message (autoSendAuthorized == false) + tracking page
  await assertSucceeds(
    guestDb.collection("hidieMessages").doc("hidie_msg_1").set({
      messageId: "hidie_msg_1",
      shareLinkId: "link_alice_1",
      conversationId: "hidie_conv_1",
      recipientUserId: ALICE_UID,
      recipientHandle: "@alice_konva",
      senderGuestUid: guestUid,
      senderRole: "HIDIE_WHATSAPP_GUEST",
      senderAlias: "Fan #1",
      body: "Love your new drop!",
      deliveryPreference: "WHATSAPP",
      autoSendAuthorized: false,
      verifiedWhatsappE164: "+260971112233",
      whatsappNumberVerified: true,
      trackingToken: "track_tok_1",
      moderationStatus: "CLEAN",
      approvalStatus: "PENDING",
      authorizedResponseForTracking: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    guestDb.collection("hidieTracking").doc("track_tok_1").set({
      trackingToken: "track_tok_1",
      messageId: "hidie_msg_1",
      conversationId: "hidie_conv_1",
      recipientUserId: ALICE_UID,
      recipientHandle: "@alice_konva",
      guestSenderUid: guestUid,
      deliveryPreference: "WHATSAPP",
      approvalStatus: "PENDING",
      moderationStatus: "CLEAN",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Guest RESTRICTED: CANNOT access HIDIE app inbox or monitor approvals via hidieMessages
  await assertFails(guestDb.collection("hidieMessages").doc("hidie_msg_1").get());
  await assertFails(guestDb.collection("hidieMessages").where("recipientUserId", "==", ALICE_UID).get());
  await assertFails(guestDb.collection("hidieTracking").where("recipientUserId", "==", ALICE_UID).get());

  // Guest ALLOWED: access ONLY their secure tracking page
  await assertSucceeds(guestDb.collection("hidieTracking").doc("track_tok_1").get());

  // Registered user Alice CAN view HIDIE inbox, moderate/respond, and record explicit single WhatsApp delivery
  await assertSucceeds(aliceDb.collection("hidieMessages").where("recipientUserId", "==", ALICE_UID).get());
  await assertSucceeds(
    aliceDb.collection("hidieMessages").doc("hidie_msg_1").update({
      approvalStatus: "APPROVED",
      selectedResponseId: "resp_1",
      selectedResponseText: "Thank you so much!",
      authorizedResponseForTracking: true,
      whatsappDeliveryStatus: "SENT",
      updatedAt: pastDate(1000),
    })
  );
  await assertSucceeds(
    aliceDb.collection("hidieTracking").doc("track_tok_1").update({
      approvalStatus: "APPROVED",
      authorizedResponseId: "resp_1",
      authorizedResponseText: "Thank you so much!",
      whatsappDeliveryStatus: "SENT",
      updatedAt: pastDate(1000),
    })
  );
  // Tracking page shows individually authorized WhatsApp response to Guest
  const trackingSnap = await assertSucceeds(guestDb.collection("hidieTracking").doc("track_tok_1").get());
  if (trackingSnap.data().authorizedResponseText !== "Thank you so much!") {
    throw new Error("Expected authorized response on guest tracking page");
  }

  // WhatsApp audit log rejects unconfirmed, unauthorized actor, or forbidden source types (COMMENT/CONVERSATION_BULK)
  const validDeliveryId = "hidie_conv_1__resp_1";
  await assertFails(
    aliceDb.collection("whatsappDeliveries").doc(validDeliveryId).set({
      deliveryId: validDeliveryId,
      senderUserId: ALICE_UID,
      recipientUserId: guestUid,
      recipientWhatsappE164: "+260971112233",
      conversationId: "hidie_conv_1",
      selectedMessageId: "resp_1",
      selectedMessageText: "Thank you so much!",
      sourceType: "COMMENT",
      targetResourceType: "HIDIE_MESSAGE",
      targetResourceId: "hidie_msg_1",
      explicitUserInitiated: true,
      confirmationPreviewed: true,
      deliveryStatus: "SENT",
      sentAt: pastDate(500),
    })
  );
  await assertFails(
    bobDb.collection("whatsappDeliveries").doc(validDeliveryId).set({
      deliveryId: validDeliveryId,
      senderUserId: BOB_UID,
      recipientUserId: guestUid,
      recipientWhatsappE164: "+260971112233",
      conversationId: "hidie_conv_1",
      selectedMessageId: "resp_1",
      selectedMessageText: "Thank you so much!",
      sourceType: "HIDIE_RESPONSE",
      targetResourceType: "HIDIE_MESSAGE",
      targetResourceId: "hidie_msg_1",
      explicitUserInitiated: true,
      confirmationPreviewed: true,
      deliveryStatus: "SENT",
      sentAt: pastDate(500),
    })
  );

  // Authorized owner Alice creates confirmed single-message WhatsApp delivery audit
  await assertSucceeds(
    aliceDb.collection("whatsappDeliveries").doc(validDeliveryId).set({
      deliveryId: validDeliveryId,
      senderUserId: ALICE_UID,
      recipientUserId: guestUid,
      recipientWhatsappE164: "+260971112233",
      conversationId: "hidie_conv_1",
      selectedMessageId: "resp_1",
      selectedMessageText: "Thank you so much!",
      sourceType: "HIDIE_RESPONSE",
      targetResourceType: "HIDIE_MESSAGE",
      targetResourceId: "hidie_msg_1",
      explicitUserInitiated: true,
      confirmationPreviewed: true,
      deliveryStatus: "SENT",
      sentAt: pastDate(500),
    })
  );

  // Duplicate send or mutation of immutable audit record is blocked
  await assertFails(
    aliceDb.collection("whatsappDeliveries").doc(validDeliveryId).set({
      deliveryId: validDeliveryId,
      senderUserId: ALICE_UID,
      recipientUserId: guestUid,
      recipientWhatsappE164: "+260971112233",
      conversationId: "hidie_conv_1",
      selectedMessageId: "resp_1",
      selectedMessageText: "Duplicate send",
      sourceType: "HIDIE_RESPONSE",
      targetResourceType: "HIDIE_MESSAGE",
      targetResourceId: "hidie_msg_1",
      explicitUserInitiated: true,
      confirmationPreviewed: true,
      deliveryStatus: "SENT",
      sentAt: pastDate(100),
    })
  );
  await assertFails(
    aliceDb.collection("whatsappDeliveries").doc(validDeliveryId).update({ deliveryStatus: "FAILED" })
  );
});

test("PLUG Dual-Mode: viewer privacy, creator self-approval block, scheduled lives, and K20 ZMW Mobile Money Support Live prototype", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const ts = pastDate(2000);

  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).set(buildValidUserProfile(ALICE_UID)));
  await assertSucceeds(
    bobDb.collection("users").doc(BOB_UID).set({
      ...buildValidUserProfile(BOB_UID),
      username: "@bob_konva",
      displayName: "Bob Konva",
      email: "bob@konva.app",
    })
  );

  // Viewer profile: Bob can save his separate nickname without PII, Alice cannot read Bob's viewer profile
  await assertFails(
    bobDb.collection("plugViewerProfiles").doc(BOB_UID).set({
      userId: BOB_UID,
      nickname: "BobViewer",
      ageVerified18Plus: true,
      birthYear: 1995,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    bobDb.collection("plugViewerProfiles").doc(BOB_UID).set({
      userId: BOB_UID,
      nickname: "BobViewer",
      ageVerified18Plus: true,
      updatedAt: ts,
    })
  );
  await assertFails(aliceDb.collection("plugViewerProfiles").doc(BOB_UID).get());

  // Creator profile: client cannot self-approve creatorApproved or broadcastingPermitted
  await assertFails(
    aliceDb.collection("creatorProfiles").doc(ALICE_UID).set({
      creatorUserId: ALICE_UID,
      title: "Alice Studio",
      ageVerified18Plus: true,
      creatorApproved: true,
      broadcastingPermitted: true,
      accountStanding: "ACTIVE",
      updatedAt: ts,
    })
  );

  // Valid pending creator application succeeds
  await assertSucceeds(
    aliceDb.collection("creatorProfiles").doc(ALICE_UID).set({
      creatorUserId: ALICE_UID,
      title: "Alice Studio",
      ageVerified18Plus: true,
      creatorApproved: false,
      broadcastingPermitted: false,
      accountStanding: "ACTIVE",
      updatedAt: ts,
    })
  );

  // Unapproved creator cannot schedule live broadcasts
  await assertFails(
    aliceDb.collection("scheduledBroadcasts").doc("sched_1").set({
      scheduleId: "sched_1",
      creatorUserId: ALICE_UID,
      title: "Premature Live",
      category: "Music & DJ",
      status: "SCHEDULED",
      scheduledAtEpochMs: Date.now() + 3600000,
      createdAt: ts,
    })
  );

  // Admin approves Alice for Creator Mode & broadcasting
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().collection("creatorProfiles").doc(ALICE_UID).update({
      creatorApproved: true,
      broadcastingPermitted: true,
    });
  });

  // Approved creator can schedule a live broadcast; ordinary viewer Bob cannot
  await assertSucceeds(
    aliceDb.collection("scheduledBroadcasts").doc("sched_1").set({
      scheduleId: "sched_1",
      creatorUserId: ALICE_UID,
      title: "Lusaka Vinyl Session",
      category: "Music & DJ",
      status: "SCHEDULED",
      scheduledAtEpochMs: Date.now() + 3600000,
      createdAt: ts,
    })
  );
  await assertFails(
    bobDb.collection("scheduledBroadcasts").doc("sched_2").set({
      scheduleId: "sched_2",
      creatorUserId: BOB_UID,
      title: "Viewer Unauthorized Live",
      category: "Gaming",
      status: "SCHEDULED",
      scheduledAtEpochMs: Date.now() + 3600000,
      createdAt: ts,
    })
  );

  // Support Live prototype rejects non-test, wrong amount, or PIN field
  await assertFails(
    bobDb.collection("supportLivePrototypeEvents").doc("sup_bad_1").set({
      transactionId: "sup_bad_1",
      supporterUserId: BOB_UID,
      creatorUserId: ALICE_UID,
      broadcastId: "live_1",
      amountZmw: 50,
      currency: "ZMW",
      paymentRail: "MOBILE_MONEY",
      isTestTransaction: true,
      withdrawable: false,
      confirmedByUser: true,
      createdAt: ts,
    })
  );
  await assertFails(
    bobDb.collection("supportLivePrototypeEvents").doc("sup_bad_2").set({
      transactionId: "sup_bad_2",
      supporterUserId: BOB_UID,
      creatorUserId: ALICE_UID,
      broadcastId: "live_1",
      amountZmw: 20,
      currency: "ZMW",
      paymentRail: "MOBILE_MONEY",
      isTestTransaction: true,
      withdrawable: false,
      confirmedByUser: true,
      pin: "0000",
      createdAt: ts,
    })
  );

  // Valid K20 ZMW Mobile Money prototype TEST transaction succeeds and is immutable
  await assertSucceeds(
    bobDb.collection("supportLivePrototypeEvents").doc("sup_ok_1").set({
      transactionId: "sup_ok_1",
      supporterUserId: BOB_UID,
      creatorUserId: ALICE_UID,
      broadcastId: "live_1",
      amountZmw: 20,
      currency: "ZMW",
      paymentRail: "MOBILE_MONEY",
      isTestTransaction: true,
      withdrawable: false,
      confirmedByUser: true,
      createdAt: ts,
    })
  );
  await assertFails(
    bobDb.collection("supportLivePrototypeEvents").doc("sup_ok_1").update({ withdrawable: true })
  );
});


