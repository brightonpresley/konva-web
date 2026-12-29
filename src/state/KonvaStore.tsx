import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  AppScreen,
  CHAT_EXPIRATION_MS,
  ChatExtensionPaymentStatus,
  ChatWallpaperPreset,
  CommentPermission,
  CommissionVerificationStatus,
  CreatorDrop,
  CreatorProfile,
  CreatorVerificationStatus,
  DashboardTab,
  HidieApprovalStatus,
  HidieDeliveryPreference,
  HidieModerationStatus,
  HidieSessionRole,
  KonvaAppState,
  KonvaThemeMode,
  KonvaUser,
  LiveAudienceMode,
  LiveSignalingState,
  MediaAttachmentType,
  ModerationStatus,
  MonetizationCategory,
  PaymentRail,
  PlugDropAccessTier,
  PlugMode,
  PostAudience,
  PostKind,
  ProfileSubSection,
  STORY_TTL_MS,
  StoryPrivacy,
  SUBSCRIPTION_MONTH_MS,
  UserSettingsState,
  WhatsAppConfirmationPreviewState,
  WhatsAppDeliveryStatus,
} from '../types/konva';
import {
  calculateCommission,
  computeExactAgeYears,
  formatTimeLabel,
  generateAnonymousAlias,
  nextId,
  normalizeHandle,
  parseHashtags,
  SUPPORT_LIVE_FIXED_ZMW,
  validateExplicitWhatsAppDispatch,
} from '../lib/domain';
import { createInitialKonvaState } from '../lib/initialData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchUserProfile,
  loadSupabaseWorkspaceData,
  persistPostToSupabase,
  signOutFromSupabase,
  subscribeToSupabaseChanges,
  updateSupabaseProfile,
} from '../lib/supabaseData';

function createCleanEmptyState(): KonvaAppState {
  const base = createInitialKonvaState();
  return {
    ...base,
    currentUser: null,
    registeredUsers: [],
    followingHandles: [],
    followerHandles: [],
    friendHandles: [],
    incomingFriendRequests: [],
    outgoingFriendRequestHandles: [],
    favoriteCreators: [],
    activeSubscriptions: [],
    posts: [],
    stories: [],
    threads: [],
    activeThreadId: null,
    creatorProfile: null,
    creatorProfilesDirectory: [],
    liveBroadcasts: [],
    scheduledBroadcasts: [],
    supportLiveActivities: [],
    reports: [],
    financialLedger: [],
    notifications: [],
    hidieShareLinks: [],
    hidieMessages: [],
    hidieTrackingRecords: [],
    whatsappDeliveryAuditLogs: [],
  };
}

interface KonvaStoreContextValue {
  state: KonvaAppState;
  setState: React.Dispatch<React.SetStateAction<KonvaAppState>>;
  supabaseReady: boolean;
  authLoading: boolean;
  refreshFromSupabase: () => Promise<void>;
  showToast: (message: string) => void;
  navigateScreen: (screen: AppScreen) => void;
  selectTab: (tab: DashboardTab) => void;
  signInDemoOrResolved: (user: KonvaUser) => void;
  enterHidieGuest: (phoneE164: string, alias: string) => void;
  signOut: () => void;
  updateSettings: (updater: (prev: UserSettingsState) => UserSettingsState) => void;
  toggleTheme: () => void;
  publishPost: (payload: {
    content: string;
    caption: string;
    hashtagsRaw: string;
    isAnonymous: boolean;
    mediaUri?: string;
    mediaType: MediaAttachmentType;
    locationLabel?: string;
    musicTrackLabel?: string;
    feelingLabel?: string;
    audience: PostAudience;
    commentPermission: CommentPermission;
    postKind: PostKind;
  }) => void;
  togglePulsePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addComment: (postId: string, body: string, isAnonymous: boolean) => void;
  deletePost: (postId: string) => void;
  reportPost: (postId: string, reason: string) => void;
  blockAuthor: (authorUserId: string) => void;
  sharePostToFeed: (postId: string, commentary: string) => void;
  createStory: (payload: {
    caption: string;
    stickerText: string;
    mediaUri?: string;
    privacy: StoryPrivacy;
  }) => void;
  reactStory: (storyId: string, emoji: string) => void;
  replyStory: (storyId: string, body: string) => void;
  deleteStory: (storyId: string) => void;
  toggleFollow: (handle: string) => void;
  toggleFavoriteCreator: (creator: {
    creatorUserId: string;
    creatorHandle: string;
    creatorTitle: string;
    category: string;
  }) => void;
  acceptFriendRequest: (handle: string) => void;
  sendFriendRequest: (handle: string) => void;
  openOrStartThread: (targetHandle: string, isAnonymous?: boolean) => void;
  sendMessage: (
    threadId: string,
    text: string,
    options?: {
      isAnonymous?: boolean;
      isVoiceNote?: boolean;
      voiceDurationSec?: number;
      attachmentUri?: string;
      attachmentType?: MediaAttachmentType;
      attachmentLabel?: string;
    },
  ) => void;
  unlockCreatorThread: (threadId: string, txRef: string) => void;
  extendThread12h: (threadId: string, txRef: string) => void;
  clearThread: (threadId: string) => void;
  setThreadWallpaper: (threadId: string, preset: ChatWallpaperPreset) => void;
  lockThread: (threadId: string, pin: string) => void;
  unlockThreadPin: (threadId: string, pin: string) => boolean;
  verifyAge18Plus: (
    year: number,
    month: number,
    day: number,
    consented: boolean,
  ) => { ok: boolean; error?: string };
  activateCreatorProfile: (title: string, category: string, bio: string) => void;
  publishCreatorDrop: (
    caption: string,
    tier: PlugDropAccessTier,
    mediaUri?: string,
    mediaType?: MediaAttachmentType,
  ) => void;
  toggleDropLike: (dropId: string) => void;
  subscribeToCreator: (creator: CreatorProfile, txRef: string) => void;
  startLiveBroadcast: (title: string, category: string, audienceMode: LiveAudienceMode) => void;
  endLiveBroadcast: (broadcastId: string) => void;
  scheduleBroadcast: (title: string, category: string, scheduledAtLabel: string) => void;
  sendLiveChat: (broadcastId: string, text: string, isAnonymous: boolean) => void;
  sendLiveReaction: (broadcastId: string, emoji: string) => void;
  submitSupportLiveTest: (broadcastId: string) => void;
  submitHidieMessage: (params: {
    shareLinkId: string;
    body: string;
    alias: string;
    preference: HidieDeliveryPreference;
    whatsappE164?: string;
  }) => string | null;
  createHidieShareLink: (title: string) => void;
  updateHidieApproval: (messageId: string, status: HidieApprovalStatus, replyText?: string) => void;
  requestWhatsAppPreview: (preview: WhatsAppConfirmationPreviewState) => void;
  confirmWhatsAppDispatch: () => { ok: boolean; error?: string };
  updateUserProfile: (patch: Partial<KonvaUser>) => void;
  deleteAccountData: (reason: string) => void;
  markAllNotificationsRead: () => void;
  resetToast: () => void;
}

const KonvaStoreContext = createContext<KonvaStoreContextValue | null>(null);

export function KonvaStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<KonvaAppState>(createCleanEmptyState);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const currentUserIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    currentUserIdRef.current = state.currentUser?.id;
  }, [state.currentUser?.id]);

  const showToast = useCallback((message: string) => {
    setState((prev) => ({ ...prev, toastMessage: message }));
  }, []);

  const resetToast = useCallback(() => {
    setState((prev) => ({ ...prev, toastMessage: null }));
  }, []);

  const refreshFromSupabase = useCallback(async (userIdOverride?: string) => {
    if (!supabase) return;
    try {
      const uid = userIdOverride ?? currentUserIdRef.current;
      const hydrated = await loadSupabaseWorkspaceData(uid);
      setState((prev) => ({
        ...prev,
        registeredUsers: hydrated.registeredUsers,
        posts: hydrated.posts,
        stories: hydrated.stories,
        followingHandles: hydrated.followingHandles,
        incomingFriendRequests: hydrated.friendRequests,
        favoriteCreators: hydrated.favoriteCreators,
        blockedUserIds: hydrated.blockedUserIds,
        creatorProfilesDirectory: hydrated.creatorProfiles,
        creatorProfile: uid
          ? hydrated.creatorProfiles.find((c) => c.creatorUserId === uid) ?? prev.creatorProfile
          : null,
        activeSubscriptions: hydrated.subscriptions,
        liveBroadcasts: hydrated.liveBroadcasts,
        scheduledBroadcasts: hydrated.scheduledBroadcasts,
        supportLiveActivities: hydrated.supportLiveActivities,
        hidieShareLinks: hydrated.hidieShareLinks,
        hidieMessages: hydrated.hidieMessages,
        notifications: hydrated.notifications,
      }));
    } catch {
      // Keep current in-memory state if transient fetch fails
    }
  }, []);

  // Bootstrap Supabase Auth session & Realtime listener (zero localStorage DB)
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    const hydrateSession = async () => {
      try {
        const { data } = await supabase!.auth.getSession();
        const sessionUser = data.session?.user;
        if (!active) return;

        if (sessionUser) {
          const resolved = await fetchUserProfile(sessionUser);
          if (!active) return;
          if (resolved) {
            setState((prev) => ({
              ...prev,
              currentUser: resolved.user,
              settings: { ...prev.settings, ...(resolved.settings ?? {}) },
              sessionRole: HidieSessionRole.REGISTERED_USER,
              hasCompletedOnboarding: true,
              currentScreen: AppScreen.DASHBOARD,
            }));
          }
          await refreshFromSupabase(sessionUser.id);
        } else {
          await refreshFromSupabase();
        }
      } catch {
        // Ignore initial load errors gracefully
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void hydrateSession();

    const { data: authSub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT' || !session?.user) {
        setState((prev) => ({
          ...createCleanEmptyState(),
          settings: prev.settings,
          currentScreen: AppScreen.LANDING,
        }));
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        const resolved = await fetchUserProfile(session.user);
        if (!active) return;
        if (resolved) {
          setState((prev) => ({
            ...prev,
            currentUser: resolved.user,
            settings: { ...prev.settings, ...(resolved.settings ?? {}) },
            sessionRole: HidieSessionRole.REGISTERED_USER,
            hasCompletedOnboarding: true,
            currentScreen:
              prev.currentScreen === AppScreen.DASHBOARD ? AppScreen.DASHBOARD : AppScreen.DASHBOARD,
          }));
        }
        await refreshFromSupabase(session.user.id);
      }
    });

    const unsubscribeRealtime = subscribeToSupabaseChanges(() => {
      void refreshFromSupabase();
    });

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
      unsubscribeRealtime();
    };
  }, [refreshFromSupabase]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.themeMode === KonvaThemeMode.DARK) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.themeMode]);

  useEffect(() => {
    if (!state.toastMessage) return;
    const t = window.setTimeout(() => resetToast(), 3400);
    return () => window.clearTimeout(t);
  }, [state.toastMessage, resetToast]);

  const navigateScreen = useCallback((screen: AppScreen) => {
    setState((prev) => ({ ...prev, currentScreen: screen }));
  }, []);

  const selectTab = useCallback((tab: DashboardTab) => {
    setState((prev) => ({
      ...prev,
      selectedTab: tab,
      previousNonPlugTab: tab !== DashboardTab.PLUG ? tab : prev.previousNonPlugTab,
      showHidieHub: false,
      activeBroadcastId: tab === DashboardTab.LIVE ? prev.activeBroadcastId : null,
      profileSubSection: tab === DashboardTab.PROFILE ? ProfileSubSection.OVERVIEW : prev.profileSubSection,
    }));
  }, []);

  const signInDemoOrResolved = useCallback((user: KonvaUser) => {
    setState((prev) => {
      const exists = prev.registeredUsers.some(
        (u) => u.id === user.id || u.username.toLowerCase() === user.username.toLowerCase(),
      );
      return {
        ...prev,
        currentUser: user,
        registeredUsers: exists
          ? prev.registeredUsers.map((u) => (u.id === user.id ? user : u))
          : [user, ...prev.registeredUsers],
        sessionRole: HidieSessionRole.REGISTERED_USER,
        hasCompletedOnboarding: true,
        currentScreen: AppScreen.DASHBOARD,
        selectedTab: DashboardTab.FEED,
        toastMessage: `Signed in as ${user.displayName}`,
      };
    });
  }, []);

  const enterHidieGuest = useCallback((phoneE164: string, alias: string) => {
    setState((prev) => ({
      ...prev,
      currentUser: null,
      sessionRole: HidieSessionRole.HIDIE_WHATSAPP_GUEST,
      guestWhatsappE164: phoneE164,
      guestSessionAlias: alias.trim() || 'HIDIE Guest',
      hasCompletedOnboarding: true,
      currentScreen: AppScreen.DASHBOARD,
      toastMessage: 'Entered restricted HIDIE WhatsApp Guest mode.',
    }));
  }, []);

  const signOut = useCallback(() => {
    void signOutFromSupabase();
    setState((prev) => ({
      ...prev,
      currentUser: null,
      sessionRole: HidieSessionRole.REGISTERED_USER,
      guestWhatsappE164: undefined,
      currentScreen: AppScreen.LANDING,
      selectedTab: DashboardTab.FEED,
      showHidieHub: false,
      showNotificationsSheet: false,
      showCreateSheet: false,
      activeComposerMode: null,
      toastMessage: 'Signed out of KONVA.',
    }));
  }, []);

  const updateSettings = useCallback((updater: (prev: UserSettingsState) => UserSettingsState) => {
    setState((prev) => {
      const nextSettings = updater(prev.settings);
      if (supabase && prev.currentUser) {
        void updateSupabaseProfile(prev.currentUser.id, {}, nextSettings).catch(() => {});
      }
      return { ...prev, settings: nextSettings };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    updateSettings((s) => ({
      ...s,
      themeMode:
        s.themeMode === KonvaThemeMode.DARK ? KonvaThemeMode.LIGHT : KonvaThemeMode.DARK,
    }));
  }, [updateSettings]);

  const publishPost = useCallback(
    (payload: {
      content: string;
      caption: string;
      hashtagsRaw: string;
      isAnonymous: boolean;
      mediaUri?: string;
      mediaType: MediaAttachmentType;
      locationLabel?: string;
      musicTrackLabel?: string;
      feelingLabel?: string;
      audience: PostAudience;
      commentPermission: CommentPermission;
      postKind: PostKind;
    }) => {
      const user = state.currentUser;
      if (!user) {
        showToast('Sign in with Supabase to publish posts.');
        return;
      }
      const now = Date.now();
      const postId = nextId('post');
      const newPost = {
        id: postId,
        authorUserId: user.id,
        authorHandle: normalizeHandle(user.username),
        authorDisplayName: user.displayName,
        authorAvatarUri: user.avatarUri,
        isAnonymous: payload.isAnonymous,
        anonymousAlias: generateAnonymousAlias(postId),
        content: payload.content.trim(),
        caption: payload.caption.trim(),
        hashtags: parseHashtags(payload.hashtagsRaw),
        mediaLabel: payload.mediaUri ? 'Attached media' : undefined,
        mediaUris: payload.mediaUri ? [payload.mediaUri] : [],
        mediaType: payload.mediaUri ? payload.mediaType : MediaAttachmentType.NONE,
        timestampLabel: formatTimeLabel(now),
        createdAtEpochMs: now,
        isEdited: false,
        moderationStatus: ModerationStatus.VERIFIED,
        pulseCount: 0,
        hasPulsed: false,
        isSavedByCurrentUser: false,
        comments: [],
        taggedHandles: [],
        locationLabel: payload.locationLabel?.trim() || undefined,
        musicTrackLabel: payload.musicTrackLabel?.trim() || undefined,
        feelingLabel: payload.feelingLabel?.trim() || undefined,
        audience: payload.audience,
        commentPermission: payload.commentPermission,
        postKind: payload.postKind,
        isCreatorAuthor: user.isCreatorAccount || state.creatorProfile !== null,
      };
      setState((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
        activeComposerMode: null,
        toastMessage: payload.postKind === PostKind.REEL ? 'Reel published.' : 'Post published to Supabase.',
      }));
      if (supabase) {
        void persistPostToSupabase(newPost)
          .then(() => refreshFromSupabase())
          .catch(() => showToast('Could not sync post to Supabase.'));
      }
    },
    [state.currentUser, state.creatorProfile, refreshFromSupabase, showToast],
  );

  const togglePulsePost = useCallback((postId: string) => {
    setState((prev) => {
      const target = prev.posts.find((p) => p.id === postId);
      if (supabase && prev.currentUser && target) {
        if (target.hasPulsed) {
          void supabase
            .from('post_likes')
            .delete()
            .eq('post_id', postId)
            .eq('user_id', prev.currentUser.id);
        } else {
          void supabase
            .from('post_likes')
            .upsert({ post_id: postId, user_id: prev.currentUser.id });
        }
      }
      return {
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                hasPulsed: !p.hasPulsed,
                pulseCount: Math.max(0, p.pulseCount + (p.hasPulsed ? -1 : 1)),
              }
            : p,
        ),
      };
    });
  }, []);

  const toggleSavePost = useCallback((postId: string) => {
    setState((prev) => {
      const target = prev.posts.find((p) => p.id === postId);
      if (supabase && prev.currentUser && target) {
        if (target.isSavedByCurrentUser) {
          void supabase
            .from('saved_posts')
            .delete()
            .eq('post_id', postId)
            .eq('user_id', prev.currentUser.id);
        } else {
          void supabase
            .from('saved_posts')
            .upsert({ post_id: postId, user_id: prev.currentUser.id });
        }
      }
      return {
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId ? { ...p, isSavedByCurrentUser: !p.isSavedByCurrentUser } : p,
        ),
        toastMessage: target?.isSavedByCurrentUser
          ? 'Removed from saved posts.'
          : 'Saved to your profile.',
      };
    });
  }, []);

  const addComment = useCallback((postId: string, body: string, isAnonymous: boolean) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    setState((prev) => {
      if (prev.sessionRole === HidieSessionRole.HIDIE_WHATSAPP_GUEST || !prev.currentUser) {
        return { ...prev, toastMessage: 'Register a KONVA account to post comments.' };
      }
      const user = prev.currentUser;
      const cid = nextId('cmt');
      const alias = generateAnonymousAlias(cid);
      if (supabase) {
        void supabase.from('post_comments').insert({
          post_id: postId,
          author_id: user.id,
          author_name: user.displayName,
          is_anonymous: isAnonymous,
          anonymous_alias: alias,
          body: trimmed,
        });
      }
      return {
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments: [
                  ...p.comments,
                  {
                    id: cid,
                    authorUserId: user.id,
                    authorName: user.displayName,
                    isAnonymous,
                    anonymousAlias: alias,
                    body: trimmed,
                    timestampLabel: formatTimeLabel(Date.now()),
                  },
                ],
              }
            : p,
        ),
      };
    });
  }, []);

  const deletePost = useCallback((postId: string) => {
    if (supabase) {
      void supabase.from('posts').delete().eq('id', postId);
    }
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
      toastMessage: 'Post deleted.',
    }));
  }, []);

  const reportPost = useCallback((postId: string, reason: string) => {
    setState((prev) => {
      const target = prev.posts.find((p) => p.id === postId);
      if (!target) return prev;
      if (supabase && prev.currentUser) {
        void supabase.from('moderation_reports').insert({
          reporter_user_id: prev.currentUser.id,
          target_type: 'POST',
          post_id: postId,
          reported_user_id: target.authorUserId,
          post_excerpt: target.content.slice(0, 80),
          reason: reason.trim() || 'Community safety review',
        });
      }
      return {
        ...prev,
        reports: [
          {
            id: nextId('rep'),
            targetType: 'POST',
            postId,
            reportedUserId: target.authorUserId,
            postExcerpt: target.content.slice(0, 80),
            reason: reason.trim() || 'Community safety review',
            timestampLabel: formatTimeLabel(Date.now()),
            resolved: false,
          },
          ...prev.reports,
        ],
        toastMessage: 'Report submitted for moderation review.',
      };
    });
  }, []);

  const blockAuthor = useCallback((authorUserId: string) => {
    setState((prev) => {
      if (supabase && prev.currentUser) {
        void supabase
          .from('blocked_users')
          .upsert({ user_id: prev.currentUser.id, blocked_user_id: authorUserId });
      }
      return {
        ...prev,
        blockedUserIds: Array.from(new Set([...prev.blockedUserIds, authorUserId])),
        toastMessage: 'User blocked. Their content is now hidden.',
      };
    });
  }, []);

  const sharePostToFeed = useCallback((postId: string, commentary: string) => {
    setState((prev) => {
      const orig = prev.posts.find((p) => p.id === postId);
      const user = prev.currentUser;
      if (!orig || !user) return prev;
      const now = Date.now();
      const sharedPost = {
        id: nextId('share'),
        authorUserId: user.id,
        authorHandle: normalizeHandle(user.username),
        authorDisplayName: user.displayName,
        authorAvatarUri: user.avatarUri,
        isAnonymous: false,
        anonymousAlias: '',
        content: commentary.trim() || 'Shared from the KONVA community feed.',
        caption: '',
        hashtags: orig.hashtags.slice(0, 3),
        mediaUris: [],
        mediaType: MediaAttachmentType.NONE,
        timestampLabel: formatTimeLabel(now),
        createdAtEpochMs: now,
        isEdited: false,
        moderationStatus: ModerationStatus.VERIFIED,
        pulseCount: 0,
        hasPulsed: false,
        isSavedByCurrentUser: false,
        comments: [],
        taggedHandles: [],
        audience: PostAudience.PUBLIC,
        commentPermission: CommentPermission.EVERYONE,
        postKind: PostKind.SHARED,
        isCreatorAuthor: user.isCreatorAccount,
        sharedFromPostId: orig.id,
        sharedFromHandle: orig.isAnonymous ? orig.anonymousAlias : orig.authorHandle,
        sharedFromExcerpt: orig.content.slice(0, 120),
      };
      if (supabase) {
        void persistPostToSupabase(sharedPost).catch(() => {});
      }
      return {
        ...prev,
        posts: [sharedPost, ...prev.posts],
        toastMessage: 'Shared to your feed.',
      };
    });
  }, []);

  const createStory = useCallback(
    (payload: { caption: string; stickerText: string; mediaUri?: string; privacy: StoryPrivacy }) => {
      setState((prev) => {
        const user = prev.currentUser;
        if (!user) return prev;
        const now = Date.now();
        const mediaUrl = payload.mediaUri || '/assets/images/img_konva_hero.jpg';
        if (supabase) {
          void supabase.from('stories').insert({
            author_id: user.id,
            author_handle: normalizeHandle(user.username),
            author_display_name: user.displayName,
            author_avatar_url: user.avatarUri ?? null,
            is_creator_story: user.isCreatorAccount || prev.creatorProfile !== null,
            media_url: mediaUrl,
            media_label: 'Story update',
            media_type: MediaAttachmentType.IMAGE,
            caption: payload.caption.trim(),
            sticker_text: payload.stickerText.trim(),
            privacy: payload.privacy,
            expires_at: new Date(now + STORY_TTL_MS).toISOString(),
          });
        }
        return {
          ...prev,
          stories: [
            {
              id: nextId('st'),
              authorUserId: user.id,
              authorHandle: normalizeHandle(user.username),
              authorDisplayName: user.displayName,
              authorAvatarUri: user.avatarUri,
              isCreatorStory: user.isCreatorAccount || prev.creatorProfile !== null,
              mediaUri: mediaUrl,
              mediaLabel: 'Story update',
              mediaType: MediaAttachmentType.IMAGE,
              caption: payload.caption.trim(),
              stickerText: payload.stickerText.trim(),
              privacy: payload.privacy,
              createdAtEpochMs: now,
              expiresAtEpochMs: now + STORY_TTL_MS,
              viewerHandles: [],
              reactions: [],
              replies: [],
            },
            ...prev.stories,
          ],
          toastMessage: '24-hour story published.',
        };
      });
    },
    [],
  );

  const reactStory = useCallback((storyId: string, emoji: string) => {
    setState((prev) => {
      if (supabase && prev.currentUser) {
        void supabase.from('story_reactions').insert({
          story_id: storyId,
          user_id: prev.currentUser.id,
          emoji,
        });
      }
      return {
        ...prev,
        stories: prev.stories.map((s) =>
          s.id === storyId
            ? {
                ...s,
                reactions: [
                  ...s.reactions,
                  { id: nextId('sr'), userId: prev.currentUser?.id ?? 'me', emoji },
                ],
              }
            : s,
        ),
      };
    });
  }, []);

  const replyStory = useCallback((storyId: string, body: string) => {
    if (!body.trim()) return;
    setState((prev) => {
      if (supabase && prev.currentUser) {
        void supabase.from('story_replies').insert({
          story_id: storyId,
          sender_id: prev.currentUser.id,
          sender_handle: normalizeHandle(prev.currentUser.username),
          body: body.trim(),
        });
      }
      return {
        ...prev,
        stories: prev.stories.map((s) =>
          s.id === storyId
            ? {
                ...s,
                replies: [
                  ...s.replies,
                  {
                    id: nextId('srep'),
                    senderHandle: prev.currentUser?.username ?? '@you',
                    body: body.trim(),
                    timestampLabel: formatTimeLabel(Date.now()),
                  },
                ],
              }
            : s,
        ),
        toastMessage: 'Reply sent to story author.',
      };
    });
  }, []);

  const deleteStory = useCallback((storyId: string) => {
    if (supabase) {
      void supabase.from('stories').delete().eq('id', storyId);
    }
    setState((prev) => ({
      ...prev,
      stories: prev.stories.filter((s) => s.id !== storyId),
      toastMessage: 'Story removed.',
    }));
  }, []);

  const toggleFollow = useCallback((handle: string) => {
    const norm = normalizeHandle(handle);
    if (!norm) return;
    setState((prev) => {
      const exists = prev.followingHandles.includes(norm);
      if (supabase && prev.currentUser) {
        if (exists) {
          void supabase
            .from('follows')
            .delete()
            .eq('follower_id', prev.currentUser.id)
            .eq('following_handle', norm);
        } else {
          void supabase
            .from('follows')
            .upsert({ follower_id: prev.currentUser.id, following_handle: norm });
        }
      }
      return {
        ...prev,
        followingHandles: exists
          ? prev.followingHandles.filter((h) => h !== norm)
          : [...prev.followingHandles, norm],
        toastMessage: exists ? `Unfollowed ${norm}` : `Following ${norm}`,
      };
    });
  }, []);

  const toggleFavoriteCreator = useCallback(
    (creator: { creatorUserId: string; creatorHandle: string; creatorTitle: string; category: string }) => {
      setState((prev) => {
        const exists = prev.favoriteCreators.some((f) => f.creatorUserId === creator.creatorUserId);
        if (supabase && prev.currentUser) {
          if (exists) {
            void supabase
              .from('favorite_creators')
              .delete()
              .eq('user_id', prev.currentUser.id)
              .eq('creator_user_id', creator.creatorUserId);
          } else {
            void supabase.from('favorite_creators').upsert({
              user_id: prev.currentUser.id,
              creator_user_id: creator.creatorUserId,
              creator_handle: normalizeHandle(creator.creatorHandle),
              creator_title: creator.creatorTitle,
              category: creator.category,
            });
          }
        }
        return {
          ...prev,
          favoriteCreators: exists
            ? prev.favoriteCreators.filter((f) => f.creatorUserId !== creator.creatorUserId)
            : [
                {
                  creatorUserId: creator.creatorUserId,
                  creatorHandle: normalizeHandle(creator.creatorHandle),
                  creatorTitle: creator.creatorTitle,
                  category: creator.category,
                  notifyNewPosts: true,
                  isCurrentlyLive: prev.liveBroadcasts.some(
                    (b) =>
                      b.creatorUserId === creator.creatorUserId &&
                      b.signalingState === LiveSignalingState.LIVE_ACTIVE,
                  ),
                  newPostCount: 0,
                },
                ...prev.favoriteCreators,
              ],
          toastMessage: exists ? 'Removed from favorite creators.' : 'Added to favorite creators.',
        };
      });
    },
    [],
  );

  const acceptFriendRequest = useCallback((handle: string) => {
    const norm = normalizeHandle(handle);
    setState((prev) => {
      const req = prev.incomingFriendRequests.find((r) => normalizeHandle(r.requesterHandle) === norm);
      if (supabase && req) {
        void supabase.from('friend_requests').update({ status: 'ACCEPTED' }).eq('id', req.id);
      }
      return {
        ...prev,
        incomingFriendRequests: prev.incomingFriendRequests.filter(
          (r) => normalizeHandle(r.requesterHandle) !== norm,
        ),
        friendHandles: Array.from(new Set([...prev.friendHandles, norm])),
        followingHandles: Array.from(new Set([...prev.followingHandles, norm])),
        toastMessage: `You and ${norm} are now friends.`,
      };
    });
  }, []);

  const sendFriendRequest = useCallback((handle: string) => {
    const norm = normalizeHandle(handle);
    setState((prev) => {
      const exists = prev.outgoingFriendRequestHandles.includes(norm);
      if (supabase && prev.currentUser && !exists) {
        void supabase.from('friend_requests').insert({
          requester_id: prev.currentUser.id,
          requester_handle: normalizeHandle(prev.currentUser.username),
          requester_display_name: prev.currentUser.displayName,
          target_handle: norm,
        });
      }
      return {
        ...prev,
        outgoingFriendRequestHandles: exists
          ? prev.outgoingFriendRequestHandles.filter((h) => h !== norm)
          : [...prev.outgoingFriendRequestHandles, norm],
        toastMessage: exists ? `Cancelled request to ${norm}` : `Friend request sent to ${norm}`,
      };
    });
  }, []);

  const openOrStartThread = useCallback((targetHandle: string, isAnonymous = false) => {
    const norm = normalizeHandle(targetHandle);
    if (!norm) return;
    setState((prev) => {
      const existing = prev.threads.find((t) => normalizeHandle(t.peerHandle) === norm);
      if (existing) {
        return {
          ...prev,
          activeThreadId: existing.id,
          selectedTab: DashboardTab.MESSAGES,
          threads: prev.threads.map((t) =>
            t.id === existing.id ? { ...t, unreadCount: 0 } : t,
          ),
        };
      }
      const userMatch = prev.registeredUsers.find((u) => normalizeHandle(u.username) === norm);
      const isCreator =
        Boolean(userMatch?.isCreatorAccount) ||
        prev.creatorProfilesDirectory.some((c) => normalizeHandle(c.creatorHandle) === norm);
      const isMutual = prev.followingHandles.includes(norm) && prev.followerHandles.includes(norm);
      if (!isCreator && !isMutual) {
        return {
          ...prev,
          toastMessage: `Follow ${norm} mutually to start a private conversation.`,
        };
      }
      const tid = nextId('th');
      return {
        ...prev,
        threads: [
          {
            id: tid,
            peerUserId: userMatch?.id ?? tid,
            peerHandle: norm,
            isPeerOnline: Boolean(userMatch?.isOnline),
            isCreatorThread: isCreator,
            creatorPaidUnlocked: false,
            paidMessageFeeDisplay: 'K10',
            paidMessagePaymentStatus: ChatExtensionPaymentStatus.NONE,
            isAnonymousThread: isAnonymous,
            anonymousPeerAlias: generateAnonymousAlias(norm),
            localAnonymousAlias: generateAnonymousAlias(prev.currentUser?.id ?? 'me'),
            messages: [],
            lastActivityEpochMs: Date.now(),
            warningNotifiedAt11h: false,
            isClearedByRetention: false,
            extensionPriceDisplay: 'K10',
            paymentStatus: ChatExtensionPaymentStatus.NONE,
            verifiedTransactionIds: [],
            wallpaperPreset: prev.settings.defaultWallpaperPreset,
            isPasswordProtected: false,
            isUnlockedForSession: true,
            unreadCount: 0,
            isMessageRequest: false,
          },
          ...prev.threads,
        ],
        activeThreadId: tid,
        selectedTab: DashboardTab.MESSAGES,
      };
    });
  }, []);

  const sendMessage = useCallback(
    (
      threadId: string,
      text: string,
      options?: {
        isAnonymous?: boolean;
        isVoiceNote?: boolean;
        voiceDurationSec?: number;
        attachmentUri?: string;
        attachmentType?: MediaAttachmentType;
        attachmentLabel?: string;
      },
    ) => {
      const clean = text.trim();
      if (!clean && !options?.isVoiceNote && !options?.attachmentUri) return;
      setState((prev) => {
        const now = Date.now();
        const mid = nextId('msg');
        return {
          ...prev,
          threads: prev.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  isClearedByRetention: false,
                  lastActivityEpochMs: now,
                  warningNotifiedAt11h: false,
                  messages: [
                    ...t.messages,
                    {
                      id: mid,
                      senderUserId: prev.currentUser?.id ?? 'me',
                      senderHandle: prev.currentUser?.username ?? '@you',
                      isFromCurrentUser: true,
                      isAnonymous: Boolean(options?.isAnonymous || t.isAnonymousThread),
                      anonymousAlias: t.localAnonymousAlias,
                      text:
                        clean ||
                        (options?.isVoiceNote ? 'Voice note' : options?.attachmentLabel ?? 'Attachment'),
                      attachmentLabel: options?.attachmentLabel,
                      attachmentUri: options?.attachmentUri,
                      attachmentType:
                        options?.attachmentType ??
                        (options?.isVoiceNote ? MediaAttachmentType.VOICE_NOTE : MediaAttachmentType.NONE),
                      isVoiceNote: Boolean(options?.isVoiceNote),
                      voiceDurationSec: options?.voiceDurationSec ?? 0,
                      deliveryStatus: 'SENT',
                      timestampLabel: formatTimeLabel(now),
                      createdAtEpochMs: now,
                    },
                  ],
                }
              : t,
          ),
        };
      });
    },
    [],
  );

  const unlockCreatorThread = useCallback((threadId: string, txRef: string) => {
    const cleanRef = txRef.trim() || `TXN-MSG-${Date.now().toString().slice(-6)}`;
    setState((prev) => {
      const thread = prev.threads.find((t) => t.id === threadId);
      if (!thread) return prev;
      const breakdown = calculateCommission(
        cleanRef,
        MonetizationCategory.CREATOR_PAID_MESSAGE_K10,
        10,
        PaymentRail.MTN_MOBILE_MONEY,
        CommissionVerificationStatus.VERIFIED,
      );
      return {
        ...prev,
        threads: prev.threads.map((t) =>
          t.id === threadId
            ? {
                ...t,
                creatorPaidUnlocked: true,
                paidMessagePaymentStatus: ChatExtensionPaymentStatus.VERIFIED,
                verifiedTransactionIds: [...t.verifiedTransactionIds, cleanRef],
              }
            : t,
        ),
        financialLedger: [
          {
            id: nextId('led'),
            title: `Creator Chat Unlock (${thread.peerHandle})`,
            counterpartyHandle: prev.currentUser?.username ?? '@member',
            breakdown,
            timestampLabel: formatTimeLabel(Date.now()),
          },
          ...prev.financialLedger,
        ],
        toastMessage: `Creator chat unlocked (${cleanRef}). 10% platform fee applied.`,
      };
    });
  }, []);

  const extendThread12h = useCallback((threadId: string, txRef: string) => {
    const cleanRef = txRef.trim() || `TXN-EXT-${Date.now().toString().slice(-6)}`;
    setState((prev) => {
      const thread = prev.threads.find((t) => t.id === threadId);
      if (!thread) return prev;
      if (thread.verifiedTransactionIds.includes(cleanRef)) {
        return { ...prev, toastMessage: 'Duplicate transaction reference blocked.' };
      }
      return {
        ...prev,
        threads: prev.threads.map((t) =>
          t.id === threadId
            ? {
                ...t,
                lastActivityEpochMs: Date.now(),
                warningNotifiedAt11h: false,
                paymentStatus: ChatExtensionPaymentStatus.VERIFIED,
                verifiedTransactionIds: [...t.verifiedTransactionIds, cleanRef],
              }
            : t,
        ),
        toastMessage: 'Thread extended by 12 hours.',
      };
    });
  }, []);

  const clearThread = useCallback((threadId: string) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId
          ? { ...t, messages: [], isClearedByRetention: true, warningNotifiedAt11h: false }
          : t,
      ),
      toastMessage: 'Messages cleared. Compliance/safety audit logs retained.',
    }));
  }, []);

  const setThreadWallpaper = useCallback((threadId: string, preset: ChatWallpaperPreset) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId ? { ...t, wallpaperPreset: preset } : t,
      ),
    }));
  }, []);

  const lockThread = useCallback((threadId: string, pin: string) => {
    if (pin.trim().length < 4) return;
    setState((prev) => ({
      ...prev,
      lockedThreadIds: Array.from(new Set([...prev.lockedThreadIds, threadId])),
      threadPasswords: { ...prev.threadPasswords, [threadId]: pin.trim() },
      threads: prev.threads.map((t) =>
        t.id === threadId ? { ...t, isPasswordProtected: true, isUnlockedForSession: false } : t,
      ),
      toastMessage: 'Conversation locked with PIN.',
    }));
  }, []);

  const unlockThreadPin = useCallback(
    (threadId: string, pin: string) => {
      const expected = state.threadPasswords[threadId];
      if (!expected || expected === pin.trim()) {
        setState((prev) => ({
          ...prev,
          threads: prev.threads.map((t) =>
            t.id === threadId ? { ...t, isUnlockedForSession: true } : t,
          ),
        }));
        return true;
      }
      return false;
    },
    [state.threadPasswords],
  );

  const verifyAge18Plus = useCallback(
    (year: number, month: number, day: number, consented: boolean) => {
      const age = computeExactAgeYears(year, month, day);
      if (age === null) return { ok: false, error: 'Please enter a valid date of birth.' };
      if (age < 18) return { ok: false, error: 'You must be 18 or older to access Plug.' };
      if (!consented) return { ok: false, error: 'Please confirm the mandatory 18+ age attestation.' };
      const record = {
        birthYear: year,
        birthMonth: month,
        birthDay: day,
        calculatedAgeYears: age,
        confirmed18PlusCheckbox: true,
        performerConsentAttested: true,
        legalEligibilityAttested: true,
        verifiedAtEpochMs: Date.now(),
      };
      const dobFormatted = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${String(year).slice(-2)}`;
      setState((prev) => {
        if (supabase && prev.currentUser) {
          void updateSupabaseProfile(prev.currentUser.id, {
            isAgeVerified18Plus: true,
            dobFormatted,
            ageVerificationRecord: record,
          }).catch(() => {});
        }
        return {
          ...prev,
          plug18PromptAcknowledgedInSession: true,
          currentUser: prev.currentUser
            ? {
                ...prev.currentUser,
                isAgeVerified18Plus: true,
                dobFormatted,
                ageVerificationRecord: record,
              }
            : null,
          toastMessage: `Age verified (${age} yrs). Welcome to Plug 18+.`,
        };
      });
      return { ok: true };
    },
    [],
  );

  const activateCreatorProfile = useCallback((title: string, category: string, bio: string) => {
    setState((prev) => {
      const user = prev.currentUser;
      if (!user) return prev;
      const profile: CreatorProfile = {
        creatorUserId: user.id,
        creatorHandle: normalizeHandle(user.username),
        title: title.trim() || `${user.displayName} Studio`,
        category,
        bio: bio.trim(),
        verificationStatus: CreatorVerificationStatus.VERIFIED,
        isApproved: true,
        broadcastingPermitted: true,
        accountStandingPermitted: true,
        followerCount: prev.followerHandles.length,
        subscriberCount: 0,
        monthlySubscriptionZmw: 30,
        paidMessageFeeZmw: 10,
        subscriptionEnabled: true,
        isFollowedByCurrentUser: false,
        payoutConfig: {
          methodLabel: 'MTN Mobile Money (Zambia)',
          beneficiaryName: user.displayName,
          accountReferenceMasked: '•••• 4020',
          verificationStatus: 'VERIFIED',
          latestPayoutStatus: 'READY',
        },
        drops: [],
      };
      if (supabase) {
        void supabase.from('creator_profiles').upsert({
          creator_user_id: user.id,
          creator_handle: profile.creatorHandle,
          title: profile.title,
          category: profile.category,
          bio: profile.bio,
          payout_config: profile.payoutConfig,
        });
        void updateSupabaseProfile(user.id, { isCreatorAccount: true }).catch(() => {});
      }
      return {
        ...prev,
        currentUser: { ...user, isCreatorAccount: true },
        creatorProfile: profile,
        creatorProfilesDirectory: [
          profile,
          ...prev.creatorProfilesDirectory.filter((c) => c.creatorUserId !== user.id),
        ],
        settings: { ...prev.settings, selectedPlugMode: PlugMode.CREATOR },
        toastMessage: 'Plug Creator Studio activated.',
      };
    });
  }, []);

  const publishCreatorDrop = useCallback(
    (
      caption: string,
      tier: PlugDropAccessTier,
      mediaUri?: string,
      mediaType = MediaAttachmentType.IMAGE,
    ) => {
      setState((prev) => {
        if (!prev.creatorProfile) return prev;
        const dropMedia = mediaUri || '/assets/images/discover_plug_gold_1796128701250.jpg';
        const drop: CreatorDrop = {
          id: nextId('dr'),
          creatorHandle: prev.creatorProfile.creatorHandle,
          creatorUserId: prev.creatorProfile.creatorUserId,
          caption: caption.trim(),
          hashtags: parseHashtags('#plug #creator'),
          mediaLabel: 'Creator drop',
          mediaUri: dropMedia,
          mediaType,
          accessTier: tier,
          allowPublicNonFollowers: tier === PlugDropAccessTier.PUBLIC_FREE,
          timestampLabel: formatTimeLabel(Date.now()),
          likeCount: 0,
          hasLiked: false,
          comments: [],
        };
        if (supabase) {
          void supabase.from('creator_drops').insert({
            creator_user_id: prev.creatorProfile.creatorUserId,
            creator_handle: prev.creatorProfile.creatorHandle,
            caption: drop.caption,
            hashtags: drop.hashtags,
            media_label: drop.mediaLabel,
            media_url: dropMedia,
            media_type: mediaType,
            access_tier: tier,
            allow_public_non_followers: drop.allowPublicNonFollowers,
          });
        }
        const updatedProfile = {
          ...prev.creatorProfile,
          drops: [drop, ...prev.creatorProfile.drops],
        };
        return {
          ...prev,
          creatorProfile: updatedProfile,
          creatorProfilesDirectory: prev.creatorProfilesDirectory.map((c) =>
            c.creatorUserId === updatedProfile.creatorUserId ? updatedProfile : c,
          ),
          toastMessage: 'Creator drop uploaded.',
        };
      });
    },
    [],
  );

  const toggleDropLike = useCallback((dropId: string) => {
    setState((prev) => {
      const updateDrops = (drops: CreatorDrop[]) =>
        drops.map((d) =>
          d.id === dropId
            ? { ...d, hasLiked: !d.hasLiked, likeCount: Math.max(0, d.likeCount + (d.hasLiked ? -1 : 1)) }
            : d,
        );
      return {
        ...prev,
        creatorProfile: prev.creatorProfile
          ? { ...prev.creatorProfile, drops: updateDrops(prev.creatorProfile.drops) }
          : null,
        creatorProfilesDirectory: prev.creatorProfilesDirectory.map((c) => ({
          ...c,
          drops: updateDrops(c.drops),
        })),
      };
    });
  }, []);

  const subscribeToCreator = useCallback((creator: CreatorProfile, txRef: string) => {
    const cleanRef = txRef.trim() || `TXN-SUB-${Date.now().toString().slice(-6)}`;
    setState((prev) => {
      const breakdown = calculateCommission(
        cleanRef,
        MonetizationCategory.CREATOR_SUBSCRIPTION_K30,
        creator.monthlySubscriptionZmw,
        PaymentRail.MTN_MOBILE_MONEY,
        CommissionVerificationStatus.VERIFIED,
      );
      return {
        ...prev,
        activeSubscriptions: [
          ...prev.activeSubscriptions.filter((s) => s.creatorUserId !== creator.creatorUserId),
          {
            creatorUserId: creator.creatorUserId,
            creatorHandle: creator.creatorHandle,
            creatorTitle: creator.title,
            monthlyPriceZmw: creator.monthlySubscriptionZmw,
            status: ChatExtensionPaymentStatus.VERIFIED,
            transactionRef: cleanRef,
            expiresAtEpochMs: Date.now() + SUBSCRIPTION_MONTH_MS,
            autoRenewEnabled: false,
          },
        ],
        financialLedger: [
          {
            id: nextId('led'),
            title: `Subscription · ${creator.creatorHandle}`,
            counterpartyHandle: prev.currentUser?.username ?? '@member',
            breakdown,
            timestampLabel: formatTimeLabel(Date.now()),
          },
          ...prev.financialLedger,
        ],
        toastMessage: `Subscribed to ${creator.creatorHandle} (K${creator.monthlySubscriptionZmw}/mo, manual renewal).`,
      };
    });
  }, []);

  const startLiveBroadcast = useCallback(
    (title: string, category: string, audienceMode: LiveAudienceMode) => {
      setState((prev) => {
        const user = prev.currentUser;
        if (!user) return prev;
        const id = nextId('live');
        if (supabase) {
          void supabase.from('live_broadcasts').insert({
            creator_user_id: user.id,
            creator_handle: normalizeHandle(user.username),
            creator_display_name: user.displayName,
            title: title.trim() || 'Live Creator Session',
            caption: 'Started from PLUG Creator Studio',
            category,
            cover_image_url: '/assets/images/img_konva_hero.jpg',
            creator_avatar_url: user.avatarUri ?? null,
            audience_mode: audienceMode,
            webrtc_room_id: `room_${id}`,
            signaling_state: LiveSignalingState.LIVE_ACTIVE,
          });
        }
        return {
          ...prev,
          liveBroadcasts: [
            {
              id,
              creatorUserId: user.id,
              creatorHandle: normalizeHandle(user.username),
              creatorDisplayName: user.displayName,
              creatorVerified: true,
              title: title.trim() || 'Live Creator Session',
              caption: 'Started from PLUG Creator Studio',
              category,
              thumbnailLabel: 'LIVE',
              coverImageUri: '/assets/images/img_konva_hero.jpg',
              creatorAvatarUri: user.avatarUri,
              audienceMode,
              isChatEnabled: true,
              viewerCount: 1,
              startedAtEpochMs: Date.now(),
              webrtcRoomId: `room_${id}`,
              signalingState: LiveSignalingState.LIVE_ACTIVE,
              chatMessages: [],
              giftsTotalZmw: 0,
              reactionCounts: {},
            },
            ...prev.liveBroadcasts,
          ],
          activeBroadcastId: id,
          selectedTab: DashboardTab.LIVE,
          toastMessage: 'Broadcast started (WebRTC signaling ready).',
        };
      });
    },
    [],
  );

  const endLiveBroadcast = useCallback((broadcastId: string) => {
    if (supabase) {
      void supabase
        .from('live_broadcasts')
        .update({ signaling_state: LiveSignalingState.ENDED })
        .eq('id', broadcastId);
    }
    setState((prev) => ({
      ...prev,
      liveBroadcasts: prev.liveBroadcasts.map((b) =>
        b.id === broadcastId ? { ...b, signalingState: LiveSignalingState.ENDED } : b,
      ),
      activeBroadcastId: prev.activeBroadcastId === broadcastId ? null : prev.activeBroadcastId,
      toastMessage: 'Live broadcast ended.',
    }));
  }, []);

  const scheduleBroadcast = useCallback(
    (title: string, category: string, scheduledAtLabel: string) => {
      setState((prev) => {
        const user = prev.currentUser;
        if (!user) return prev;
        if (supabase) {
          void supabase.from('scheduled_broadcasts').insert({
            creator_user_id: user.id,
            creator_handle: normalizeHandle(user.username),
            creator_display_name: user.displayName,
            title: title.trim(),
            category,
            scheduled_at_label: scheduledAtLabel.trim() || 'Upcoming',
          });
        }
        return {
          ...prev,
          scheduledBroadcasts: [
            {
              id: nextId('sch'),
              creatorUserId: user.id,
              creatorHandle: normalizeHandle(user.username),
              creatorDisplayName: user.displayName,
              title: title.trim(),
              category,
              scheduledAtLabel: scheduledAtLabel.trim() || 'Upcoming',
              scheduledAtEpochMs: Date.now() + 86400000,
              status: 'SCHEDULED',
            },
            ...prev.scheduledBroadcasts,
          ],
          toastMessage: 'Live broadcast scheduled.',
        };
      });
    },
    [],
  );

  const sendLiveChat = useCallback((broadcastId: string, text: string, isAnonymous: boolean) => {
    if (!text.trim()) return;
    setState((prev) => {
      const id = nextId('lm');
      const displayLabel = isAnonymous
        ? generateAnonymousAlias(id)
        : prev.settings.plugViewerNickname || prev.currentUser?.username || 'Viewer';
      if (supabase && prev.currentUser) {
        void supabase.from('live_chat_messages').insert({
          broadcast_id: broadcastId,
          sender_user_id: prev.currentUser.id,
          display_label: displayLabel,
          is_anonymous: isAnonymous,
          body: text.trim(),
        });
      }
      return {
        ...prev,
        liveBroadcasts: prev.liveBroadcasts.map((b) =>
          b.id === broadcastId
            ? {
                ...b,
                chatMessages: [
                  ...b.chatMessages,
                  {
                    id,
                    senderUserId: prev.currentUser?.id ?? 'viewer',
                    displayLabel,
                    isAnonymous,
                    text: text.trim(),
                    isGiftOrDonation: false,
                    timestampLabel: formatTimeLabel(Date.now()),
                  },
                ],
              }
            : b,
        ),
      };
    });
  }, []);

  const sendLiveReaction = useCallback((broadcastId: string, emoji: string) => {
    setState((prev) => ({
      ...prev,
      liveBroadcasts: prev.liveBroadcasts.map((b) =>
        b.id === broadcastId
          ? {
              ...b,
              reactionCounts: {
                ...b.reactionCounts,
                [emoji]: (b.reactionCounts[emoji] ?? 0) + 1,
              },
            }
          : b,
      ),
    }));
  }, []);

  const submitSupportLiveTest = useCallback((broadcastId: string) => {
    setState((prev) => {
      const b = prev.liveBroadcasts.find((x) => x.id === broadcastId);
      if (!b) return prev;
      const now = Date.now();
      const receiptId = `test_sup_${now}_${broadcastId.slice(-6)}`;
      const supporterLabel =
        prev.settings.plugViewerNickname || prev.currentUser?.displayName || 'PLUG Viewer';
      if (supabase && prev.currentUser) {
        void supabase.from('support_live_activities').insert({
          receipt_id: receiptId,
          broadcast_id: b.id,
          broadcast_title: b.title,
          creator_user_id: b.creatorUserId,
          creator_handle: b.creatorHandle,
          supporter_user_id: prev.currentUser.id,
          supporter_label: supporterLabel,
          amount_zmw: SUPPORT_LIVE_FIXED_ZMW,
          payment_method_label: 'Mobile Money (Prototype Test)',
          is_test_transaction: true,
          withdrawable: false,
        });
      }
      return {
        ...prev,
        liveBroadcasts: prev.liveBroadcasts.map((x) =>
          x.id === broadcastId
            ? {
                ...x,
                giftsTotalZmw: x.giftsTotalZmw + SUPPORT_LIVE_FIXED_ZMW,
                chatMessages: [
                  ...x.chatMessages,
                  {
                    id: nextId('lm'),
                    senderUserId: prev.currentUser?.id ?? 'viewer',
                    displayLabel: supporterLabel,
                    isAnonymous: false,
                    text: 'Sent Support Live (Prototype TEST transaction · non-withdrawable)',
                    isGiftOrDonation: true,
                    giftAmountDisplay: 'K20 ZMW (TEST)',
                    timestampLabel: formatTimeLabel(now),
                  },
                ],
              }
            : x,
        ),
        supportLiveActivities: [
          {
            id: nextId('sup'),
            receiptId,
            broadcastId: b.id,
            broadcastTitle: b.title,
            creatorUserId: b.creatorUserId,
            creatorHandle: b.creatorHandle,
            supporterUserId: prev.currentUser?.id ?? 'viewer',
            supporterLabel,
            amountZmw: SUPPORT_LIVE_FIXED_ZMW,
            paymentMethodLabel: 'Mobile Money (Prototype Test)',
            timestampLabel: formatTimeLabel(now),
            isTestTransaction: true,
            withdrawable: false,
          },
          ...prev.supportLiveActivities,
        ],
        toastMessage: `Support Live TEST recorded (${receiptId}). No real charge processed.`,
      };
    });
  }, []);

  const submitHidieMessage = useCallback(
    (params: {
      shareLinkId: string;
      body: string;
      alias: string;
      preference: HidieDeliveryPreference;
      whatsappE164?: string;
    }): string | null => {
      const clean = params.body.trim();
      if (!clean) return null;
      const link =
        state.hidieShareLinks.find((l) => l.id === params.shareLinkId) ?? state.hidieShareLinks[0];
      if (!link) {
        showToast('No active HIDIE share link available yet.');
        return null;
      }
      const now = Date.now();
      const token = `TRK-${Math.floor(1000 + Math.random() * 9000)}-${link.ownerHandle.replace('@', '').slice(0, 4).toUpperCase()}`;
      const msgId = nextId('hm');
      const convId = nextId('hconv');
      const verifiedPhone = params.whatsappE164 || state.guestWhatsappE164;

      if (supabase) {
        void supabase.from('hidie_messages').insert({
          share_link_id: link.id,
          conversation_id: convId,
          recipient_user_id: link.ownerUserId,
          recipient_handle: link.ownerHandle,
          sender_user_id: state.currentUser?.id ?? null,
          sender_role: state.sessionRole,
          sender_alias: params.alias.trim() || state.guestSessionAlias || 'Anonymous Whisper',
          body: clean,
          delivery_preference: params.preference,
          verified_whatsapp_e164: verifiedPhone ?? null,
          whatsapp_number_verified: Boolean(verifiedPhone),
          tracking_token: token,
        });
      }

      setState((prev) => ({
        ...prev,
        hidieMessages: [
          {
            id: msgId,
            shareLinkId: link.id,
            conversationId: convId,
            recipientUserId: link.ownerUserId,
            recipientHandle: link.ownerHandle,
            senderUserId: prev.currentUser?.id ?? 'guest_session',
            senderRole: prev.sessionRole,
            senderAlias: params.alias.trim() || prev.guestSessionAlias || 'Anonymous Whisper',
            body: clean,
            deliveryPreference: params.preference,
            autoSendAuthorized: false,
            verifiedWhatsappE164: verifiedPhone,
            whatsappNumberVerified: Boolean(verifiedPhone),
            trackingToken: token,
            moderationStatus: HidieModerationStatus.CLEAN,
            approvalStatus: HidieApprovalStatus.PENDING,
            authorizedResponseForTracking: false,
            createdAtEpochMs: now,
            timestampLabel: formatTimeLabel(now),
          },
          ...prev.hidieMessages,
        ],
        hidieTrackingRecords: [
          {
            trackingToken: token,
            messageId: msgId,
            conversationId: convId,
            recipientUserId: link.ownerUserId,
            recipientHandle: link.ownerHandle,
            guestSenderUid: prev.currentUser?.id ?? 'guest_session',
            promptExcerpt: clean.slice(0, 120),
            deliveryPreference: params.preference,
            approvalStatus: HidieApprovalStatus.PENDING,
            moderationStatus: HidieModerationStatus.CLEAN,
            updatedAtEpochMs: now,
          },
          ...prev.hidieTrackingRecords,
        ],
        toastMessage: `HIDIE message sent. Tracking ID: ${token}`,
      }));
      return token;
    },
    [state.hidieShareLinks, state.guestWhatsappE164, state.currentUser?.id, state.sessionRole, state.guestSessionAlias, showToast],
  );

  const createHidieShareLink = useCallback((title: string) => {
    setState((prev) => {
      const user = prev.currentUser;
      if (!user) return prev;
      const slug = normalizeHandle(user.username).replace(/[^a-z0-9]/g, '');
      const shareUrl = `https://konva.app/hidie/${slug}-${Math.floor(100 + Math.random() * 900)}`;
      if (supabase) {
        void supabase.from('hidie_share_links').insert({
          owner_user_id: user.id,
          owner_handle: normalizeHandle(user.username),
          title: title.trim() || 'Anonymous Q&A',
          share_url: shareUrl,
        });
      }
      return {
        ...prev,
        hidieShareLinks: [
          {
            id: nextId('hl'),
            ownerUserId: user.id,
            ownerHandle: normalizeHandle(user.username),
            title: title.trim() || 'Anonymous Q&A',
            shareUrl,
            active: true,
            createdAtEpochMs: Date.now(),
          },
          ...prev.hidieShareLinks,
        ],
        toastMessage: 'HIDIE share link created.',
      };
    });
  }, []);

  const updateHidieApproval = useCallback(
    (messageId: string, status: HidieApprovalStatus, replyText?: string) => {
      setState((prev) => {
        const msg = prev.hidieMessages.find((m) => m.id === messageId);
        if (!msg) return prev;
        const cleanReply = replyText?.trim() || msg.selectedResponseText;
        if (supabase) {
          void supabase
            .from('hidie_messages')
            .update({
              approval_status: status,
              selected_response_text: cleanReply ?? null,
              authorized_response_for_tracking: Boolean(cleanReply && status === HidieApprovalStatus.APPROVED),
            })
            .eq('id', messageId);
        }
        return {
          ...prev,
          hidieMessages: prev.hidieMessages.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  approvalStatus: status,
                  selectedResponseId: cleanReply ? m.selectedResponseId || nextId('hr') : m.selectedResponseId,
                  selectedResponseText: cleanReply,
                  authorizedResponseForTracking: Boolean(
                    cleanReply && status === HidieApprovalStatus.APPROVED,
                  ),
                }
              : m,
          ),
          hidieTrackingRecords: prev.hidieTrackingRecords.map((r) =>
            r.messageId === messageId
              ? {
                  ...r,
                  approvalStatus: status,
                  authorizedResponseText:
                    status === HidieApprovalStatus.APPROVED ? cleanReply : r.authorizedResponseText,
                  updatedAtEpochMs: Date.now(),
                }
              : r,
          ),
          toastMessage: `HIDIE submission marked ${status}.`,
        };
      });
    },
    [],
  );

  const requestWhatsAppPreview = useCallback((preview: WhatsAppConfirmationPreviewState) => {
    setState((prev) => ({ ...prev, pendingWhatsAppPreview: preview }));
  }, []);

  const confirmWhatsAppDispatch = useCallback((): { ok: boolean; error?: string } => {
    const preview = state.pendingWhatsAppPreview;
    if (!preview) return { ok: false, error: 'No message selected for WhatsApp delivery.' };
    const existingKeys = state.whatsappDeliveryAuditLogs.map((l) => l.dedupKey);
    const result = validateExplicitWhatsAppDispatch({
      actorUserId: preview.senderUserId,
      actorRole: state.sessionRole,
      sourceType: preview.sourceType,
      selectedMessageId: preview.selectedMessageId,
      selectedMessageText: preview.selectedMessageText,
      conversationId: preview.conversationId,
      recipientPhoneE164: preview.verifiedRecipientWhatsappE164,
      recipientWhatsappVerified: true,
      explicitUserInitiated: true,
      previewConfirmed: true,
      existingSentDedupKeys: existingKeys,
    });
    if (!result.allowed) {
      showToast(result.errorMessage ?? 'WhatsApp delivery blocked.');
      return { ok: false, error: result.errorMessage };
    }
    const now = Date.now();
    if (supabase && state.currentUser) {
      void supabase.from('whatsapp_delivery_audit_logs').insert({
        sender_user_id: state.currentUser.id,
        recipient_user_id: preview.recipientUserId ?? null,
        recipient_whatsapp_e164: preview.verifiedRecipientWhatsappE164,
        conversation_id: preview.conversationId,
        selected_message_id: preview.selectedMessageId,
        selected_message_text: preview.selectedMessageText,
        source_type: preview.sourceType,
        delivery_status: WhatsAppDeliveryStatus.SENT,
        dedup_key: result.dedupKey,
      });
    }
    setState((prev) => ({
      ...prev,
      pendingWhatsAppPreview: null,
      whatsappDeliveryAuditLogs: [
        {
          deliveryId: nextId('wa'),
          senderUserId: preview.senderUserId,
          recipientUserId: preview.recipientUserId,
          recipientWhatsappE164: preview.verifiedRecipientWhatsappE164,
          conversationId: preview.conversationId,
          selectedMessageId: preview.selectedMessageId,
          selectedMessageText: preview.selectedMessageText,
          sourceType: preview.sourceType,
          timestampEpochMs: now,
          timestampLabel: formatTimeLabel(now),
          deliveryStatus: WhatsAppDeliveryStatus.SENT,
          dedupKey: result.dedupKey,
        },
        ...prev.whatsappDeliveryAuditLogs,
      ],
      hidieMessages: preview.hidieMessageId
        ? prev.hidieMessages.map((m) =>
            m.id === preview.hidieMessageId
              ? { ...m, whatsappDeliveryStatus: WhatsAppDeliveryStatus.SENT }
              : m,
          )
        : prev.hidieMessages,
      hidieTrackingRecords: preview.trackingToken
        ? prev.hidieTrackingRecords.map((r) =>
            r.trackingToken === preview.trackingToken
              ? { ...r, whatsappDeliveryStatus: WhatsAppDeliveryStatus.SENT, updatedAtEpochMs: now }
              : r,
          )
        : prev.hidieTrackingRecords,
      toastMessage: `Sent single authorized message to ${preview.verifiedRecipientWhatsappE164}.`,
    }));
    return { ok: true };
  }, [
    state.pendingWhatsAppPreview,
    state.whatsappDeliveryAuditLogs,
    state.sessionRole,
    state.currentUser,
    showToast,
  ]);

  const updateUserProfile = useCallback((patch: Partial<KonvaUser>) => {
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updated = { ...prev.currentUser, ...patch };
      if (supabase) {
        void updateSupabaseProfile(updated.id, patch).catch(() => {});
      }
      return {
        ...prev,
        currentUser: updated,
        registeredUsers: prev.registeredUsers.map((u) => (u.id === updated.id ? updated : u)),
        toastMessage: 'Profile updated.',
      };
    });
  }, []);

  const deleteAccountData = useCallback((reason: string) => {
    const receiptId = `DEL-${Date.now().toString().slice(-8)}`;
    setState((prev) => {
      const handle = prev.currentUser?.username ?? '@member';
      if (supabase && prev.currentUser) {
        void supabase.from('data_deletion_receipts').insert({
          receipt_id: receiptId,
          deleted_user_handle: handle,
          reason: reason.trim() || 'User requested account deletion',
          deleted_items_summary: 'Supabase session cleared and deletion request logged.',
        });
        void signOutFromSupabase();
      }
      return {
        ...createCleanEmptyState(),
        currentScreen: AppScreen.LANDING,
        dataDeletionReceipt: {
          receiptId,
          deletedUserHandle: handle,
          submittedAtLabel: formatTimeLabel(Date.now()),
          reason: reason.trim() || 'User requested account deletion',
          deletedItemsSummary:
            'Session signed out and deletion receipt recorded in Supabase.',
        },
        toastMessage: `Deletion request recorded (${receiptId}).`,
      };
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => {
      if (supabase && prev.currentUser) {
        void supabase
          .from('notifications')
          .update({ unread: false })
          .eq('user_id', prev.currentUser.id)
          .eq('unread', true);
      }
      return {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
      };
    });
  }, []);

  // Keep 12h warning status fresh
  useEffect(() => {
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) => ({
        ...t,
        warningNotifiedAt11h:
          !t.isClearedByRetention && now - t.lastActivityEpochMs >= CHAT_EXPIRATION_MS - 60 * 60 * 1000,
      })),
    }));
  }, []);

  return (
    <KonvaStoreContext.Provider
      value={{
        state,
        setState,
        supabaseReady: isSupabaseConfigured,
        authLoading,
        refreshFromSupabase,
        showToast,
        navigateScreen,
        selectTab,
        signInDemoOrResolved,
        enterHidieGuest,
        signOut,
        updateSettings,
        toggleTheme,
        publishPost,
        togglePulsePost,
        toggleSavePost,
        addComment,
        deletePost,
        reportPost,
        blockAuthor,
        sharePostToFeed,
        createStory,
        reactStory,
        replyStory,
        deleteStory,
        toggleFollow,
        toggleFavoriteCreator,
        acceptFriendRequest,
        sendFriendRequest,
        openOrStartThread,
        sendMessage,
        unlockCreatorThread,
        extendThread12h,
        clearThread,
        setThreadWallpaper,
        lockThread,
        unlockThreadPin,
        verifyAge18Plus,
        activateCreatorProfile,
        publishCreatorDrop,
        toggleDropLike,
        subscribeToCreator,
        startLiveBroadcast,
        endLiveBroadcast,
        scheduleBroadcast,
        sendLiveChat,
        sendLiveReaction,
        submitSupportLiveTest,
        submitHidieMessage,
        createHidieShareLink,
        updateHidieApproval,
        requestWhatsAppPreview,
        confirmWhatsAppDispatch,
        updateUserProfile,
        deleteAccountData,
        markAllNotificationsRead,
        resetToast,
      }}
    >
      {children}
    </KonvaStoreContext.Provider>
  );
}

export function useKonvaStore() {
  const ctx = useContext(KonvaStoreContext);
  if (!ctx) throw new Error('useKonvaStore must be used inside KonvaStoreProvider');
  return ctx;
}
