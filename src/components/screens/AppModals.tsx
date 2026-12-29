import React, { useState } from 'react';
import { Bell, Film, Lock, PenSquare, Radio } from 'lucide-react';
import {
  CommentPermission,
  DashboardTab,
  MediaAttachmentType,
  NewPostComposerMode,
  PostAudience,
  PostKind,
} from '../../types/konva';
import { KonvaLegalDocType, LEGAL_DOCUMENTS } from '../../lib/legal';
import { useKonvaStore } from '../../state/KonvaStore';
import {
  KonvaAvatar,
  KonvaModal,
  KonvaPrimaryButton,
  KonvaTextField,
} from '../ui/KonvaPrimitives';
import { KonvaStaggerItem, KonvaToggle } from '../ui/KonvaMotion';

export function CreateSheetModal() {
  const { state, setState, selectTab } = useKonvaStore();
  if (!state.showCreateSheet) return null;

  const close = () => setState((s) => ({ ...s, showCreateSheet: false }));

  return (
    <KonvaModal open={state.showCreateSheet} title="Create on KONVA" onClose={close}>
      <div className="flex flex-col gap-2.5">
        {[
          {
            title: 'Post',
            desc: 'Share thoughts, photos, or hashtags to the community feed',
            icon: PenSquare,
            action: () =>
              setState((s) => ({
                ...s,
                showCreateSheet: false,
                activeComposerMode: NewPostComposerMode.POST,
              })),
          },
          {
            title: 'Reel',
            desc: 'Vertical short video experience',
            icon: Film,
            action: () =>
              setState((s) => ({
                ...s,
                showCreateSheet: false,
                activeComposerMode: NewPostComposerMode.REEL,
              })),
          },
          {
            title: 'Plug Drop',
            desc: '18+ creator drop with subscriber tiers',
            icon: Lock,
            action: () => {
              close();
              selectTab(DashboardTab.PLUG);
            },
          },
          {
            title: 'Go Live',
            desc: 'Real-time creator broadcast room',
            icon: Radio,
            action: () => {
              close();
              selectTab(DashboardTab.LIVE);
            },
          },
        ].map((opt, idx) => {
          const Icon = opt.icon;
          return (
            <KonvaStaggerItem key={opt.title} index={idx}>
              <button
                type="button"
                onClick={opt.action}
                className="konva-hover-lift konva-btn-press w-full flex items-center gap-3.5 p-4 rounded-xl bg-[var(--konva-elevated)] text-left cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--konva-soft)] flex items-center justify-center text-[var(--konva-gold-bright)] shrink-0 shadow-[0_6px_16px_-6px_rgba(200,164,77,0.35)]">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--konva-ink)]">{opt.title}</p>
                  <p className="text-xs text-[var(--konva-ink-muted)] mt-0.5">{opt.desc}</p>
                </div>
              </button>
            </KonvaStaggerItem>
          );
        })}
      </div>
    </KonvaModal>
  );
}

export function PostComposerModal() {
  const { state, setState, publishPost } = useKonvaStore();
  const mode = state.activeComposerMode;
  const [caption, setCaption] = useState('');
  const [content, setContent] = useState('');
  const [hashtags, setHashtags] = useState('#konva');
  const [location, setLocation] = useState('');
  const [isAnon, setIsAnon] = useState(state.settings.anonymousModeDefault);
  const [mediaUri, setMediaUri] = useState('');
  const [audience, setAudience] = useState<PostAudience>(PostAudience.PUBLIC);

  if (!mode) return null;

  const isReel = mode === NewPostComposerMode.REEL;

  return (
    <KonvaModal
      open={Boolean(mode)}
      title={isReel ? 'New reel' : 'New post'}
      onClose={() => setState((s) => ({ ...s, activeComposerMode: null }))}
    >
      <div className="flex flex-col gap-3.5">
        <KonvaTextField
          label="Title / caption"
          value={caption}
          onChange={setCaption}
          placeholder="Optional headline…"
        />
        <KonvaTextField
          label="What's on your mind?"
          multiline
          rows={4}
          value={content}
          onChange={setContent}
          placeholder="Share an update with the KONVA network…"
        />
        <KonvaTextField
          label="Hashtags"
          value={hashtags}
          onChange={setHashtags}
          placeholder="#konva #lusaka #creator"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <KonvaTextField
            label="Location (optional)"
            value={location}
            onChange={setLocation}
            placeholder="Lusaka, Zambia"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--konva-ink-secondary)]">Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as PostAudience)}
              className="min-h-[46px] rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] px-3 text-sm text-[var(--konva-ink)]"
            >
              <option value={PostAudience.PUBLIC}>Public</option>
              <option value={PostAudience.FOLLOWERS}>Followers only</option>
              <option value={PostAudience.ONLY_ME}>Only me</option>
              <option value={PostAudience.SUBSCRIBERS_K30}>Plug Subscribers (K30)</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[var(--konva-ink-secondary)]">
            Attach bundled visual (optional)
          </span>
          <div className="grid grid-cols-4 gap-2">
            {[
              '',
              '/assets/images/img_konva_hero.jpg',
              '/assets/images/discover_social_gold_1796128699844.jpg',
              '/assets/images/discover_plug_gold_1796128701250.jpg',
            ].map((img) => (
              <button
                key={img || 'none'}
                type="button"
                onClick={() => setMediaUri(img)}
                className={`konva-btn-press h-14 rounded-xl border-2 overflow-hidden flex items-center justify-center text-[11px] font-medium cursor-pointer ${
                  mediaUri === img
                    ? 'border-[#E5C675] shadow-[var(--konva-shadow-gold)]'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                {img ? (
                  <img src={img} alt="Preset" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[var(--konva-ink-muted)] bg-[var(--konva-elevated)] w-full h-full flex items-center justify-center">
                    None
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-[var(--konva-elevated)] px-3.5 py-2.5">
          <KonvaToggle
            checked={isAnon}
            onChange={setIsAnon}
            label="Post anonymously"
            description="Hides your @username and displays a rotating alias."
          />
        </div>
        <KonvaPrimaryButton
          onClick={() => {
            if (!content.trim()) return;
            publishPost({
              content,
              caption,
              hashtagsRaw: hashtags,
              isAnonymous: isAnon,
              mediaUri: mediaUri || (isReel ? '/assets/images/discover_plug_gold_1796128701250.jpg' : undefined),
              mediaType: isReel ? MediaAttachmentType.VIDEO : mediaUri ? MediaAttachmentType.IMAGE : MediaAttachmentType.NONE,
              locationLabel: location,
              audience,
              commentPermission: CommentPermission.EVERYONE,
              postKind: isReel ? PostKind.REEL : PostKind.STANDARD,
            });
            setCaption('');
            setContent('');
            setLocation('');
            setMediaUri('');
          }}
        >
          {isReel ? 'Publish Reel' : 'Publish Post'}
        </KonvaPrimaryButton>
      </div>
    </KonvaModal>
  );
}

export function NotificationsModal() {
  const { state, setState, markAllNotificationsRead } = useKonvaStore();
  if (!state.showNotificationsSheet) return null;

  return (
    <KonvaModal
      open={state.showNotificationsSheet}
      title="Notifications"
      onClose={() => setState((s) => ({ ...s, showNotificationsSheet: false }))}
    >
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="self-end text-xs font-medium text-[var(--konva-cyan)] hover:underline cursor-pointer"
        >
          Mark all read
        </button>
        {state.notifications.map((n, idx) => (
          <KonvaStaggerItem key={n.id} index={idx}>
            <div
              className={`p-3.5 rounded-xl text-xs transition-colors ${
                n.unread
                  ? 'bg-[var(--konva-elevated)] shadow-[0_6px_18px_-10px_rgba(0,207,255,0.45)]'
                  : 'bg-[var(--konva-surface)]/70'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <Bell className="w-4 h-4 text-[var(--konva-cyan)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--konva-ink)]">{n.title}</p>
                  <p className="text-[var(--konva-ink-secondary)] mt-0.5 leading-relaxed">
                    {n.detail}
                  </p>
                  <p className="konva-code text-[11px] text-[var(--konva-ink-muted)] mt-1">
                    {n.timestampLabel}
                  </p>
                </div>
              </div>
            </div>
          </KonvaStaggerItem>
        ))}
      </div>
    </KonvaModal>
  );
}

export function LegalDocumentModal({
  docType,
  onClose,
}: {
  docType: KonvaLegalDocType | null;
  onClose: () => void;
}) {
  if (!docType) return null;
  const doc = LEGAL_DOCUMENTS[docType];
  return (
    <KonvaModal open={Boolean(docType)} title={doc.title} onClose={onClose}>
      <p className="text-sm text-[var(--konva-ink-secondary)] leading-relaxed whitespace-pre-line">
        {doc.body}
      </p>
    </KonvaModal>
  );
}

export function InspectedProfileModal() {
  const { state, setState, toggleFollow, openOrStartThread } = useKonvaStore();
  const handle = state.inspectedUserHandle;
  if (!handle) return null;

  const user = state.registeredUsers.find(
    (u) => u.username.toLowerCase() === handle.toLowerCase(),
  );
  const creator = state.creatorProfilesDirectory.find(
    (c) => c.creatorHandle.toLowerCase() === handle.toLowerCase(),
  );
  const isFollowing = state.followingHandles.includes(handle.toLowerCase());

  return (
    <KonvaModal
      open={Boolean(handle)}
      title={user?.displayName || creator?.title || handle}
      subtitle={handle}
      onClose={() => setState((s) => ({ ...s, inspectedUserHandle: null }))}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <KonvaAvatar
            name={user?.displayName || handle}
            src={user?.avatarUri}
            size={60}
            goldRing={Boolean(creator)}
          />
          <div>
            <p className="text-sm font-semibold text-[var(--konva-ink)]">
              {user?.displayName || creator?.title || handle}
            </p>
            <p className="text-xs text-[var(--konva-ink-muted)]">
              {user?.location || creator?.category || 'KONVA Member'}
            </p>
          </div>
        </div>
        {(user?.bio || creator?.bio) && (
          <blockquote className="konva-quote text-sm text-[var(--konva-ink-secondary)] leading-relaxed">
            {user?.bio || creator?.bio}
          </blockquote>
        )}
        {!user?.bio && !creator?.bio && (
          <p className="text-sm text-[var(--konva-ink-secondary)]">
            Active member of the KONVA network.
          </p>
        )}
        <div className="flex items-center gap-2 flex-nowrap">
          <KonvaPrimaryButton
            className="flex-1"
            onClick={() => toggleFollow(handle)}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </KonvaPrimaryButton>
          <button
            type="button"
            onClick={() => {
              setState((s) => ({ ...s, inspectedUserHandle: null }));
              openOrStartThread(handle);
            }}
            className="konva-btn-press flex-1 min-h-[46px] rounded-xl bg-[var(--konva-elevated)] text-sm font-semibold text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer whitespace-nowrap shrink-0"
          >
            Message
          </button>
        </div>
      </div>
    </KonvaModal>
  );
}
