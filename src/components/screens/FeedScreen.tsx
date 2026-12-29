import React, { useState } from 'react';
import {
  Bookmark,
  Flag,
  Heart,
  ImagePlus,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Radio,
  Repeat2,
  Send,
  Trash2,
  UserMinus,
  X,
} from 'lucide-react';
import {
  CommunityPost,
  DashboardTab,
  HidieSessionRole,
  KonvaStory,
  StoryPrivacy,
} from '../../types/konva';
import { normalizeHandle } from '../../lib/domain';
import { useKonvaStore } from '../../state/KonvaStore';
import {
  KonvaAvatar,
  KonvaMediaFrame,
  KonvaModal,
  KonvaPrimaryButton,
  KonvaSecondaryButton,
  KonvaSegmentedTabs,
  KonvaTextField,
} from '../ui/KonvaPrimitives';
import {
  KonvaEmptyArt,
  KonvaHoverLiftCard,
  KonvaStaggerItem,
  KonvaToggle,
} from '../ui/KonvaMotion';

type FeedFilter = 'ALL' | 'FOLLOWING' | 'CREATORS' | 'ANONYMOUS';

export function FeedScreen() {
  const {
    state,
    setState,
    selectTab,
    togglePulsePost,
    toggleSavePost,
    addComment,
    deletePost,
    reportPost,
    blockAuthor,
    sharePostToFeed,
    toggleFollow,
    createStory,
    reactStory,
    replyStory,
    deleteStory,
    openOrStartThread,
  } = useKonvaStore();

  const [filter, setFilter] = useState<FeedFilter>('ALL');
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [draftComment, setDraftComment] = useState('');
  const [commentAnon, setCommentAnon] = useState(false);
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [shareTarget, setShareTarget] = useState<CommunityPost | null>(null);
  const [shareNote, setShareNote] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [showStoryCreate, setShowStoryCreate] = useState(false);
  const [storyCaption, setStoryCaption] = useState('');
  const [storySticker, setStorySticker] = useState('');
  const [storyPrivacy, setStoryPrivacy] = useState<StoryPrivacy>(StoryPrivacy.PUBLIC);
  const [storyImage, setStoryImage] = useState('/assets/images/img_konva_hero.jpg');
  const [viewingStory, setViewingStory] = useState<KonvaStory | null>(null);
  const [storyReply, setStoryReply] = useState('');

  const isGuest = state.sessionRole === HidieSessionRole.HIDIE_WHATSAPP_GUEST;
  const user = state.currentUser;

  const visiblePosts = state.posts.filter((p) => {
    if (state.blockedUserIds.includes(p.authorUserId)) return false;
    if (isGuest) return p.audience === 'PUBLIC' && p.postKind !== 'PLUG_DROP';
    if (filter === 'FOLLOWING')
      return (
        p.authorUserId === user?.id ||
        state.followingHandles.includes(normalizeHandle(p.authorHandle))
      );
    if (filter === 'CREATORS') return p.isCreatorAuthor && !p.isAnonymous;
    if (filter === 'ANONYMOUS') return p.isAnonymous;
    return true;
  });

  const activeCommentPost = state.posts.find((p) => p.id === commentPostId) ?? null;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-5 pb-28 lg:pb-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
      <div className="flex flex-col gap-4 min-w-0">
        {!isGuest && (
          <div className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-4 flex items-center gap-3">
            <KonvaAvatar
              name={user?.displayName || 'KONVA'}
              src={user?.avatarUri}
              size={42}
              isOnline
            />
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, showCreateSheet: true }))}
              className="konva-btn-press flex-1 min-h-[44px] px-4 rounded-xl bg-[var(--konva-elevated)] text-left text-sm text-[var(--konva-ink-muted)] hover:bg-[var(--konva-soft)] hover:text-[var(--konva-ink)] cursor-pointer truncate"
            >
              What are you confessing or sharing?
            </button>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, showCreateSheet: true }))}
              aria-label="Attach media"
              className="konva-btn-press min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] text-[var(--konva-gold-bright)] hover:bg-[var(--konva-soft)] hover:shadow-[var(--konva-shadow-gold)] cursor-pointer shrink-0"
            >
              <ImagePlus className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Stories Tray */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {!isGuest && (
            <button
              type="button"
              onClick={() => setShowStoryCreate(true)}
              className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] cursor-pointer group"
            >
              <div className="relative w-14 h-14 rounded-full bg-[var(--konva-elevated)] border border-dashed border-[var(--konva-gold)] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Plus className="w-5 h-5 text-[var(--konva-gold-bright)]" />
              </div>
              <span className="text-[11px] text-[var(--konva-ink-secondary)] truncate w-full text-center">
                Your Story
              </span>
            </button>
          )}
          {state.stories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setViewingStory(story)}
              className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] cursor-pointer group"
            >
              <div className="group-hover:scale-105 transition-transform">
                <KonvaAvatar
                  name={story.authorDisplayName}
                  src={story.authorAvatarUri}
                  size={56}
                  goldRing
                />
              </div>
              <span className="text-[11px] text-[var(--konva-ink-secondary)] truncate w-full text-center">
                {story.authorHandle.replace(/^@/, '')}
              </span>
            </button>
          ))}
        </div>

        {/* Feed Filter Tabs */}
        <KonvaSegmentedTabs<FeedFilter>
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'ALL', label: 'For You' },
            { value: 'FOLLOWING', label: 'Following' },
            { value: 'CREATORS', label: 'Creators' },
            { value: 'ANONYMOUS', label: 'Anonymous' },
          ]}
        />

        {/* Posts */}
        {visiblePosts.length === 0 ? (
          <KonvaEmptyArt
            variant="feed"
            title="The feed is quiet"
            description="Publish a public or anonymous post to start the conversation across your circle."
            action={
              !isGuest ? (
                <KonvaPrimaryButton
                  onClick={() => setState((s) => ({ ...s, showCreateSheet: true }))}
                >
                  <Plus className="w-4 h-4" /> Create Post
                </KonvaPrimaryButton>
              ) : undefined
            }
          />
        ) : (
          visiblePosts.map((post, idx) => {
            const isOwn = user?.id === post.authorUserId;
            const isFollowing = state.followingHandles.includes(normalizeHandle(post.authorHandle));
            return (
              <KonvaStaggerItem key={post.id} index={idx}>
                <KonvaHoverLiftCard as="article" className="p-5 flex flex-col gap-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <KonvaAvatar
                      name={post.isAnonymous ? post.anonymousAlias : post.authorDisplayName}
                      src={post.isAnonymous ? undefined : post.authorAvatarUri}
                      size={42}
                      goldRing={post.isCreatorAuthor && !post.isAnonymous}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[var(--konva-ink)] truncate">
                        <button
                          type="button"
                          onClick={() =>
                            !post.isAnonymous &&
                            !isGuest &&
                            setState((s) => ({ ...s, inspectedUserHandle: post.authorHandle }))
                          }
                          className="hover:underline truncate cursor-pointer"
                        >
                          {post.isAnonymous ? post.anonymousAlias : post.authorDisplayName}
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[var(--konva-ink-muted)] truncate">
                        <span>{post.isAnonymous ? 'Anonymous' : post.authorHandle}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.timestampLabel}</span>
                        {post.locationLabel && !post.isAnonymous && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{post.locationLabel}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 relative">
                    {!isOwn && !post.isAnonymous && !isGuest && (
                      <button
                        type="button"
                        onClick={() => toggleFollow(post.authorHandle)}
                        className={`konva-btn-press px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                          isFollowing
                            ? 'bg-[var(--konva-soft)] text-[var(--konva-ink-secondary)]'
                            : 'bg-[var(--konva-elevated)] text-[var(--konva-cyan)] hover:shadow-[var(--konva-shadow-cyan)]'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenMenuId(openMenuId === post.id ? null : post.id)}
                      aria-label="Post options"
                      className="konva-btn-press min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[var(--konva-ink-muted)] hover:bg-[var(--konva-soft)] cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {openMenuId === post.id && (
                      <div className="animate-konva-modal absolute right-0 top-10 z-20 w-44 rounded-xl konva-glass konva-shadow-modal p-1.5 flex flex-col">
                        {isOwn ? (
                          <button
                            type="button"
                            onClick={() => {
                              deletePost(post.id);
                              setOpenMenuId(null);
                            }}
                            className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--konva-error)] hover:bg-[var(--konva-soft)] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete post
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setReportTargetId(post.id);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] rounded-lg cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" />
                              Report post
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                blockAuthor(post.authorUserId);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--konva-error)] hover:bg-[var(--konva-soft)] rounded-lg cursor-pointer"
                            >
                              <UserMinus className="w-3.5 h-3.5" />
                              Block author
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {post.caption && (
                  <p className="font-display font-semibold text-base text-[var(--konva-ink)]">
                    {post.caption}
                  </p>
                )}
                <p className="text-sm text-[var(--konva-ink-secondary)] leading-relaxed whitespace-pre-wrap">
                  {post.content}
                </p>

                {post.sharedFromExcerpt && (
                  <div className="rounded-xl bg-[var(--konva-elevated)] p-3.5 text-xs shadow-[inset_2px_0_0_var(--konva-gold-bright)]">
                    <p className="font-semibold text-[var(--konva-cyan)] mb-1.5">
                      Shared from {post.sharedFromHandle}
                    </p>
                    <blockquote className="konva-quote text-[var(--konva-ink-secondary)] leading-relaxed">
                      {post.sharedFromExcerpt}
                    </blockquote>
                  </div>
                )}

                {post.hashtags.length > 0 && (
                  <p className="text-xs text-[var(--konva-cyan)] flex flex-wrap gap-x-2 gap-y-1">
                    {post.hashtags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </p>
                )}

                {post.mediaUris.length > 0 && (
                  <KonvaMediaFrame
                    src={post.mediaUris[0]}
                    alt={post.mediaLabel || post.caption || 'Post media'}
                    aspectClass="aspect-[16/10]"
                  />
                )}

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-1 sm:gap-2 flex-nowrap">
                    <button
                      type="button"
                      onClick={() => togglePulsePost(post.id)}
                      className={`konva-btn-press inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                        post.hasPulsed
                          ? 'text-[#F000D8] bg-[#F000D8]/12 shadow-[0_4px_14px_-6px_rgba(240,0,216,0.5)]'
                          : 'text-[var(--konva-ink-secondary)] hover:bg-[var(--konva-soft)]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${post.hasPulsed ? 'fill-current' : ''}`} />
                      <span className="tabular-nums">{post.pulseCount}</span>
                    </button>

                    {!isGuest && (
                      <>
                        <button
                          type="button"
                          onClick={() => setCommentPostId(post.id)}
                          className="konva-btn-press inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg text-xs font-medium text-[var(--konva-ink-secondary)] hover:bg-[var(--konva-soft)] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span className="tabular-nums">{post.comments.length}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShareTarget(post)}
                          aria-label="Share post"
                          className="konva-btn-press inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg text-xs font-medium text-[var(--konva-ink-secondary)] hover:bg-[var(--konva-soft)] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Repeat2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {!isGuest && (
                    <button
                      type="button"
                      onClick={() => toggleSavePost(post.id)}
                      aria-label={post.isSavedByCurrentUser ? 'Remove bookmark' : 'Save post'}
                      className={`konva-btn-press min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center cursor-pointer ${
                        post.isSavedByCurrentUser
                          ? 'text-[var(--konva-gold-bright)]'
                          : 'text-[var(--konva-ink-secondary)] hover:bg-[var(--konva-soft)]'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${post.isSavedByCurrentUser ? 'fill-current' : ''}`}
                      />
                    </button>
                  )}
                </div>
                </KonvaHoverLiftCard>
              </KonvaStaggerItem>
            );
          })
        )}
      </div>

      {/* Supporting Desktop Column */}
      <aside className="hidden lg:flex flex-col gap-5 sticky top-20 self-start">
        <div className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-[var(--konva-ink)]">
              Live Now on Plug
            </h3>
            <button
              type="button"
              onClick={() => selectTab(DashboardTab.LIVE)}
              className="konva-btn-press text-xs font-medium text-[var(--konva-cyan)] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          {state.liveBroadcasts
            .filter((b) => b.signalingState === 'LIVE_ACTIVE')
            .slice(0, 2)
            .map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    activeBroadcastId: b.id,
                    selectedTab: DashboardTab.LIVE,
                  }))
                }
                className="konva-hover-lift konva-btn-press flex items-center gap-3 p-2.5 rounded-xl bg-[var(--konva-elevated)] text-left cursor-pointer"
              >
                <KonvaAvatar name={b.creatorDisplayName} src={b.creatorAvatarUri} size={40} goldRing />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[var(--konva-ink)] truncate">
                    {b.title}
                  </p>
                  <p className="text-[11px] text-[var(--konva-ink-muted)] truncate flex items-center gap-1 mt-0.5">
                    <Radio className="w-3 h-3 text-[#FF3B6B]" />
                    <span className="tabular-nums">{b.viewerCount} watching</span>
                  </p>
                </div>
              </button>
            ))}
        </div>

        <div className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-5 flex flex-col gap-3">
          <h3 className="font-display font-bold text-sm text-[var(--konva-ink)]">
            Suggested Creators
          </h3>
          {state.creatorProfilesDirectory.slice(0, 3).map((creator) => {
            const isFollowing = state.followingHandles.includes(
              normalizeHandle(creator.creatorHandle),
            );
            return (
              <div key={creator.creatorUserId} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--konva-ink)] truncate">
                    {creator.title}
                  </p>
                  <p className="text-[11px] text-[var(--konva-ink-muted)] truncate">
                    {creator.creatorHandle} · {creator.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFollow(creator.creatorHandle)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer shrink-0 ${
                    isFollowing
                      ? 'bg-[var(--konva-soft)] text-[var(--konva-ink-secondary)]'
                      : 'bg-[var(--konva-elevated)] text-[var(--konva-gold-bright)] border border-[var(--konva-gold)]/40'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
          {!isGuest && (
            <button
              type="button"
              onClick={() => openOrStartThread('@zuri.live')}
              className="mt-1 text-xs text-[var(--konva-cyan)] font-medium hover:underline text-left cursor-pointer"
            >
              Message a creator (K10 unlock)
            </button>
          )}
        </div>
      </aside>

      {/* Comments Modal */}
      <KonvaModal
        open={Boolean(activeCommentPost)}
        title="Comments"
        subtitle={activeCommentPost?.authorHandle}
        onClose={() => setCommentPostId(null)}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 max-h-64 overflow-y-auto">
            {activeCommentPost?.comments.length === 0 ? (
              <p className="text-xs text-[var(--konva-ink-muted)] py-4 text-center">
                No comments yet. Start the discussion below.
              </p>
            ) : (
              activeCommentPost?.comments.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)]"
                >
                  <p className="text-xs font-semibold text-[var(--konva-ink)]">
                    {c.isAnonymous ? c.anonymousAlias : c.authorName}{' '}
                    <span className="font-normal text-[var(--konva-ink-muted)]">
                      · {c.timestampLabel}
                    </span>
                  </p>
                  <p className="text-sm text-[var(--konva-ink-secondary)] mt-1">{c.body}</p>
                </div>
              ))
            )}
          </div>
          <KonvaToggle
            checked={commentAnon}
            onChange={setCommentAnon}
            label="Reply anonymously"
          />
          <div className="flex items-center gap-2">
            <KonvaTextField
              value={draftComment}
              onChange={setDraftComment}
              placeholder="Write a reply…"
              className="flex-1"
            />
            <KonvaPrimaryButton
              onClick={() => {
                if (activeCommentPost && draftComment.trim()) {
                  addComment(activeCommentPost.id, draftComment, commentAnon);
                  setDraftComment('');
                }
              }}
            >
              <Send className="w-4 h-4" />
            </KonvaPrimaryButton>
          </div>
        </div>
      </KonvaModal>

      {/* Report Modal */}
      <KonvaModal
        open={Boolean(reportTargetId)}
        title="Report Post"
        onClose={() => setReportTargetId(null)}
      >
        <div className="flex flex-col gap-4">
          <KonvaTextField
            label="Reason for moderation review"
            value={reportReason}
            onChange={setReportReason}
            multiline
            placeholder="Describe the safety or policy concern…"
          />
          <div className="flex justify-end gap-2">
            <KonvaSecondaryButton onClick={() => setReportTargetId(null)}>
              Cancel
            </KonvaSecondaryButton>
            <KonvaPrimaryButton
              onClick={() => {
                if (reportTargetId) {
                  reportPost(reportTargetId, reportReason);
                  setReportTargetId(null);
                  setReportReason('');
                }
              }}
            >
              Submit Report
            </KonvaPrimaryButton>
          </div>
        </div>
      </KonvaModal>

      {/* Share Modal */}
      <KonvaModal
        open={Boolean(shareTarget)}
        title="Share to Feed"
        onClose={() => setShareTarget(null)}
      >
        <div className="flex flex-col gap-4">
          <KonvaTextField
            label="Add commentary (optional)"
            value={shareNote}
            onChange={setShareNote}
            multiline
            placeholder="Say something about this post…"
          />
          <div className="flex justify-end gap-2">
            <KonvaSecondaryButton onClick={() => setShareTarget(null)}>
              Cancel
            </KonvaSecondaryButton>
            <KonvaPrimaryButton
              onClick={() => {
                if (shareTarget) {
                  sharePostToFeed(shareTarget.id, shareNote);
                  setShareTarget(null);
                  setShareNote('');
                }
              }}
            >
              Share Now
            </KonvaPrimaryButton>
          </div>
        </div>
      </KonvaModal>

      {/* Create Story Modal */}
      <KonvaModal
        open={showStoryCreate}
        title="Create 24h Story"
        onClose={() => setShowStoryCreate(false)}
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              '/assets/images/img_konva_hero.jpg',
              '/assets/images/discover_social_gold_1796128699844.jpg',
              '/assets/images/discover_plug_gold_1796128701250.jpg',
            ].map((img) => (
              <button
                key={img}
                type="button"
                onClick={() => setStoryImage(img)}
                className={`rounded-xl overflow-hidden border-2 aspect-[4/5] cursor-pointer ${
                  storyImage === img ? 'border-[#E5C675]' : 'border-transparent opacity-75'
                }`}
              >
                <img src={img} alt="Story backdrop" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <KonvaTextField
            label="Story caption"
            value={storyCaption}
            onChange={setStoryCaption}
            placeholder="Share a quick moment…"
          />
          <KonvaTextField
            label="Overlay sticker text (optional)"
            value={storySticker}
            onChange={setStorySticker}
            placeholder="e.g. Lusaka Night"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--konva-ink-secondary)]">Privacy</label>
            <select
              value={storyPrivacy}
              onChange={(e) => setStoryPrivacy(e.target.value as StoryPrivacy)}
              className="min-h-[44px] rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] px-3 text-sm text-[var(--konva-ink)]"
            >
              <option value={StoryPrivacy.PUBLIC}>Public</option>
              <option value={StoryPrivacy.FOLLOWERS}>Followers only</option>
              <option value={StoryPrivacy.FAVORITES}>Favorite creators &amp; close circle</option>
              <option value={StoryPrivacy.PRIVATE}>Only me</option>
            </select>
          </div>
          <KonvaPrimaryButton
            onClick={() => {
              createStory({
                caption: storyCaption || 'Live on KONVA',
                stickerText: storySticker,
                mediaUri: storyImage,
                privacy: storyPrivacy,
              });
              setStoryCaption('');
              setStorySticker('');
              setShowStoryCreate(false);
            }}
          >
            Publish Story
          </KonvaPrimaryButton>
        </div>
      </KonvaModal>

      {/* Story Viewer */}
      {viewingStory && (
        <div
          className="fixed inset-0 z-50 bg-[#050612]/88 backdrop-blur-md flex items-center justify-center p-4 animate-konva-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingStory(null);
          }}
        >
          <div className="relative w-full max-w-sm aspect-[9/16] max-h-[88vh] rounded-3xl overflow-hidden bg-[#050612] konva-shadow-modal flex flex-col animate-konva-modal">
            <img
              src={viewingStory.mediaUri || '/assets/images/img_konva_hero.jpg'}
              alt={viewingStory.caption}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85" />
            <div className="relative z-10 flex items-center justify-between p-4">
              <div className="flex items-center gap-2.5">
                <KonvaAvatar
                  name={viewingStory.authorDisplayName}
                  src={viewingStory.authorAvatarUri}
                  size={36}
                  goldRing
                />
                <div>
                  <p className="text-xs font-semibold text-white">
                    {viewingStory.authorDisplayName}
                  </p>
                  <p className="text-[11px] text-white/75">{viewingStory.authorHandle}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {viewingStory.authorUserId === user?.id && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteStory(viewingStory.id);
                      setViewingStory(null);
                    }}
                    aria-label="Delete story"
                    className="p-2 rounded-full bg-black/40 text-[#FF3B6B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewingStory(null)}
                  aria-label="Close story"
                  className="p-2 rounded-full bg-black/40 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative z-10 mt-auto p-4 flex flex-col gap-3">
              {viewingStory.stickerText && (
                <p className="self-center px-3 py-1 rounded-lg bg-[#E5C675] text-[#050612] font-display font-bold text-sm">
                  {viewingStory.stickerText}
                </p>
              )}
              <p className="text-sm text-white text-center">{viewingStory.caption}</p>
              <div className="flex justify-center gap-3">
                {['🔥', '❤️', '👏', '✨'].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => reactStory(viewingStory.id, emoji)}
                    className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-lg cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              {!isGuest && (
                <div className="flex items-center gap-2">
                  <input
                    value={storyReply}
                    onChange={(e) => setStoryReply(e.target.value)}
                    placeholder="Reply to story…"
                    className="flex-1 min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/20 text-xs text-white placeholder:text-white/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      replyStory(viewingStory.id, storyReply);
                      setStoryReply('');
                    }}
                    className="min-w-[42px] min-h-[42px] rounded-xl bg-[#F000D8] text-white flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
