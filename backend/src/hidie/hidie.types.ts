export const SessionRole = {
  REGISTERED_USER: 'REGISTERED_USER',
  HIDIE_WHATSAPP_GUEST: 'HIDIE_WHATSAPP_GUEST',
} as const;
export type SessionRole = (typeof SessionRole)[keyof typeof SessionRole];

export const DeliveryPreference = {
  IN_APP: 'IN_APP',
  WHATSAPP: 'WHATSAPP',
} as const;
export type DeliveryPreference = (typeof DeliveryPreference)[keyof typeof DeliveryPreference];

export const ApprovalStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  FLAGGED: 'FLAGGED',
} as const;
export type ApprovalStatus = (typeof ApprovalStatus)[keyof typeof ApprovalStatus];

export const ModerationStatus = {
  CLEAN: 'CLEAN',
  FLAGGED: 'FLAGGED',
  BLOCKED: 'BLOCKED',
} as const;
export type ModerationStatus = (typeof ModerationStatus)[keyof typeof ModerationStatus];

export const WhatsAppSourceType = {
  HIDIE_RESPONSE: 'HIDIE_RESPONSE',
  DIRECT_REPLY_SINGLE: 'DIRECT_REPLY_SINGLE',
  COMMENT: 'COMMENT',
  REPLY: 'REPLY',
  CONVERSATION_BULK: 'CONVERSATION_BULK',
  OTHER_USER_MESSAGE: 'OTHER_USER_MESSAGE',
  PRIVATE_NOTIFICATION: 'PRIVATE_NOTIFICATION',
} as const;
export type WhatsAppSourceType = (typeof WhatsAppSourceType)[keyof typeof WhatsAppSourceType];

export const WhatsAppDeliveryStatus = {
  PENDING_CONFIRMATION: 'PENDING_CONFIRMATION',
  SENT: 'SENT',
  DELIVERED: 'DELIVERED',
  FAILED: 'FAILED',
  DUPLICATE_BLOCKED: 'DUPLICATE_BLOCKED',
} as const;
export type WhatsAppDeliveryStatus = (typeof WhatsAppDeliveryStatus)[keyof typeof WhatsAppDeliveryStatus];

export interface KonvaRequestActor {
  userId: string;
  handle: string;
  role: SessionRole;
  isBanned?: boolean;
  verifiedWhatsappE164?: string | null;
}

export interface HidieShareLinkRecord {
  linkId: string;
  ownerUserId: string;
  ownerHandle: string;
  title: string;
  shareUrl: string;
  active: boolean;
  createdAtIso: string;
}

export interface HidieMessageRecord {
  messageId: string;
  shareLinkId: string;
  conversationId: string;
  recipientUserId: string;
  recipientHandle: string;
  senderGuestUid: string | null;
  senderRegisteredUserId: string | null;
  senderRole: SessionRole;
  senderAlias: string;
  body: string;
  deliveryPreference: DeliveryPreference;
  autoSendAuthorized: false;
  verifiedWhatsappE164: string | null;
  whatsappNumberVerified: boolean;
  trackingToken: string;
  trackingUrl: string;
  moderationStatus: ModerationStatus;
  approvalStatus: ApprovalStatus;
  selectedResponseId: string | null;
  selectedResponseText: string | null;
  authorizedResponseForTracking: boolean;
  whatsappDeliveryStatus: WhatsAppDeliveryStatus | null;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface WhatsAppDeliveryAuditRecord {
  deliveryId: string;
  dedupKey: string;
  senderUserId: string;
  recipientUserId: string | null;
  recipientWhatsappE164: string;
  conversationId: string;
  selectedMessageId: string;
  selectedMessageText: string;
  sourceType: WhatsAppSourceType;
  explicitUserInitiated: boolean;
  previewConfirmed: boolean;
  timestampIso: string;
  deliveryStatus: WhatsAppDeliveryStatus;
}

export interface PostRecord {
  postId: string;
  authorUserId: string;
  authorHandle: string;
  content: string;
  visibility: 'PUBLIC' | 'FOLLOWERS' | 'ONLY_ME';
  createdAtIso: string;
}

export interface PostCommentRecord {
  commentId: string;
  postId: string;
  authorUserId: string;
  authorHandle: string;
  body: string;
  isAnonymous: boolean;
  createdAtIso: string;
}

export interface RegisteredConversationRecord {
  conversationId: string;
  participantUids: string[];
  peerHandle: string;
  messages: Array<{
    messageId: string;
    senderUserId: string;
    text: string;
    createdAtIso: string;
  }>;
}

export interface PrivateUserProfileRecord {
  userId: string;
  username: string;
  email: string;
  phoneE164: string;
  bio: string;
}

export interface PushNotificationRecord {
  notificationId: string;
  userId: string;
  title: string;
  detail: string;
  createdAtIso: string;
}

export interface SubmitHidieMessageInput {
  shareLinkId: string;
  promptText: string;
  senderAlias?: string;
  deliveryPreference: DeliveryPreference;
  recipientWhatsappE164?: string | null;
  whatsappNumberVerified?: boolean;
}

export interface SendWhatsAppMessageInput {
  conversationId: string;
  selectedMessageId: string;
  selectedMessageText: string;
  sourceType: WhatsAppSourceType;
  recipientUserId?: string | null;
  recipientWhatsappE164: string;
  recipientWhatsappVerified?: boolean;
  explicitUserInitiated: boolean;
  previewConfirmed: boolean;
  selectedMessageCount?: number;
  postOwnerUserId?: string | null;
  participantUserIds?: string[];
}
