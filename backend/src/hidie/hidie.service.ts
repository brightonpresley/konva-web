import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '../common/nestjs-runtime.ts';
import {
  ApprovalStatus,
  DeliveryPreference,
  ModerationStatus,
  SessionRole,
  WhatsAppDeliveryStatus,
  WhatsAppSourceType,
  type HidieMessageRecord,
  type HidieShareLinkRecord,
  type KonvaRequestActor,
  type PostCommentRecord,
  type PostRecord,
  type PrivateUserProfileRecord,
  type PushNotificationRecord,
  type RegisteredConversationRecord,
  type SendWhatsAppMessageInput,
  type SubmitHidieMessageInput,
  type WhatsAppDeliveryAuditRecord,
} from './hidie.types.ts';

const E164_REGEX = /^\+[1-9]\d{6,14}$/;
const ELIGIBLE_WHATSAPP_SOURCES = new Set<WhatsAppSourceType>([
  WhatsAppSourceType.HIDIE_RESPONSE,
  WhatsAppSourceType.DIRECT_REPLY_SINGLE,
]);
const BANNED_CONTENT_TERMS = ['csam', 'terrorism', 'doxx', 'phishing', 'malware'];

export interface WhatsAppGatewayTransport {
  sendSingleMessage(payload: {
    toPhoneE164: string;
    body: string;
    conversationId: string;
    selectedMessageId: string;
  }): { accepted: boolean; providerMessageId: string };
}

export class DefaultWhatsAppGatewayTransport implements WhatsAppGatewayTransport {
  readonly dispatches: Array<{
    toPhoneE164: string;
    body: string;
    conversationId: string;
    selectedMessageId: string;
  }> = [];

  sendSingleMessage(payload: {
    toPhoneE164: string;
    body: string;
    conversationId: string;
    selectedMessageId: string;
  }): { accepted: boolean; providerMessageId: string } {
    this.dispatches.push(payload);
    return {
      accepted: true,
      providerMessageId: `wa_${payload.conversationId}_${payload.selectedMessageId}`,
    };
  }
}

/**
 * NestJS @Injectable() service enforcing all HIDIE WhatsApp delivery, moderation,
 * shareable link, tracking, comment, inbox, conversation, notification, and private profile rules.
 */
export class HidieService {
  readonly shareLinks = new Map<string, HidieShareLinkRecord>();
  readonly hidieMessages = new Map<string, HidieMessageRecord>();
  readonly trackingIndex = new Map<string, string>(); // trackingToken -> messageId
  readonly whatsappDeliveries = new Map<string, WhatsAppDeliveryAuditRecord>(); // dedupKey -> record
  readonly posts = new Map<string, PostRecord>();
  readonly commentsByPost = new Map<string, PostCommentRecord[]>();
  readonly conversations = new Map<string, RegisteredConversationRecord>();
  readonly privateProfiles = new Map<string, PrivateUserProfileRecord>();
  readonly notificationsByUser = new Map<string, PushNotificationRecord[]>();

  private readonly whatsappTransport: WhatsAppGatewayTransport;
  private idCounter = 1;

  constructor(whatsappTransport: WhatsAppGatewayTransport = new DefaultWhatsAppGatewayTransport()) {
    this.whatsappTransport = whatsappTransport;
  }

  private nextId(prefix: string): string {
    const val = `${prefix}_${this.idCounter++}`;
    return val;
  }

  private evaluateModeration(text: string): ModerationStatus {
    const lower = text.toLowerCase();
    if (BANNED_CONTENT_TERMS.some((term) => lower.includes(term))) {
      return ModerationStatus.FLAGGED;
    }
    return ModerationStatus.CLEAN;
  }

  createShareLink(actor: KonvaRequestActor, title: string): HidieShareLinkRecord {
    const linkId = this.nextId('hidie_link');
    const record: HidieShareLinkRecord = {
      linkId,
      ownerUserId: actor.userId,
      ownerHandle: actor.handle,
      title: title.trim() || 'Send me an anonymous HIDIE message',
      shareUrl: `https://konva.app/hidie/${linkId}`,
      active: true,
      createdAtIso: new Date().toISOString(),
    };
    this.shareLinks.set(linkId, record);
    return record;
  }

  submitHidieMessage(actor: KonvaRequestActor, input: SubmitHidieMessageInput): HidieMessageRecord {
    const link = this.shareLinks.get(input.shareLinkId);
    if (!link || !link.active) {
      throw new NotFoundException('Active HIDIE share link not found.', 'LINK_NOT_FOUND');
    }
    const cleanPrompt = input.promptText.trim();
    if (!cleanPrompt || cleanPrompt.length > 1000) {
      throw new BadRequestException('Message text must be between 1 and 1000 characters.', 'INVALID_MESSAGE');
    }

    let verifiedPhone: string | null = null;
    let isVerifiedNumber = false;
    if (input.deliveryPreference === DeliveryPreference.WHATSAPP) {
      const candidate = (input.recipientWhatsappE164 || '').trim();
      if (!E164_REGEX.test(candidate)) {
        throw new BadRequestException(
          'A valid E.164 WhatsApp number is required when choosing WhatsApp delivery preference.',
          'INVALID_WHATSAPP_NUMBER',
        );
      }
      verifiedPhone = candidate;
      isVerifiedNumber = input.whatsappNumberVerified ?? true;
    }

    const messageId = this.nextId('hidie_msg');
    const conversationId = `hidie_conv_${messageId}`;
    const trackingToken = this.nextId('track');
    const moderationStatus = this.evaluateModeration(cleanPrompt);
    const nowIso = new Date().toISOString();

    // Critical invariant: choosing WHATSAPP NEVER automatically authorizes sending!
    const record: HidieMessageRecord = {
      messageId,
      shareLinkId: link.linkId,
      conversationId,
      recipientUserId: link.ownerUserId,
      recipientHandle: link.ownerHandle,
      senderGuestUid: actor.role === SessionRole.HIDIE_WHATSAPP_GUEST ? actor.userId : null,
      senderRegisteredUserId: actor.role === SessionRole.REGISTERED_USER ? actor.userId : null,
      senderRole: actor.role,
      senderAlias: (input.senderAlias || '').trim() || 'Anonymous Guest',
      body: cleanPrompt,
      deliveryPreference: input.deliveryPreference,
      autoSendAuthorized: false,
      verifiedWhatsappE164: verifiedPhone,
      whatsappNumberVerified: isVerifiedNumber,
      trackingToken,
      trackingUrl: `https://konva.app/hidie/track/${trackingToken}`,
      moderationStatus,
      approvalStatus: moderationStatus === ModerationStatus.FLAGGED ? ApprovalStatus.FLAGGED : ApprovalStatus.PENDING,
      selectedResponseId: null,
      selectedResponseText: null,
      authorizedResponseForTracking: false,
      whatsappDeliveryStatus: null,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };

    this.hidieMessages.set(messageId, record);
    this.trackingIndex.set(trackingToken, messageId);
    this.conversations.set(conversationId, {
      conversationId,
      participantUids: [link.ownerUserId, actor.userId],
      peerHandle: record.senderAlias,
      messages: [
        {
          messageId,
          senderUserId: actor.userId,
          text: cleanPrompt,
          createdAtIso: nowIso,
        },
      ],
    });
    return record;
  }

  getInboxForUser(actor: KonvaRequestActor): HidieMessageRecord[] {
    return Array.from(this.hidieMessages.values()).filter(
      (msg) => msg.recipientUserId === actor.userId,
    );
  }

  getApprovalsForUser(actor: KonvaRequestActor): HidieMessageRecord[] {
    return Array.from(this.hidieMessages.values()).filter(
      (msg) => msg.recipientUserId === actor.userId || msg.senderRegisteredUserId === actor.userId,
    );
  }

  moderateMessage(
    actor: KonvaRequestActor,
    messageId: string,
    approvalStatus: ApprovalStatus,
  ): HidieMessageRecord {
    const existing = this.hidieMessages.get(messageId);
    if (!existing) {
      throw new NotFoundException('HIDIE message not found.');
    }
    if (existing.recipientUserId !== actor.userId) {
      throw new ForbiddenException('Only the HIDIE inbox owner can moderate this message.');
    }
    const updated: HidieMessageRecord = {
      ...existing,
      approvalStatus,
      updatedAtIso: new Date().toISOString(),
    };
    this.hidieMessages.set(messageId, updated);
    return updated;
  }

  respondToMessage(
    actor: KonvaRequestActor,
    messageId: string,
    responseText: string,
    authorizeForTrackingPage = true,
  ): HidieMessageRecord {
    const existing = this.hidieMessages.get(messageId);
    if (!existing) {
      throw new NotFoundException('HIDIE message not found.');
    }
    if (existing.recipientUserId !== actor.userId) {
      throw new ForbiddenException('Only the authorized recipient may respond to this HIDIE message.');
    }
    const cleanText = responseText.trim();
    if (!cleanText) {
      throw new BadRequestException('Response text cannot be empty.');
    }
    const responseMessageId = this.nextId('hidie_resp');
    const nowIso = new Date().toISOString();

    // Preserves explicit send rule: drafting/saving a response NEVER auto-sends via WhatsApp!
    const updated: HidieMessageRecord = {
      ...existing,
      approvalStatus: existing.approvalStatus === ApprovalStatus.PENDING ? ApprovalStatus.APPROVED : existing.approvalStatus,
      selectedResponseId: responseMessageId,
      selectedResponseText: cleanText,
      authorizedResponseForTracking: authorizeForTrackingPage,
      whatsappDeliveryStatus: existing.whatsappDeliveryStatus ?? null,
      updatedAtIso: nowIso,
    };
    this.hidieMessages.set(messageId, updated);
    const conv = this.conversations.get(existing.conversationId);
    if (conv) {
      conv.messages.push({
        messageId: responseMessageId,
        senderUserId: actor.userId,
        text: cleanText,
        createdAtIso: nowIso,
      });
    }
    return updated;
  }

  getTrackingPage(actor: KonvaRequestActor, trackingToken: string) {
    const msgId = this.trackingIndex.get(trackingToken);
    if (!msgId) {
      throw new NotFoundException('Tracking record not found.');
    }
    const msg = this.hidieMessages.get(msgId);
    if (!msg) {
      throw new NotFoundException('Tracking message missing.');
    }
    const isGuestOwner = actor.role === SessionRole.HIDIE_WHATSAPP_GUEST && msg.senderGuestUid === actor.userId;
    const isRegisteredParticipant =
      actor.role === SessionRole.REGISTERED_USER &&
      (msg.senderRegisteredUserId === actor.userId || msg.recipientUserId === actor.userId);
    if (!isGuestOwner && !isRegisteredParticipant) {
      throw new ForbiddenException('You do not have permission to view this tracking page.');
    }

    // Strict privacy: never expose inbox, comments, other messages, or private recipient PII
    return {
      trackingToken: msg.trackingToken,
      messageId: msg.messageId,
      conversationId: msg.conversationId,
      recipientHandle: msg.recipientHandle,
      approvalStatus: msg.approvalStatus,
      moderationStatus: msg.moderationStatus,
      deliveryPreference: msg.deliveryPreference,
      authorizedResponseId: msg.authorizedResponseForTracking ? msg.selectedResponseId : null,
      authorizedResponseText: msg.authorizedResponseForTracking ? msg.selectedResponseText : null,
      whatsappDeliveryStatus: msg.whatsappDeliveryStatus,
      updatedAtIso: msg.updatedAtIso,
    };
  }

  /**
   * Executes explicit "Send Message Through WhatsApp" action after user confirmation.
   */
  sendMessageThroughWhatsApp(
    actor: KonvaRequestActor,
    input: SendWhatsAppMessageInput,
  ): WhatsAppDeliveryAuditRecord {
    const participants = new Set<string>(input.participantUserIds ?? []);
    const conv = this.conversations.get(input.conversationId);
    if (conv) {
      conv.participantUids.forEach((uid) => participants.add(uid));
    }

    const isParticipant = participants.has(actor.userId);
    const isPostOwner = Boolean(input.postOwnerUserId && input.postOwnerUserId === actor.userId);
    if (!isParticipant && !isPostOwner) {
      throw new ForbiddenException(
        'Only authorized conversation participants or the post owner may send via WhatsApp.',
        'ACTOR_NOT_AUTHORIZED',
      );
    }

    if (!ELIGIBLE_WHATSAPP_SOURCES.has(input.sourceType)) {
      throw new ForbiddenException(
        `Automatic or manual forwarding of '${input.sourceType}' through WhatsApp is strictly prohibited.`,
        'INELIGIBLE_SOURCE_TYPE',
      );
    }

    if ((input.selectedMessageCount ?? 1) !== 1) {
      throw new BadRequestException(
        'Only one individually selected response may be sent through WhatsApp at a time.',
        'SINGLE_MESSAGE_ONLY',
      );
    }

    if (!input.explicitUserInitiated || !input.previewConfirmed) {
      throw new BadRequestException(
        'Explicit initiation and confirmation preview acceptance are mandatory before sending.',
        'CONFIRMATION_REQUIRED',
      );
    }

    const cleanBody = (input.selectedMessageText || '').trim();
    if (!input.conversationId.trim() || !input.selectedMessageId.trim() || !cleanBody) {
      throw new BadRequestException('Selected response ID, text, and conversation ID are required.');
    }

    const cleanPhone = (input.recipientWhatsappE164 || '').trim();
    if (!input.recipientWhatsappVerified || !E164_REGEX.test(cleanPhone)) {
      throw new BadRequestException(
        'Verified recipient E.164 WhatsApp number is required before delivery.',
        'UNVERIFIED_WHATSAPP_NUMBER',
      );
    }

    const dedupKey = `${input.conversationId.trim()}::${input.selectedMessageId.trim()}`;
    if (this.whatsappDeliveries.has(dedupKey)) {
      throw new ConflictException(
        'Duplicate WhatsApp delivery blocked: this response has already been sent.',
        'DUPLICATE_SEND_BLOCKED',
      );
    }

    const transportResult = this.whatsappTransport.sendSingleMessage({
      toPhoneE164: cleanPhone,
      body: cleanBody,
      conversationId: input.conversationId.trim(),
      selectedMessageId: input.selectedMessageId.trim(),
    });

    const timestampIso = new Date().toISOString();
    const record: WhatsAppDeliveryAuditRecord = {
      deliveryId: this.nextId('wa_deliv'),
      dedupKey,
      senderUserId: actor.userId,
      recipientUserId: input.recipientUserId ?? null,
      recipientWhatsappE164: cleanPhone,
      conversationId: input.conversationId.trim(),
      selectedMessageId: input.selectedMessageId.trim(),
      selectedMessageText: cleanBody,
      sourceType: input.sourceType,
      explicitUserInitiated: true,
      previewConfirmed: true,
      timestampIso,
      deliveryStatus: transportResult.accepted
        ? WhatsAppDeliveryStatus.SENT
        : WhatsAppDeliveryStatus.FAILED,
    };

    this.whatsappDeliveries.set(dedupKey, record);

    // Update linked HIDIE message status if matching conversationId
    for (const [msgId, msg] of this.hidieMessages.entries()) {
      if (msg.conversationId === record.conversationId && msg.selectedResponseId === record.selectedMessageId) {
        this.hidieMessages.set(msgId, {
          ...msg,
          authorizedResponseForTracking: true,
          whatsappDeliveryStatus: record.deliveryStatus,
          updatedAtIso: timestampIso,
        });
      }
    }

    return record;
  }

  listPublicFeedPosts(): PostRecord[] {
    return Array.from(this.posts.values()).filter((p) => p.visibility === 'PUBLIC');
  }

  getPostComments(postId: string): PostCommentRecord[] {
    return [...(this.commentsByPost.get(postId) ?? [])];
  }

  addPostComment(actor: KonvaRequestActor, postId: string, body: string, isAnonymous = false): PostCommentRecord {
    const clean = body.trim();
    if (!clean) {
      throw new BadRequestException('Comment body cannot be empty.');
    }
    const post = this.posts.get(postId);
    if (!post) {
      throw new NotFoundException('Post not found.');
    }
    const comment: PostCommentRecord = {
      commentId: this.nextId('comment'),
      postId,
      authorUserId: actor.userId,
      authorHandle: actor.handle,
      body: clean,
      isAnonymous,
      createdAtIso: new Date().toISOString(),
    };
    const existing = this.commentsByPost.get(postId) ?? [];
    existing.push(comment);
    this.commentsByPost.set(postId, existing);
    return comment;
  }

  listConversationsForUser(actor: KonvaRequestActor): RegisteredConversationRecord[] {
    return Array.from(this.conversations.values()).filter((c) =>
      c.participantUids.includes(actor.userId),
    );
  }

  getPrivateProfile(actor: KonvaRequestActor, targetUserId: string): PrivateUserProfileRecord {
    if (actor.userId !== targetUserId) {
      throw new ForbiddenException('Private user profiles are owner-isolated.');
    }
    const profile = this.privateProfiles.get(targetUserId);
    if (!profile) {
      throw new NotFoundException('Private profile not found.');
    }
    return profile;
  }

  getNotificationsForUser(actor: KonvaRequestActor): PushNotificationRecord[] {
    return [...(this.notificationsByUser.get(actor.userId) ?? [])];
  }
}
