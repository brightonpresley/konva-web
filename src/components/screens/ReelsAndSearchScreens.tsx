import React, { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircle,
  Play,
  Search,
  Star,
  UserPlus,
  Verified,
} from 'lucide-react';
import {
  MediaAttachmentType,
  NewPostComposerMode,
  PostKind,
} from '../../types/konva';
import { normalizeHandle } from '../../lib/domain';
import { useKonvaStore } from '../../state/KonvaStore';
import {
  KonvaAvatar,
  KonvaMediaFrame,
  KonvaPrimaryButton,
  KonvaSegmentedTabs,
  KonvaTextField,
} from '../ui/KonvaPrimitives';
import {
  KonvaEmptyArt,
  KonvaHoverLiftCard,
  KonvaStaggerItem,
  KonvaTiltCard,
} from '../ui/KonvaMotion';

export function ReelsScreen() {
  const { state, setState, togglePulsePost, toggleSavePost, toggleFollow } = useKonvaStore();
  const reels = state.posts.filter(
    (p) => p.postKind === PostKind.REEL || p.mediaType === MediaAttachmentType.VIDEO,
  );
  const [index, setIndex] = useState(0);

  if (reels.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 pb-28">
        <KonvaEmptyArt
          variant="reels"
          title="No Reels Yet"
          description="Vertical video reels published on KONVA appear here with full-screen playback."
          action={
            <KonvaPrimaryButton
              onClick={() =>
                setState((s) => ({ ...s, activeComposerMode: NewPostComposerMode.REEL }))
              }
            >
              <Play className="w-4 h-4" /> Create Reel
            </KonvaPrimaryButton>
          }
        />
      </div>
    );
  }

  const active = reels[index % reels.length];
  const isFollowing = state.followingHandles.includes(normalizeHandle(active.authorHandle));

  return (
    <div className="w-full flex items-center justify-center px-4 py-4 pb-28 lg:pb-8 min-h-[calc(100vh-80px)]">
      <div className="relative w-full max-w-[400px] aspect-[9/16] max-h-[82vh] rounded-3xl overflow-hidden bg-[#050612] border border-[var(--konva-border)] shadow-2xl">
        <img
          src={active.mediaUris[0] || '/assets/images/discover_plug_gold_1796128701250.jpg'}
          alt={active.caption || active.content}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/45" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <span className="font-display font-bold text-sm text-white">Reels</span>
          <span className="text-xs text-white/80 tabular-nums">
            {(index % reels.length) + 1} / {reels.length}
          </span>
        </div>

        <div className="absolute right-3 bottom-24 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + reels.length) % reels.length)}
            aria-label="Previous reel"
            className="w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => togglePulsePost(active.id)}
            className="flex flex-col items-center gap-0.5 text-white cursor-pointer"
          >
            <div
              className={`w-11 h-11 rounded-full bg-black/50 flex items-center justify-center ${
                active.hasPulsed ? 'text-[#F000D8]' : 'text-white'
              }`}
            >
              <Heart className={`w-5 h-5 ${active.hasPulsed ? 'fill-current' : ''}`} />
            </div>
            <span className="text-[11px] tabular-nums">{active.pulseCount}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSavePost(active.id)}
            aria-label="Save reel"
            className={`w-11 h-11 rounded-full bg-black/50 flex items-center justify-center cursor-pointer ${
              active.isSavedByCurrentUser ? 'text-[#E5C675]' : 'text-white'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${active.isSavedByCurrentUser ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % reels.length)}
            aria-label="Next reel"
            className="w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute bottom-5 left-4 right-16 text-white">
          <div className="flex items-center gap-2.5 mb-2">
            <KonvaAvatar
              name={active.authorDisplayName}
              src={active.authorAvatarUri}
              size={38}
              goldRing
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{active.authorHandle}</p>
              {active.musicTrackLabel && (
                <p className="text-[11px] text-white/75 truncate">{active.musicTrackLabel}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => toggleFollow(active.authorHandle)}
              className="px-3 py-1 rounded-lg bg-white/15 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer shrink-0"
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          </div>
          <p className="text-sm font-semibold">{active.caption}</p>
          <p className="text-xs text-white/85 line-clamp-2 mt-0.5">{active.content}</p>
        </div>
      </div>
    </div>
  );
}

type DiscoveryScope = 'ALL' | 'CREATORS' | 'PEOPLE' | 'HASHTAGS';

export function SearchDiscoveryScreen() {
  const {
    state,
    toggleFollow,
    toggleFavoriteCreator,
    sendFriendRequest,
    acceptFriendRequest,
    setState,
  } = useKonvaStore();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<DiscoveryScope>('ALL');
  const q = query.trim().toLowerCase();

  const mediaPosts = state.posts.filter((p) => {
    const hasMedia = p.mediaUris.length > 0 && (p.mediaType === MediaAttachmentType.IMAGE || p.mediaType === MediaAttachmentType.VIDEO);
    if (!hasMedia) return false;
    if (!q) return true;
    return (
      p.caption.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q) ||
      p.authorHandle.toLowerCase().includes(q) ||
      p.hashtags.some((h) => h.toLowerCase().includes(q))
    );
  });

  const matchingCreators = state.creatorProfilesDirectory.filter(
    (c) =>
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.creatorHandle.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q),
  );

  const matchingPeople = state.registeredUsers.filter(
    (u) =>
      u.id !== state.currentUser?.id &&
      (!q ||
        u.displayName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.bio.toLowerCase().includes(q)),
  );

  const trendingTags = Array.from(
    new Set(state.posts.flatMap((p) => p.hashtags)),
  ).slice(0, 8);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-5 pb-28 lg:pb-10 flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <h1 className="font-display font-bold text-2xl text-[var(--konva-ink)]">
          Discover KONVA
        </h1>
        <KonvaTextField
          value={query}
          onChange={setQuery}
          placeholder="Search people, creators, posts, #hashtags…"
          rightSlot={<Search className="w-4 h-4 text-[var(--konva-ink-muted)]" />}
        />
        <KonvaSegmentedTabs<DiscoveryScope>
          value={scope}
          onChange={setScope}
          items={[
            { value: 'ALL', label: 'Explore' },
            { value: 'CREATORS', label: 'Creators' },
            { value: 'PEOPLE', label: 'People' },
            { value: 'HASHTAGS', label: 'Hashtags' },
          ]}
        />
      </div>

      {trendingTags.length > 0 && (scope === 'ALL' || scope === 'HASHTAGS') && (
        <div className="flex flex-wrap gap-2">
          {trendingTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(query === tag ? '' : tag)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                query === tag
                  ? 'bg-[#00CFFF] text-[#050612] font-semibold'
                  : 'bg-[var(--konva-surface)] border border-[var(--konva-border)] text-[var(--konva-cyan)] hover:bg-[var(--konva-soft)]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {(scope === 'ALL' || scope === 'HASHTAGS') && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {mediaPosts.map((post, idx) => (
            <KonvaStaggerItem key={post.id} index={idx}>
              <KonvaTiltCard
                onClick={() => setState((s) => ({ ...s, inspectedUserHandle: post.authorHandle }))}
                className="group rounded-xl overflow-hidden cursor-pointer konva-shadow-card"
              >
                <KonvaMediaFrame
                  src={post.mediaUris[0]}
                  alt={post.caption || post.content}
                  aspectClass="aspect-square"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050612]/85 via-transparent to-transparent flex flex-col justify-end p-3">
                    <p className="text-xs font-semibold text-white truncate">
                      {post.caption || post.authorHandle}
                    </p>
                    <p className="text-[11px] text-white/85 flex items-center gap-2 mt-0.5 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3 h-3" /> {post.pulseCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle className="w-3 h-3" /> {post.comments.length}
                      </span>
                    </p>
                  </div>
                </KonvaMediaFrame>
              </KonvaTiltCard>
            </KonvaStaggerItem>
          ))}
        </div>
      )}

      {(scope === 'ALL' || scope === 'CREATORS') && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display font-bold text-lg text-[var(--konva-ink)]">
            Verified Creators
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matchingCreators.map((c, idx) => {
              const isFav = state.favoriteCreators.some((f) => f.creatorUserId === c.creatorUserId);
              const isFollowing = state.followingHandles.includes(normalizeHandle(c.creatorHandle));
              return (
                <KonvaStaggerItem key={c.creatorUserId} index={idx}>
                  <KonvaHoverLiftCard className="p-4 flex items-center gap-3.5">
                    <KonvaAvatar name={c.title} size={48} goldRing />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--konva-ink)] flex items-center gap-1.5 truncate">
                        {c.title}
                        <Verified className="w-4 h-4 text-[var(--konva-gold-bright)] shrink-0" />
                      </p>
                      <p className="text-xs text-[var(--konva-ink-muted)] truncate">
                        {c.creatorHandle} · {c.category} ·{' '}
                        <span className="tabular-nums">{c.followerCount.toLocaleString()} followers</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 flex-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          toggleFavoriteCreator({
                            creatorUserId: c.creatorUserId,
                            creatorHandle: c.creatorHandle,
                            creatorTitle: c.title,
                            category: c.category,
                          })
                        }
                        aria-label="Favorite creator"
                        className={`konva-btn-press min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center bg-[var(--konva-elevated)] cursor-pointer ${
                          isFav ? 'text-[var(--konva-gold-bright)]' : 'text-[var(--konva-ink-muted)]'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFollow(c.creatorHandle)}
                        className="konva-btn-press px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--konva-elevated)] text-[var(--konva-gold-bright)] hover:bg-[var(--konva-gold-container)] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  </KonvaHoverLiftCard>
                </KonvaStaggerItem>
              );
            })}
          </div>
        </section>
      )}

      {(scope === 'ALL' || scope === 'PEOPLE') && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display font-bold text-lg text-[var(--konva-ink)]">People</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matchingPeople.map((person, idx) => {
              const norm = normalizeHandle(person.username);
              const isFriend = state.friendHandles.includes(norm);
              const outgoing = state.outgoingFriendRequestHandles.includes(norm);
              const incoming = state.incomingFriendRequests.some(
                (r) => normalizeHandle(r.requesterHandle) === norm,
              );
              return (
                <KonvaStaggerItem key={person.id} index={idx}>
                  <KonvaHoverLiftCard className="p-4 flex items-center gap-3.5">
                    <KonvaAvatar
                      name={person.displayName}
                      src={person.avatarUri}
                      size={46}
                      isOnline={person.isOnline}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--konva-ink)] truncate">
                        {person.displayName}
                      </p>
                      <p className="text-xs text-[var(--konva-ink-muted)] truncate">
                        {person.username} · {person.location || 'KONVA Member'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        incoming
                          ? acceptFriendRequest(person.username)
                          : !isFriend
                            ? sendFriendRequest(person.username)
                            : undefined
                      }
                      className="konva-btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--konva-elevated)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {isFriend ? 'Friends' : incoming ? 'Accept' : outgoing ? 'Requested' : 'Add Friend'}
                    </button>
                  </KonvaHoverLiftCard>
                </KonvaStaggerItem>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
