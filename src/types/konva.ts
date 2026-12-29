export const CHAT_EXPIRATION_MS = 12 * 60 * 60 * 1000;
export const CHAT_WARNING_THRESHOLD_MS = 11 * 60 * 60 * 1000;
export const STORY_TTL_MS = 24 * 60 * 60 * 1000;
export const SUBSCRIPTION_MONTH_MS = 30 * 24 * 60 * 60 * 1000;

export enum AppScreen {
  PRESTECH_INTRO = 'PRESTECH_INTRO',
  SPLASH = 'SPLASH',
  ONBOARDING = 'ONBOARDING',
  LANDING = 'LANDING',
  REGISTRATION = 'REGISTRATION',
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
}

export enum DashboardTab {
  FEED = 'FEED',
  REELS = 'REELS',
  PLUG = 'PLUG',
  SEARCH = 'SEARCH',
  PROFILE = 'PROFILE',
  LIVE = 'LIVE',
  MESSAGES = 'MESSAGES',
}

export enum ModerationStatus {
  VERIFIED = 'VERIFIED',
  FLAGGED = 'FLAGGED',
  REMOVED = 'REMOVED',
}

export enum RegistrationStep {
  DETAILS = 'DETAILS',
  VERIFICATION = 'VERIFICATION',
}

export enum MediaAttachmentType {
  NONE = 'NONE',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  DOCUMENT = 'DOCUMENT',
  VOICE_NOTE = 'VOICE_NOTE',
}

export enum ChatExtensionPaymentStatus {
  NONE = 'NONE',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  VERIFIED = 'VERIFIED',
  FAILED = 'FAILED',
}

export enum CreatorVerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  SUSPENDED = 'SUSPENDED',
}

export enum LiveSignalingState {
  IDLE = 'IDLE',
  WEBRTC_SIGNALING_READY = 'WEBRTC_SIGNALING_READY',
  LIVE_ACTIVE = 'LIVE_ACTIVE',
  TERMINATED_BY_ADMIN = 'TERMINATED_BY_ADMIN',
  ENDED = 'ENDED',
}

export enum LiveAudienceMode {
  PUBLIC = 'Public',
  FOLLOWERS = 'Followers only',
  SUBSCRIBERS_K30 = 'Subscribers (K30)',
}

export enum UserPresenceStatus {
  ONLINE = 'Online',
  AWAY = 'Away',
  OFFLINE = 'Offline',
}

export enum ProfileVisibilityMode {
  OPEN = 'OPEN',
  PRIVATE = 'PRIVATE',
  SUBSCRIBER_CONTENT = 'SUBSCRIBER_CONTENT',
}

export enum StoryPrivacy {
  PUBLIC = 'PUBLIC',
  FOLLOWERS = 'FOLLOWERS',
  FAVORITES = 'FAVORITES',
  PRIVATE = 'PRIVATE',
}

export enum PlugDropAccessTier {
  PUBLIC_FREE = 'PUBLIC_FREE',
  FOLLOWER_ONLY = 'FOLLOWER_ONLY',
  SUBSCRIBER_K30 = 'SUBSCRIBER_K30',
}

export enum PlugFeedFilter {
  ALL = 'All',
  FREE = 'Free',
  SUBSCRIBER_ONLY = 'Subscriber-only',
  FOLLOWED_CREATORS = 'Followed creators',
  FAVORITE_CREATORS = 'Favorite creators',
  PHOTOS = 'Photos',
  VIDEOS = 'Videos',
  LIVE_CREATORS = 'Live creators',
}

export enum PlugMode {
  VIEWER = 'VIEWER',
  CREATOR = 'CREATOR',
}

export enum ChatWallpaperPreset {
  DEFAULT_MIDNIGHT = 'DEFAULT_MIDNIGHT',
  NEON_GRID = 'NEON_GRID',
  GOLD_AURORA = 'GOLD_AURORA',
  CYBER_VIOLET = 'CYBER_VIOLET',
  CUSTOM_PHOTO = 'CUSTOM_PHOTO',
}

export enum ProfileSubSection {
  OVERVIEW = 'OVERVIEW',
  SETTINGS = 'SETTINGS',
  ACCOUNT_SETTINGS = 'ACCOUNT_SETTINGS',
  CREATOR_DASHBOARD = 'CREATOR_DASHBOARD',
}

export enum PostAudience {
  PUBLIC = 'PUBLIC',
  FOLLOWERS = 'FOLLOWERS',
  ONLY_ME = 'ONLY_ME',
  SUBSCRIBERS_K30 = 'SUBSCRIBERS_K30',
}

export enum CommentPermission {
  EVERYONE = 'EVERYONE',
  FOLLOWERS = 'FOLLOWERS',
  DISABLED = 'DISABLED',
}

export enum PostKind {
  STANDARD = 'STANDARD',
  REEL = 'REEL',
  PLUG_DROP = 'PLUG_DROP',
  SHARED = 'SHARED',
}

export enum NewPostComposerMode {
  POST = 'POST',
  REEL = 'REEL',
  PLUG_DROP = 'PLUG_DROP',
}

export enum CreatorToolSection {
  NONE = 'NONE',
  SCHEDULE_LIVE = 'SCHEDULE_LIVE',
  EARNINGS = 'EARNINGS',
  ANALYTICS = 'ANALYTICS',
  AUDIENCE_MANAGEMENT = 'AUDIENCE_MANAGEMENT',
}

export enum HidieSessionRole {
  REGISTERED_USER = 'REGISTERED_USER',
  HIDIE_WHATSAPP_GUEST = 'HIDIE_WHATSAPP_GUEST',
}

export enum HidieDeliveryPreference {
  IN_APP = 'IN_APP',
  WHATSAPP = 'WHATSAPP',
}

export enum HidieModerationStatus {
  CLEAN = 'CLEAN',
  FLAGGED = 'FLAGGED',
  BLOCKED = 'BLOCKED',
}

export enum HidieApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  FLAGGED = 'FLAGGED',
}

export enum WhatsAppDispatchSourceType {
  HIDIE_RESPONSE = 'HIDIE_RESPONSE',
  DIRECT_REPLY_SINGLE = 'DIRECT_REPLY_SINGLE',
  COMMENT = 'COMMENT',
  REPLY = 'REPLY',
  CONVERSATION_BULK = 'CONVERSATION_BULK',
  OTHER_USER_MESSAGE = 'OTHER_USER_MESSAGE',
  PRIVATE_NOTIFICATION = 'PRIVATE_NOTIFICATION',
}

export enum WhatsAppDeliveryStatus {
  PENDING_CONFIRMATION = 'PENDING_CONFIRMATION',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  DUPLICATE_BLOCKED = 'DUPLICATE_BLOCKED',
}

export enum MonetizationCategory {
  CREATOR_PAID_MESSAGE_K10 = 'CREATOR_PAID_MESSAGE_K10',
  CREATOR_SUBSCRIPTION_K30 = 'CREATOR_SUBSCRIPTION_K30',
  DONATION = 'DONATION',
  LIVE_GIFT = 'LIVE_GIFT',
  LIVE_EVENT_ACCESS = 'LIVE_EVENT_ACCESS',
}

export enum PaymentRail {
  MTN_MOBILE_MONEY = 'MTN_MOBILE_MONEY',
  AIRTEL_MONEY = 'AIRTEL_MONEY',
  ZAMTEL_KWACHA = 'ZAMTEL_KWACHA',
  ZAMBIA_BANK_TRANSFER = 'ZAMBIA_BANK_TRANSFER',
  CARD_GATEWAY = 'CARD_GATEWAY',
}

export enum CommissionVerificationStatus {
  PENDING_BACKEND = 'PENDING_BACKEND',
  VERIFIED = 'VERIFIED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  DISPUTED = 'DISPUTED',
}

export enum PayoutStatus {
  HELD_IN_ESCROW = 'HELD_IN_ESCROW',
  PENDING_PAYOUT = 'PENDING_PAYOUT',
  VERIFIED_PAYOUT = 'VERIFIED_PAYOUT',
  PAID_OUT = 'PAID_OUT',
  FAILED = 'FAILED',
}

export enum KonvaThemeMode {
  DARK = 'DARK',
  LIGHT = 'LIGHT',
}

export interface AgeVerificationRecord {
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  calculatedAgeYears: number;
  confirmed18PlusCheckbox: boolean;
  performerConsentAttested: boolean;
  legalEligibilityAttested: boolean;
  verifiedAtEpochMs: number;
}

export interface CreatorPayoutConfig {
  methodLabel: string;
  beneficiaryName: string;
  accountReferenceMasked: string;
  verificationStatus: string;
  latestPayoutStatus: string;
}

export interface KonvaUser {
  id: string;
  displayName: string;
  username: string;
  emailOrPhone: string;
  secondaryEmail?: string;
  countryIso: string;
  countryDialCode: string;
  bio: string;
  location: string;
  websiteUrl: string;
  avatarUri?: string;
  coverPhotoUri?: string;
  profileMode: ProfileVisibilityMode;
  profileThemeId: string;
  subscriberPriceZmw: number;
  isOnline: boolean;
  isAgeVerified18Plus: boolean;
  ageVerificationRecord?: AgeVerificationRecord;
  isSuspendedOrBanned: boolean;
  authMethod: string;
  dobFormatted: string;
  isCreatorAccount: boolean;
  payoutConfig?: CreatorPayoutConfig;
}

export interface PostComment {
  id: string;
  authorUserId: string;
  authorName: string;
  isAnonymous: boolean;
  anonymousAlias: string;
  body: string;
  timestampLabel: string;
}

export interface CommunityPost {
  id: string;
  authorUserId: string;
  authorHandle: string;
  authorDisplayName: string;
  authorAvatarUri?: string;
  isAnonymous: boolean;
  anonymousAlias: string;
  content: string;
  caption: string;
  hashtags: string[];
  mediaLabel?: string;
  mediaUris: string[];
  mediaType: MediaAttachmentType;
  timestampLabel: string;
  createdAtEpochMs: number;
  isEdited: boolean;
  moderationStatus: ModerationStatus;
  pulseCount: number;
  hasPulsed: boolean;
  isSavedByCurrentUser: boolean;
  comments: PostComment[];
  taggedHandles: string[];
  locationLabel?: string;
  musicTrackLabel?: string;
  feelingLabel?: string;
  audience: PostAudience;
  commentPermission: CommentPermission;
  postKind: PostKind;
  isCreatorAuthor: boolean;
  sharedFromPostId?: string;
  sharedFromHandle?: string;
  sharedFromExcerpt?: string;
}

export interface StoryReaction {
  id: string;
  userId: string;
  emoji: string;
}

export interface StoryReply {
  id: string;
  senderHandle: string;
  body: string;
  timestampLabel: string;
}

export interface KonvaStory {
  id: string;
  authorUserId: string;
  authorHandle: string;
  authorDisplayName: string;
  authorAvatarUri?: string;
  isCreatorStory: boolean;
  mediaUri?: string;
  mediaLabel?: string;
  mediaType: MediaAttachmentType;
  caption: string;
  stickerText: string;
  privacy: StoryPrivacy;
  createdAtEpochMs: number;
  expiresAtEpochMs: number;
  viewerHandles: string[];
  reactions: StoryReaction[];
  replies: StoryReply[];
}

export interface ChatMessage {
  id: string;
  senderUserId: string;
  senderHandle: string;
  isFromCurrentUser: boolean;
  isAnonymous: boolean;
  anonymousAlias: string;
  text: string;
  attachmentLabel?: string;
  attachmentUri?: string;
  attachmentType: MediaAttachmentType;
  isVoiceNote: boolean;
  voiceDurationSec: number;
  deliveryStatus: string;
  timestampLabel: string;
  createdAtEpochMs: number;
}

export interface ChatThread {
  id: string;
  peerUserId: string;
  peerHandle: string;
  isPeerOnline: boolean;
  isCreatorThread: boolean;
  creatorPaidUnlocked: boolean;
  paidMessageFeeDisplay: string;
  paidMessagePaymentStatus: ChatExtensionPaymentStatus;
  isAnonymousThread: boolean;
  anonymousPeerAlias: string;
  localAnonymousAlias: string;
  messages: ChatMessage[];
  lastActivityEpochMs: number;
  warningNotifiedAt11h: boolean;
  isClearedByRetention: boolean;
  extensionPriceDisplay: string;
  paymentStatus: ChatExtensionPaymentStatus;
  pendingTransactionRef?: string;
  verifiedTransactionIds: string[];
  wallpaperPreset: ChatWallpaperPreset;
  isPasswordProtected: boolean;
  isUnlockedForSession: boolean;
  unreadCount: number;
  isMessageRequest: boolean;
}

export interface CreatorDrop {
  id: string;
  creatorHandle: string;
  creatorUserId: string;
  caption: string;
  hashtags: string[];
  mediaLabel?: string;
  mediaUri?: string;
  mediaType: MediaAttachmentType;
  accessTier: PlugDropAccessTier;
  allowPublicNonFollowers: boolean;
  timestampLabel: string;
  likeCount: number;
  hasLiked: boolean;
  comments: PostComment[];
}

export interface CreatorSubscriptionRecord {
  creatorUserId: string;
  creatorHandle: string;
  creatorTitle: string;
  monthlyPriceZmw: number;
  status: ChatExtensionPaymentStatus;
  transactionRef: string;
  expiresAtEpochMs: number;
  autoRenewEnabled: boolean;
}

export interface FavoriteCreatorEntry {
  creatorUserId: string;
  creatorHandle: string;
  creatorTitle: string;
  category: string;
  notifyNewPosts: boolean;
  isCurrentlyLive: boolean;
  newPostCount: number;
}

export interface CreatorProfile {
  creatorUserId: string;
  creatorHandle: string;
  title: string;
  category: string;
  bio: string;
  verificationStatus: CreatorVerificationStatus;
  isApproved: boolean;
  broadcastingPermitted: boolean;
  accountStandingPermitted: boolean;
  followerCount: number;
  subscriberCount: number;
  monthlySubscriptionZmw: number;
  paidMessageFeeZmw: number;
  subscriptionEnabled: boolean;
  isFollowedByCurrentUser: boolean;
  payoutConfig: CreatorPayoutConfig;
  drops: CreatorDrop[];
}

export interface ScheduledLiveBroadcast {
  id: string;
  creatorUserId: string;
  creatorHandle: string;
  creatorDisplayName: string;
  title: string;
  category: string;
  scheduledAtLabel: string;
  scheduledAtEpochMs: number;
  status: 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';
}

export interface SupportLiveActivityRecord {
  id: string;
  receiptId: string;
  broadcastId: string;
  broadcastTitle: string;
  creatorUserId: string;
  creatorHandle: string;
  supporterUserId: string;
  supporterLabel: string;
  amountZmw: number;
  paymentMethodLabel: string;
  timestampLabel: string;
  isTestTransaction: boolean;
  withdrawable: boolean;
}

export interface LiveChatMessage {
  id: string;
  senderUserId: string;
  displayLabel: string;
  isAnonymous: boolean;
  text: string;
  isGiftOrDonation: boolean;
  giftAmountDisplay?: string;
  timestampLabel: string;
}

export interface LiveBroadcast {
  id: string;
  creatorUserId: string;
  creatorHandle: string;
  creatorDisplayName: string;
  creatorVerified: boolean;
  title: string;
  caption: string;
  category: string;
  thumbnailLabel?: string;
  coverImageUri?: string;
  creatorAvatarUri?: string;
  audienceMode: LiveAudienceMode;
  isChatEnabled: boolean;
  viewerCount: number;
  startedAtEpochMs: number;
  webrtcRoomId: string;
  signalingState: LiveSignalingState;
  chatMessages: LiveChatMessage[];
  giftsTotalZmw: number;
  reactionCounts: Record<string, number>;
}

export interface ModerationReport {
  id: string;
  targetType: string;
  postId: string;
  reportedUserId: string;
  postExcerpt: string;
  reason: string;
  timestampLabel: string;
  resolved: boolean;
}

export interface CommissionLedgerBreakdown {
  transactionReference: string;
  category: MonetizationCategory;
  rail: PaymentRail;
  grossNgwee: number;
  platformCommissionNgwee: number;
  creatorNetNgwee: number;
  processingFeeNgwee: number;
  commissionAlreadyDeducted: boolean;
  verificationStatus: CommissionVerificationStatus;
  payoutStatus: PayoutStatus;
}

export interface FinancialLedgerRecord {
  id: string;
  title: string;
  counterpartyHandle: string;
  breakdown: CommissionLedgerBreakdown;
  timestampLabel: string;
  disputeOrRefundNote?: string;
}

export interface KonvaNotification {
  id: string;
  title: string;
  detail: string;
  timestampLabel: string;
  unread: boolean;
}

export interface UserSettingsState {
  notificationsEnabled: boolean;
  creatorPostAlertsEnabled: boolean;
  readReceiptsEnabled: boolean;
  anonymousModeDefault: boolean;
  defaultStoryPrivacy: StoryPrivacy;
  defaultWallpaperPreset: ChatWallpaperPreset;
  highContrastLabels: boolean;
  reducedMotionPreferred: boolean;
  hasRespondedToStorageConsent: boolean;
  optionalAnalyticsConsent: boolean;
  marketingEmailsSubscribed: boolean;
  themeMode: KonvaThemeMode;
  autoplayVideosEnabled: boolean;
  dataSaverModeEnabled: boolean;
  selectedPlugMode: PlugMode;
  plugViewerNickname: string;
}

export interface HidieShareLink {
  id: string;
  ownerUserId: string;
  ownerHandle: string;
  title: string;
  shareUrl: string;
  active: boolean;
  createdAtEpochMs: number;
}

export interface HidieMessageItem {
  id: string;
  shareLinkId: string;
  conversationId: string;
  recipientUserId: string;
  recipientHandle: string;
  senderUserId: string;
  senderRole: HidieSessionRole;
  senderAlias: string;
  body: string;
  deliveryPreference: HidieDeliveryPreference;
  autoSendAuthorized: boolean;
  verifiedWhatsappE164?: string;
  whatsappNumberVerified: boolean;
  trackingToken: string;
  moderationStatus: HidieModerationStatus;
  approvalStatus: HidieApprovalStatus;
  selectedResponseId?: string;
  selectedResponseText?: string;
  authorizedResponseForTracking: boolean;
  whatsappDeliveryStatus?: WhatsAppDeliveryStatus;
  createdAtEpochMs: number;
  timestampLabel: string;
}

export interface HidieTrackingRecord {
  trackingToken: string;
  messageId: string;
  conversationId: string;
  recipientUserId: string;
  recipientHandle: string;
  guestSenderUid: string;
  promptExcerpt: string;
  deliveryPreference: HidieDeliveryPreference;
  approvalStatus: HidieApprovalStatus;
  moderationStatus: HidieModerationStatus;
  authorizedResponseId?: string;
  authorizedResponseText?: string;
  whatsappDeliveryStatus?: WhatsAppDeliveryStatus;
  updatedAtEpochMs: number;
}

export interface WhatsAppDeliveryAuditEntry {
  deliveryId: string;
  senderUserId: string;
  recipientUserId?: string;
  recipientWhatsappE164: string;
  conversationId: string;
  selectedMessageId: string;
  selectedMessageText: string;
  sourceType: WhatsAppDispatchSourceType;
  timestampEpochMs: number;
  timestampLabel: string;
  deliveryStatus: WhatsAppDeliveryStatus;
  dedupKey: string;
}

export interface WhatsAppConfirmationPreviewState {
  senderUserId: string;
  senderHandle: string;
  recipientUserId?: string;
  recipientLabel: string;
  verifiedRecipientWhatsappE164: string;
  conversationId: string;
  selectedMessageId: string;
  selectedMessageText: string;
  sourceType: WhatsAppDispatchSourceType;
  participantUserIds: string[];
  postOwnerUserId?: string;
  hidieMessageId?: string;
  trackingToken?: string;
}

export interface DataDeletionReceipt {
  receiptId: string;
  deletedUserHandle: string;
  submittedAtLabel: string;
  reason: string;
  deletedItemsSummary: string;
}

export interface FriendRequestEntry {
  id: string;
  requesterUserId: string;
  requesterHandle: string;
  requesterDisplayName: string;
  timestampLabel: string;
}

export interface KonvaAppState {
  currentScreen: AppScreen;
  hasCompletedOnboarding: boolean;
  selectedTab: DashboardTab;
  previousNonPlugTab: DashboardTab;
  profileSubSection: ProfileSubSection;
  currentUser: KonvaUser | null;
  registeredUsers: KonvaUser[];
  bannedUserIds: string[];
  blockedUserIds: string[];
  followingHandles: string[];
  followerHandles: string[];
  friendHandles: string[];
  incomingFriendRequests: FriendRequestEntry[];
  outgoingFriendRequestHandles: string[];
  favoriteCreators: FavoriteCreatorEntry[];
  activeSubscriptions: CreatorSubscriptionRecord[];
  posts: CommunityPost[];
  stories: KonvaStory[];
  threads: ChatThread[];
  activeThreadId: string | null;
  lockedThreadIds: string[];
  threadPasswords: Record<string, string>;
  creatorProfile: CreatorProfile | null;
  creatorProfilesDirectory: CreatorProfile[];
  plugFeedFilter: PlugFeedFilter;
  plug18PromptAcknowledgedInSession: boolean;
  liveBroadcasts: LiveBroadcast[];
  activeBroadcastId: string | null;
  scheduledBroadcasts: ScheduledLiveBroadcast[];
  supportLiveActivities: SupportLiveActivityRecord[];
  reports: ModerationReport[];
  financialLedger: FinancialLedgerRecord[];
  notifications: KonvaNotification[];
  settings: UserSettingsState;
  sessionRole: HidieSessionRole;
  guestWhatsappE164?: string;
  guestSessionAlias: string;
  hidieShareLinks: HidieShareLink[];
  hidieMessages: HidieMessageItem[];
  hidieTrackingRecords: HidieTrackingRecord[];
  whatsappDeliveryAuditLogs: WhatsAppDeliveryAuditEntry[];
  pendingWhatsAppPreview: WhatsAppConfirmationPreviewState | null;
  dataDeletionReceipt: DataDeletionReceipt | null;
  activeComposerMode: NewPostComposerMode | null;
  showCreateSheet: boolean;
  showNotificationsSheet: boolean;
  showHidieHub: boolean;
  inspectedUserHandle: string | null;
  activeCreatorTool: CreatorToolSection;
  toastMessage: string | null;
}
