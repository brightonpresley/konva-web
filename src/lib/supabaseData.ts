import { User } from '@supabase/supabase-js';
import {
  ChatExtensionPaymentStatus,
  ChatWallpaperPreset,
  CommentPermission,
  CommunityPost,
  CreatorDrop,
  CreatorProfile,
  CreatorSubscriptionRecord,
  CreatorVerificationStatus,
  FavoriteCreatorEntry,
  FriendRequestEntry,
  HidieApprovalStatus,
  HidieDeliveryPreference,
  HidieMessageItem,
  HidieModerationStatus,
  HidieSessionRole,
  HidieShareLink,
  KonvaNotification,
  KonvaStory,
  KonvaUser,
  LiveAudienceMode,
  LiveBroadcast,
  LiveSignalingState,
  MediaAttachmentType,
  ModerationStatus,
  PlugDropAccessTier,
  PostAudience,
  PostKind,
  ProfileVisibilityMode,
  ScheduledLiveBroadcast,
  StoryPrivacy,
  SupportLiveActivityRecord,
  UserSettingsState,
  WhatsAppDeliveryStatus,
} from '../types/konva';
import { formatTimeLabel, normalizeHandle } from './domain';
import { getSupabaseClient, sanitizeMediaUrl, supabase } from './supabase';

const PUBLIC_PROFILE_COLUMNS =
  'id, display_name, username, country_iso, country_dial_code, bio, location, website_url, avatar_url, cover_photo_url, profile_mode, profile_theme_id, subscriber_price_zmw, is_online, is_age_verified_18_plus, is_suspended_or_banned, auth_method, is_creator_account';

export function mapProfileRowToUser(
  row: Record<string, unknown>,
  privateContact?: { email?: string; phone_e164?: string | null } | null,
): KonvaUser {
  return {
    id: String(row.id),
    displayName: String(row.display_name ?? 'KONVA Member'),
    username: normalizeHandle(String(row.username ?? '@member')),
    emailOrPhone: privateContact?.email || privateContact?.phone_e164 || '',
    countryIso: String(row.country_iso ?? 'ZM'),
    countryDialCode: String(row.country_dial_code ?? '+260'),
    bio: String(row.bio ?? ''),
    location: String(row.location ?? ''),
    websiteUrl: String(row.website_url ?? ''),
    avatarUri: sanitizeMediaUrl(row.avatar_url as string | null),
    coverPhotoUri: sanitizeMediaUrl(row.cover_photo_url as string | null),
    profileMode: (row.profile_mode as ProfileVisibilityMode) || ProfileVisibilityMode.OPEN,
    profileThemeId: String(row.profile_theme_id ?? 'KONVA_NEON'),
    subscriberPriceZmw: Number(row.subscriber_price_zmw ?? 30),
    isOnline: Boolean(row.is_online),
    isAgeVerified18Plus: Boolean(row.is_age_verified_18_plus),
    ageVerificationRecord: row.age_verification_record as KonvaUser['ageVerificationRecord'],
    isSuspendedOrBanned: Boolean(row.is_suspended_or_banned),
    authMethod: String(row.auth_method ?? 'Password'),
    dobFormatted: String(row.dob_formatted ?? ''),
    isCreatorAccount: Boolean(row.is_creator_account),
  };
}

export async function signUpWithSupabase(params: {
  email: string;
  password: string;
  displayName: string;
  username: string;
  phoneE164: string;
  countryIso: string;
  countryDialCode: string;
  dobFormatted: string;
  isAgeVerified18Plus: boolean;
}) {
  const client = getSupabaseClient();
  const cleanHandle = normalizeHandle(params.username);
  const { data, error } = await client.auth.signUp({
    email: params.email.trim().toLowerCase(),
    password: params.password,
    options: {
      emailRedirectTo: window.location.origin,
      data: {
        display_name: params.displayName.trim(),
        username: cleanHandle,
        phone_e164: params.phoneE164,
        country_iso: params.countryIso,
        country_dial_code: params.countryDialCode,
        dob_formatted: params.dobFormatted,
        is_age_verified_18_plus: params.isAgeVerified18Plus,
      },
    },
  });
  if (error) {
    throw new Error(error.message || 'Could not create your Supabase account.');
  }
  return data;
}

export async function signInWithSupabasePassword(params: {
  identifier: string;
  password: string;
}) {
  const client = getSupabaseClient();
  const trimmed = params.identifier.trim();
  let emailToUse = trimmed.toLowerCase();

  // If the user enters a @username, resolve the email via Edge Function / RPC or prompt for email
  if (trimmed.startsWith('@') || (!trimmed.includes('@') && !trimmed.startsWith('+'))) {
    throw new Error(
      'Sign in with the email address registered to your Supabase account (or Google OAuth).',
    );
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: emailToUse,
    password: params.password,
  });
  if (error) {
    throw new Error(error.message || 'Invalid email or password.');
  }
  return data;
}

export async function signInWithSupabaseGoogle() {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });
  if (error) {
    throw new Error(error.message || 'Could not start Google sign-in.');
  }
  return data;
}

export async function sendSupabasePasswordReset(email: string) {
  const client = getSupabaseClient();
  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: window.location.origin,
  });
  if (error) {
    throw new Error(error.message || 'Could not send password reset email.');
  }
}

export async function signOutFromSupabase() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchUserProfile(authUser: User): Promise<{
  user: KonvaUser;
  settings?: Partial<UserSettingsState>;
} | null> {
  const client = getSupabaseClient();
  const [{ data: profileRow }, { data: contactRow }] = await Promise.all([
    client
      .from('profiles')
      .select(`${PUBLIC_PROFILE_COLUMNS}, settings, dob_formatted, age_verification_record`)
      .eq('id', authUser.id)
      .maybeSingle(),
    client
      .from('profile_private_contacts')
      .select('email, phone_e164')
      .eq('user_id', authUser.id)
      .maybeSingle(),
  ]);

  if (!profileRow) {
    return null;
  }

  return {
    user: mapProfileRowToUser(profileRow as unknown as Record<string, unknown>, {
      email: contactRow?.email || authUser.email || '',
      phone_e164: contactRow?.phone_e164 ?? null,
    }),
    settings: (profileRow as unknown as { settings?: Partial<UserSettingsState> }).settings,
  };
}

export async function updateSupabaseProfile(
  userId: string,
  patch: Partial<KonvaUser>,
  settings?: UserSettingsState,
) {
  const client = getSupabaseClient();
  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.displayName !== undefined) payload.display_name = patch.displayName;
  if (patch.username !== undefined) payload.username = normalizeHandle(patch.username);
  if (patch.bio !== undefined) payload.bio = patch.bio;
  if (patch.location !== undefined) payload.location = patch.location;
  if (patch.websiteUrl !== undefined) payload.website_url = patch.websiteUrl;
  if (patch.avatarUri !== undefined) payload.avatar_url = patch.avatarUri;
  if (patch.coverPhotoUri !== undefined) payload.cover_photo_url = patch.coverPhotoUri;
  if (patch.profileMode !== undefined) payload.profile_mode = patch.profileMode;
  if (patch.subscriberPriceZmw !== undefined) payload.subscriber_price_zmw = patch.subscriberPriceZmw;
  if (patch.isAgeVerified18Plus !== undefined) payload.is_age_verified_18_plus = patch.isAgeVerified18Plus;
  if (patch.ageVerificationRecord !== undefined) payload.age_verification_record = patch.ageVerificationRecord;
  if (patch.dobFormatted !== undefined) payload.dob_formatted = patch.dobFormatted;
  if (patch.isCreatorAccount !== undefined) payload.is_creator_account = patch.isCreatorAccount;
  if (settings !== undefined) payload.settings = settings;

  const { error } = await client.from('profiles').update(payload).eq('id', userId);
  if (error) {
    throw new Error('Could not save profile changes to Supabase.');
  }
}

export interface HydratedSupabaseData {
  registeredUsers: KonvaUser[];
  posts: CommunityPost[];
  stories: KonvaStory[];
  followingHandles: string[];
  friendRequests: FriendRequestEntry[];
  favoriteCreators: FavoriteCreatorEntry[];
  blockedUserIds: string[];
  creatorProfiles: CreatorProfile[];
  subscriptions: CreatorSubscriptionRecord[];
  liveBroadcasts: LiveBroadcast[];
  scheduledBroadcasts: ScheduledLiveBroadcast[];
  supportLiveActivities: SupportLiveActivityRecord[];
  hidieShareLinks: HidieShareLink[];
  hidieMessages: HidieMessageItem[];
  notifications: KonvaNotification[];
}

export async function loadSupabaseWorkspaceData(currentUserId?: string): Promise<HydratedSupabaseData> {
  const client = getSupabaseClient();

  const [
    profilesRes,
    postsRes,
    commentsRes,
    likesRes,
    savesRes,
    storiesRes,
    followsRes,
    friendReqRes,
    favoritesRes,
    blocksRes,
    creatorsRes,
    dropsRes,
    subsRes,
    livesRes,
    scheduledRes,
    supportRes,
    hidieLinksRes,
    hidieMsgsRes,
    notifsRes,
  ] = await Promise.all([
    client.from('profiles').select(PUBLIC_PROFILE_COLUMNS).limit(50),
    client.from('posts').select('*').order('created_at', { ascending: false }).limit(50),
    client.from('post_comments').select('*').order('created_at', { ascending: true }).limit(200),
    currentUserId
      ? client.from('post_likes').select('post_id').eq('user_id', currentUserId)
      : Promise.resolve({ data: [] }),
    currentUserId
      ? client.from('saved_posts').select('post_id').eq('user_id', currentUserId)
      : Promise.resolve({ data: [] }),
    client
      .from('stories')
      .select('*, story_reactions(*), story_replies(*)')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(30),
    currentUserId
      ? client.from('follows').select('following_handle').eq('follower_id', currentUserId)
      : Promise.resolve({ data: [] }),
    currentUserId
      ? client.from('friend_requests').select('*').eq('status', 'PENDING').limit(30)
      : Promise.resolve({ data: [] }),
    currentUserId
      ? client.from('favorite_creators').select('*').eq('user_id', currentUserId)
      : Promise.resolve({ data: [] }),
    currentUserId
      ? client.from('blocked_users').select('blocked_user_id').eq('user_id', currentUserId)
      : Promise.resolve({ data: [] }),
    client.from('creator_profiles').select('*').limit(30),
    client.from('creator_drops').select('*').order('created_at', { ascending: false }).limit(50),
    currentUserId
      ? client.from('subscriptions').select('*').eq('subscriber_id', currentUserId)
      : Promise.resolve({ data: [] }),
    client.from('live_broadcasts').select('*, live_chat_messages(*)').order('started_at', { ascending: false }).limit(20),
    client.from('scheduled_broadcasts').select('*').order('scheduled_at', { ascending: true }).limit(20),
    currentUserId
      ? client.from('support_live_activities').select('*').order('created_at', { ascending: false }).limit(30)
      : Promise.resolve({ data: [] }),
    client.from('hidie_share_links').select('*').eq('active', true).order('created_at', { ascending: false }).limit(30),
    currentUserId
      ? client.from('hidie_messages').select('*').order('created_at', { ascending: false }).limit(50)
      : Promise.resolve({ data: [] }),
    currentUserId
      ? client.from('notifications').select('*').eq('user_id', currentUserId).order('created_at', { ascending: false }).limit(30)
      : Promise.resolve({ data: [] }),
  ]);

  const likedPostIds = new Set(((likesRes.data ?? []) as { post_id: string }[]).map((r) => r.post_id));
  const savedPostIds = new Set(((savesRes.data ?? []) as { post_id: string }[]).map((r) => r.post_id));

  const commentsByPost = new Map<string, CommunityPost['comments']>();
  for (const c of (commentsRes.data ?? []) as Record<string, unknown>[]) {
    const postId = String(c.post_id);
    const list = commentsByPost.get(postId) ?? [];
    list.push({
      id: String(c.id),
      authorUserId: String(c.author_id),
      authorName: String(c.author_name ?? 'Member'),
      isAnonymous: Boolean(c.is_anonymous),
      anonymousAlias: String(c.anonymous_alias ?? ''),
      body: String(c.body ?? ''),
      timestampLabel: formatTimeLabel(new Date(String(c.created_at)).getTime()),
    });
    commentsByPost.set(postId, list);
  }

  const posts: CommunityPost[] = ((postsRes.data ?? []) as Record<string, unknown>[]).map((p) => {
    const createdAt = new Date(String(p.created_at)).getTime();
    return {
      id: String(p.id),
      authorUserId: String(p.author_id),
      authorHandle: normalizeHandle(String(p.author_handle)),
      authorDisplayName: String(p.author_display_name),
      authorAvatarUri: sanitizeMediaUrl(p.author_avatar_url as string | null),
      isAnonymous: Boolean(p.is_anonymous),
      anonymousAlias: String(p.anonymous_alias ?? ''),
      content: String(p.content ?? ''),
      caption: String(p.caption ?? ''),
      hashtags: Array.isArray(p.hashtags) ? (p.hashtags as string[]) : [],
      mediaLabel: p.media_label ? String(p.media_label) : undefined,
      mediaUris: Array.isArray(p.media_urls)
        ? (p.media_urls as string[]).map((u) => sanitizeMediaUrl(u)).filter(Boolean) as string[]
        : [],
      mediaType: (p.media_type as MediaAttachmentType) || MediaAttachmentType.NONE,
      timestampLabel: formatTimeLabel(createdAt),
      createdAtEpochMs: createdAt,
      isEdited: Boolean(p.is_edited),
      moderationStatus: (p.moderation_status as ModerationStatus) || ModerationStatus.VERIFIED,
      pulseCount: Number(p.pulse_count ?? 0),
      hasPulsed: likedPostIds.has(String(p.id)),
      isSavedByCurrentUser: savedPostIds.has(String(p.id)),
      comments: commentsByPost.get(String(p.id)) ?? [],
      taggedHandles: Array.isArray(p.tagged_handles) ? (p.tagged_handles as string[]) : [],
      locationLabel: p.location_label ? String(p.location_label) : undefined,
      musicTrackLabel: p.music_track_label ? String(p.music_track_label) : undefined,
      feelingLabel: p.feeling_label ? String(p.feeling_label) : undefined,
      audience: (p.audience as PostAudience) || PostAudience.PUBLIC,
      commentPermission: (p.comment_permission as CommentPermission) || CommentPermission.EVERYONE,
      postKind: (p.post_kind as PostKind) || PostKind.STANDARD,
      isCreatorAuthor: Boolean(p.is_creator_author),
      sharedFromPostId: p.shared_from_post_id ? String(p.shared_from_post_id) : undefined,
      sharedFromHandle: p.shared_from_handle ? String(p.shared_from_handle) : undefined,
      sharedFromExcerpt: p.shared_from_excerpt ? String(p.shared_from_excerpt) : undefined,
    };
  });

  const stories: KonvaStory[] = ((storiesRes.data ?? []) as Record<string, unknown>[]).map((s) => {
    const createdAt = new Date(String(s.created_at)).getTime();
    const expiresAt = new Date(String(s.expires_at)).getTime();
    return {
      id: String(s.id),
      authorUserId: String(s.author_id),
      authorHandle: normalizeHandle(String(s.author_handle)),
      authorDisplayName: String(s.author_display_name),
      authorAvatarUri: sanitizeMediaUrl(s.author_avatar_url as string | null),
      isCreatorStory: Boolean(s.is_creator_story),
      mediaUri: sanitizeMediaUrl(s.media_url as string | null),
      mediaLabel: s.media_label ? String(s.media_label) : undefined,
      mediaType: (s.media_type as MediaAttachmentType) || MediaAttachmentType.IMAGE,
      caption: String(s.caption ?? ''),
      stickerText: String(s.sticker_text ?? ''),
      privacy: (s.privacy as StoryPrivacy) || StoryPrivacy.PUBLIC,
      createdAtEpochMs: createdAt,
      expiresAtEpochMs: expiresAt,
      viewerHandles: Array.isArray(s.viewer_handles) ? (s.viewer_handles as string[]) : [],
      reactions: Array.isArray(s.story_reactions)
        ? (s.story_reactions as Record<string, unknown>[]).map((r) => ({
            id: String(r.id),
            userId: String(r.user_id),
            emoji: String(r.emoji),
          }))
        : [],
      replies: Array.isArray(s.story_replies)
        ? (s.story_replies as Record<string, unknown>[]).map((r) => ({
            id: String(r.id),
            senderHandle: String(r.sender_handle),
            body: String(r.body),
            timestampLabel: formatTimeLabel(new Date(String(r.created_at)).getTime()),
          }))
        : [],
    };
  });

  const dropsByCreator = new Map<string, CreatorDrop[]>();
  for (const d of (dropsRes.data ?? []) as Record<string, unknown>[]) {
    const cid = String(d.creator_user_id);
    const list = dropsByCreator.get(cid) ?? [];
    list.push({
      id: String(d.id),
      creatorHandle: normalizeHandle(String(d.creator_handle)),
      creatorUserId: cid,
      caption: String(d.caption ?? ''),
      hashtags: Array.isArray(d.hashtags) ? (d.hashtags as string[]) : [],
      mediaLabel: d.media_label ? String(d.media_label) : undefined,
      mediaUri: sanitizeMediaUrl(d.media_url as string | null),
      mediaType: (d.media_type as MediaAttachmentType) || MediaAttachmentType.IMAGE,
      accessTier: (d.access_tier as PlugDropAccessTier) || PlugDropAccessTier.PUBLIC_FREE,
      allowPublicNonFollowers: Boolean(d.allow_public_non_followers),
      timestampLabel: formatTimeLabel(new Date(String(d.created_at)).getTime()),
      likeCount: Number(d.like_count ?? 0),
      hasLiked: false,
      comments: [],
    });
    dropsByCreator.set(cid, list);
  }

  const creatorProfiles: CreatorProfile[] = ((creatorsRes.data ?? []) as Record<string, unknown>[]).map((c) => ({
    creatorUserId: String(c.creator_user_id),
    creatorHandle: normalizeHandle(String(c.creator_handle)),
    title: String(c.title),
    category: String(c.category ?? 'General'),
    bio: String(c.bio ?? ''),
    verificationStatus: (c.verification_status as CreatorVerificationStatus) || CreatorVerificationStatus.VERIFIED,
    isApproved: Boolean(c.is_approved),
    broadcastingPermitted: Boolean(c.broadcasting_permitted),
    accountStandingPermitted: Boolean(c.account_standing_permitted),
    followerCount: Number(c.follower_count ?? 0),
    subscriberCount: Number(c.subscriber_count ?? 0),
    monthlySubscriptionZmw: Number(c.monthly_subscription_zmw ?? 30),
    paidMessageFeeZmw: Number(c.paid_message_fee_zmw ?? 10),
    subscriptionEnabled: Boolean(c.subscription_enabled),
    isFollowedByCurrentUser: false,
    payoutConfig: (c.payout_config as CreatorProfile['payoutConfig']) ?? {
      methodLabel: 'MTN Mobile Money (Zambia)',
      beneficiaryName: String(c.title),
      accountReferenceMasked: '••••',
      verificationStatus: 'PENDING',
      latestPayoutStatus: 'READY',
    },
    drops: dropsByCreator.get(String(c.creator_user_id)) ?? [],
  }));

  const liveBroadcasts: LiveBroadcast[] = ((livesRes.data ?? []) as Record<string, unknown>[]).map((b) => ({
    id: String(b.id),
    creatorUserId: String(b.creator_user_id),
    creatorHandle: normalizeHandle(String(b.creator_handle)),
    creatorDisplayName: String(b.creator_display_name),
    creatorVerified: Boolean(b.creator_verified),
    title: String(b.title),
    caption: String(b.caption ?? ''),
    category: String(b.category ?? 'General'),
    coverImageUri: sanitizeMediaUrl(b.cover_image_url as string | null),
    creatorAvatarUri: sanitizeMediaUrl(b.creator_avatar_url as string | null),
    audienceMode: (b.audience_mode as LiveAudienceMode) || LiveAudienceMode.PUBLIC,
    isChatEnabled: Boolean(b.is_chat_enabled),
    viewerCount: Number(b.viewer_count ?? 1),
    startedAtEpochMs: new Date(String(b.started_at)).getTime(),
    webrtcRoomId: String(b.webrtc_room_id),
    signalingState: (b.signaling_state as LiveSignalingState) || LiveSignalingState.LIVE_ACTIVE,
    chatMessages: Array.isArray(b.live_chat_messages)
      ? (b.live_chat_messages as Record<string, unknown>[]).map((m) => ({
          id: String(m.id),
          senderUserId: String(m.sender_user_id ?? ''),
          displayLabel: String(m.display_label),
          isAnonymous: Boolean(m.is_anonymous),
          text: String(m.body ?? ''),
          isGiftOrDonation: Boolean(m.is_gift_or_donation),
          giftAmountDisplay: m.gift_amount_display ? String(m.gift_amount_display) : undefined,
          timestampLabel: formatTimeLabel(new Date(String(m.created_at)).getTime()),
        }))
      : [],
    giftsTotalZmw: Number(b.gifts_total_zmw ?? 0),
    reactionCounts: (b.reaction_counts as Record<string, number>) ?? {},
  }));

  return {
    registeredUsers: ((profilesRes.data ?? []) as Record<string, unknown>[]).map((r) => mapProfileRowToUser(r)),
    posts,
    stories,
    followingHandles: ((followsRes.data ?? []) as { following_handle: string }[]).map((r) =>
      normalizeHandle(r.following_handle),
    ),
    friendRequests: ((friendReqRes.data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      requesterUserId: String(r.requester_id),
      requesterHandle: normalizeHandle(String(r.requester_handle)),
      requesterDisplayName: String(r.requester_display_name),
      timestampLabel: formatTimeLabel(new Date(String(r.created_at)).getTime()),
    })),
    favoriteCreators: ((favoritesRes.data ?? []) as Record<string, unknown>[]).map((f) => ({
      creatorUserId: String(f.creator_user_id),
      creatorHandle: normalizeHandle(String(f.creator_handle)),
      creatorTitle: String(f.creator_title),
      category: String(f.category ?? 'General'),
      notifyNewPosts: Boolean(f.notify_new_posts),
      isCurrentlyLive: liveBroadcasts.some(
        (b) => b.creatorUserId === String(f.creator_user_id) && b.signalingState === LiveSignalingState.LIVE_ACTIVE,
      ),
      newPostCount: 0,
    })),
    blockedUserIds: ((blocksRes.data ?? []) as { blocked_user_id: string }[]).map((b) => b.blocked_user_id),
    creatorProfiles,
    subscriptions: ((subsRes.data ?? []) as Record<string, unknown>[]).map((s) => ({
      creatorUserId: String(s.creator_user_id),
      creatorHandle: normalizeHandle(String(s.creator_handle)),
      creatorTitle: String(s.creator_title),
      monthlyPriceZmw: Number(s.monthly_price_zmw ?? 30),
      status: (s.status as ChatExtensionPaymentStatus) || ChatExtensionPaymentStatus.VERIFIED,
      transactionRef: String(s.transaction_ref),
      expiresAtEpochMs: new Date(String(s.expires_at)).getTime(),
      autoRenewEnabled: Boolean(s.auto_renew_enabled),
    })),
    liveBroadcasts,
    scheduledBroadcasts: ((scheduledRes.data ?? []) as Record<string, unknown>[]).map((s) => ({
      id: String(s.id),
      creatorUserId: String(s.creator_user_id),
      creatorHandle: normalizeHandle(String(s.creator_handle)),
      creatorDisplayName: String(s.creator_display_name),
      title: String(s.title),
      category: String(s.category ?? 'General'),
      scheduledAtLabel: String(s.scheduled_at_label),
      scheduledAtEpochMs: new Date(String(s.scheduled_at)).getTime(),
      status: (s.status as ScheduledLiveBroadcast['status']) || 'SCHEDULED',
    })),
    supportLiveActivities: ((supportRes.data ?? []) as Record<string, unknown>[]).map((a) => ({
      id: String(a.id),
      receiptId: String(a.receipt_id),
      broadcastId: String(a.broadcast_id),
      broadcastTitle: String(a.broadcast_title),
      creatorUserId: String(a.creator_user_id),
      creatorHandle: normalizeHandle(String(a.creator_handle)),
      supporterUserId: String(a.supporter_user_id ?? ''),
      supporterLabel: String(a.supporter_label),
      amountZmw: Number(a.amount_zmw ?? 20),
      paymentMethodLabel: String(a.payment_method_label),
      timestampLabel: formatTimeLabel(new Date(String(a.created_at)).getTime()),
      isTestTransaction: Boolean(a.is_test_transaction),
      withdrawable: Boolean(a.withdrawable),
    })),
    hidieShareLinks: ((hidieLinksRes.data ?? []) as Record<string, unknown>[]).map((l) => ({
      id: String(l.id),
      ownerUserId: String(l.owner_user_id),
      ownerHandle: normalizeHandle(String(l.owner_handle)),
      title: String(l.title),
      shareUrl: String(l.share_url),
      active: Boolean(l.active),
      createdAtEpochMs: new Date(String(l.created_at)).getTime(),
    })),
    hidieMessages: ((hidieMsgsRes.data ?? []) as Record<string, unknown>[]).map((m) => ({
      id: String(m.id),
      shareLinkId: String(m.share_link_id ?? ''),
      conversationId: String(m.conversation_id),
      recipientUserId: String(m.recipient_user_id),
      recipientHandle: normalizeHandle(String(m.recipient_handle)),
      senderUserId: String(m.sender_user_id ?? ''),
      senderRole: (m.sender_role as HidieSessionRole) || HidieSessionRole.HIDIE_WHATSAPP_GUEST,
      senderAlias: String(m.sender_alias ?? 'Anonymous Whisper'),
      body: String(m.body ?? ''),
      deliveryPreference: (m.delivery_preference as HidieDeliveryPreference) || HidieDeliveryPreference.IN_APP,
      autoSendAuthorized: Boolean(m.auto_send_authorized),
      verifiedWhatsappE164: m.verified_whatsapp_e164 ? String(m.verified_whatsapp_e164) : undefined,
      whatsappNumberVerified: Boolean(m.whatsapp_number_verified),
      trackingToken: String(m.tracking_token),
      moderationStatus: (m.moderation_status as HidieModerationStatus) || HidieModerationStatus.CLEAN,
      approvalStatus: (m.approval_status as HidieApprovalStatus) || HidieApprovalStatus.PENDING,
      selectedResponseId: m.selected_response_id ? String(m.selected_response_id) : undefined,
      selectedResponseText: m.selected_response_text ? String(m.selected_response_text) : undefined,
      authorizedResponseForTracking: Boolean(m.authorized_response_for_tracking),
      whatsappDeliveryStatus: m.whatsapp_delivery_status as WhatsAppDeliveryStatus | undefined,
      createdAtEpochMs: new Date(String(m.created_at)).getTime(),
      timestampLabel: formatTimeLabel(new Date(String(m.created_at)).getTime()),
    })),
    notifications: ((notifsRes.data ?? []) as Record<string, unknown>[]).map((n) => ({
      id: String(n.id),
      title: String(n.title),
      detail: String(n.detail),
      timestampLabel: formatTimeLabel(new Date(String(n.created_at)).getTime()),
      unread: Boolean(n.unread),
    })),
  };
}

export async function persistPostToSupabase(post: CommunityPost) {
  const client = getSupabaseClient();
  const { error } = await client.from('posts').insert({
    author_id: post.authorUserId,
    author_handle: post.authorHandle,
    author_display_name: post.authorDisplayName,
    author_avatar_url: post.authorAvatarUri ?? null,
    is_anonymous: post.isAnonymous,
    anonymous_alias: post.anonymousAlias,
    content: post.content,
    caption: post.caption,
    hashtags: post.hashtags,
    media_label: post.mediaLabel ?? null,
    media_urls: post.mediaUris,
    media_type: post.mediaType,
    location_label: post.locationLabel ?? null,
    music_track_label: post.musicTrackLabel ?? null,
    feeling_label: post.feelingLabel ?? null,
    audience: post.audience,
    comment_permission: post.commentPermission,
    post_kind: post.postKind,
    is_creator_author: post.isCreatorAuthor,
    shared_from_post_id: post.sharedFromPostId ?? null,
    shared_from_handle: post.sharedFromHandle ?? null,
    shared_from_excerpt: post.sharedFromExcerpt ?? null,
  });
  if (error) throw new Error('Could not publish post to Supabase.');
}

export function subscribeToSupabaseChanges(onRefreshNeeded: () => void): () => void {
  if (!supabase) return () => {};
  const channel = supabase
    .channel('konva-realtime-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, onRefreshNeeded)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stories' }, onRefreshNeeded)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'live_chat_messages' }, onRefreshNeeded)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, onRefreshNeeded)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'hidie_messages' }, onRefreshNeeded)
    .subscribe();

  return () => {
    void supabase?.removeChannel(channel);
  };
}

export const DEFAULT_WALLPAPER = ChatWallpaperPreset.DEFAULT_MIDNIGHT;
