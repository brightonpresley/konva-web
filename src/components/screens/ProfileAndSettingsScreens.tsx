import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  LogOut,
  Moon,
  Settings,
  Shield,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { KonvaThemeMode, ProfileSubSection } from '../../types/konva';
import { KonvaLegalDocType } from '../../lib/legal';
import { useKonvaStore } from '../../state/KonvaStore';
import {
  KonvaAvatar,
  KonvaModal,
  KonvaPrimaryButton,
  KonvaSecondaryButton,
  KonvaSegmentedTabs,
  KonvaTextField,
} from '../ui/KonvaPrimitives';
import {
  KonvaHoverLiftCard,
  KonvaStaggerItem,
  KonvaToggle,
} from '../ui/KonvaMotion';

export function ProfileScreen({
  onOpenLegal,
}: {
  onOpenLegal: (doc: KonvaLegalDocType) => void;
}) {
  const {
    state,
    setState,
    signOut,
    toggleTheme,
    updateSettings,
    updateUserProfile,
    acceptFriendRequest,
    deleteAccountData,
    showToast,
  } = useKonvaStore();

  const user = state.currentUser;
  const sub = state.profileSubSection;
  const [editBio, setEditBio] = useState(user?.bio ?? '');
  const [editLocation, setEditLocation] = useState(user?.location ?? '');
  const [editName, setEditName] = useState(user?.displayName ?? '');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [profileTab, setProfileTab] = useState<'POSTS' | 'SAVED' | 'FAVORITES'>('POSTS');

  const ownPosts = state.posts.filter((p) => p.authorUserId === user?.id);
  const savedPosts = state.posts.filter((p) => p.isSavedByCurrentUser);

  if (sub === ProfileSubSection.SETTINGS) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-5 pb-28 lg:pb-10 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h1 className="font-display font-bold text-2xl text-[var(--konva-ink)]">Settings</h1>
          <KonvaSecondaryButton
            onClick={() =>
              setState((s) => ({ ...s, profileSubSection: ProfileSubSection.OVERVIEW }))
            }
          >
            Back to Profile
          </KonvaSecondaryButton>
        </div>

        {/* Appearance */}
        <section className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-base text-[var(--konva-ink)]">
              Appearance &amp; Theme
            </h2>
            <p className="text-xs text-[var(--konva-ink-muted)] mt-0.5 leading-relaxed">
              Switch between KONVA’s dark-first neon palette and futuristic daylight surfaces.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="konva-btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--konva-elevated)] text-xs font-semibold text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer whitespace-nowrap shrink-0"
          >
            {state.settings.themeMode === KonvaThemeMode.DARK ? (
              <>
                <Moon className="w-4 h-4 text-[#00CFFF]" /> Dark Mode
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-[#B58B28]" /> Light Mode
              </>
            )}
          </button>
        </section>

        {/* Preferences & Privacy with Toggle Squash */}
        <section className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-5 flex flex-col gap-3.5">
          <h2 className="font-display font-bold text-base text-[var(--konva-ink)]">
            Preferences &amp; Privacy
          </h2>
          <div className="flex flex-col gap-3">
            {(
              [
                ['notificationsEnabled', 'Push & in-app notifications'],
                ['readReceiptsEnabled', 'Read receipts in private threads'],
                ['anonymousModeDefault', 'Default to anonymous posting'],
                ['autoplayVideosEnabled', 'Autoplay videos & reels'],
                ['dataSaverModeEnabled', 'Data saver mode (pause autoplay)'],
                ['optionalAnalyticsConsent', 'Optional diagnostics & analytics consent'],
                ['marketingEmailsSubscribed', 'Optional promotional & creator emails'],
              ] as const
            ).map(([key, label]) => (
              <KonvaToggle
                key={key}
                label={label}
                checked={state.settings[key]}
                onChange={(next) => updateSettings((prev) => ({ ...prev, [key]: next }))}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              updateSettings((s) => ({ ...s, marketingEmailsSubscribed: false }));
              showToast('Unsubscribed from marketing emails (unsubscribe@konva.app).');
            }}
            className="konva-btn-press self-start text-xs font-semibold text-[var(--konva-cyan)] hover:underline cursor-pointer mt-1"
          >
            Unsubscribe from Marketing Emails
          </button>
        </section>

        {/* Legal & Compliance */}
        <section className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-5 flex flex-col gap-3">
          <h2 className="font-display font-bold text-base text-[var(--konva-ink)] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--konva-cyan)]" />
            Legal &amp; Compliance
          </h2>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['TERMS', 'Terms of Service'],
                ['PRIVACY', 'Privacy Policy'],
                ['REFUND', 'Refund Policy'],
                ['COOKIE_STORAGE', 'Cookie & Storage'],
                ['MINOR_DATA', 'Minor Data Policy'],
                ['BUSINESS_DETAILS', 'Business Info'],
                ['LICENSES', 'Licenses'],
              ] as [KonvaLegalDocType, string][]
            ).map(([doc, label]) => (
              <button
                key={doc}
                type="button"
                onClick={() => onOpenLegal(doc)}
                className="konva-btn-press px-3 py-2 rounded-lg bg-[var(--konva-elevated)] text-xs font-medium text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] hover:text-[var(--konva-cyan)] cursor-pointer whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Account Deletion */}
        <section className="rounded-2xl bg-[var(--konva-surface)] shadow-[0_10px_28px_-14px_rgba(255,71,116,0.35)] p-5 flex flex-col gap-3">
          <h2 className="font-display font-bold text-base text-[var(--konva-error)]">
            Privacy Rights &amp; Data Deletion
          </h2>
          <p className="text-xs text-[var(--konva-ink-secondary)] leading-relaxed">
            Permanently delete your account, caches, preferences, and profile data on this device. Verified financial and safety audit logs are retained per legal compliance.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="konva-btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--konva-error-bg)] text-xs font-semibold text-[var(--konva-error)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              Request Account &amp; Data Deletion
            </button>
            <KonvaSecondaryButton onClick={signOut}>
              <LogOut className="w-4 h-4" /> Sign out
            </KonvaSecondaryButton>
          </div>
        </section>

        <KonvaModal
          open={showDeleteModal}
          title="Delete Account & Personal Data?"
          onClose={() => setShowDeleteModal(false)}
        >
          <div className="flex flex-col gap-3">
            <KonvaTextField
              label="Optional reason"
              value={deleteReason}
              onChange={setDeleteReason}
              placeholder="Helps us improve KONVA"
            />
            <label className="flex items-start gap-2.5 text-xs text-[var(--konva-ink-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={deleteConfirmed}
                onChange={(e) => setDeleteConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I understand this permanently removes my local data and signs me out.
              </span>
            </label>
            <button
              type="button"
              disabled={!deleteConfirmed}
              onClick={() => {
                deleteAccountData(deleteReason);
                setShowDeleteModal(false);
              }}
              className="min-h-[44px] rounded-xl bg-[#FF3B6B] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              Delete My Account &amp; Data
            </button>
          </div>
        </KonvaModal>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-5 pb-28 lg:pb-10 flex flex-col gap-5">
      <div className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card overflow-hidden">
        <div className="h-36 sm:h-44 relative bg-gradient-to-r from-[#0B1026] via-[#2A0E4D] to-[#050612]">
          <img
            src={user?.coverPhotoUri || '/assets/images/img_konva_hero.jpg'}
            alt="Profile banner"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--konva-surface)] via-transparent to-transparent" />
        </div>
        <div className="p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-12 relative z-10">
            <KonvaAvatar
              name={user?.displayName || 'Member'}
              src={user?.avatarUri}
              size={84}
              goldRing
              isOnline
            />
            <div className="flex items-center gap-2 flex-nowrap">
              <KonvaSecondaryButton
                onClick={() =>
                  setState((s) => ({ ...s, profileSubSection: ProfileSubSection.SETTINGS }))
                }
              >
                <Settings className="w-4 h-4" /> Settings
              </KonvaSecondaryButton>
              <KonvaSecondaryButton onClick={signOut}>
                <LogOut className="w-4 h-4" /> Log Out
              </KonvaSecondaryButton>
            </div>
          </div>

          <div>
            <h1 className="font-display font-bold text-2xl text-[var(--konva-ink)]">
              {user?.displayName || 'KONVA Member'}
            </h1>
            <p className="text-sm text-[var(--konva-ink-muted)]">
              {user?.username || '@member'} · {user?.location || 'KONVA Network'}
              {user?.isAgeVerified18Plus ? ' · 18+ Verified' : ''}
            </p>
            {user?.bio && (
              <blockquote className="konva-quote text-sm text-[var(--konva-ink-secondary)] mt-3 leading-relaxed">
                {user.bio}
              </blockquote>
            )}
          </div>

          <div className="flex flex-wrap gap-6 pt-3 text-sm tabular-nums">
            <span>
              <strong className="text-[var(--konva-ink)]">{ownPosts.length}</strong>{' '}
              <span className="text-[var(--konva-ink-muted)]">Posts</span>
            </span>
            <span>
              <strong className="text-[var(--konva-ink)]">{state.followerHandles.length}</strong>{' '}
              <span className="text-[var(--konva-ink-muted)]">Followers</span>
            </span>
            <span>
              <strong className="text-[var(--konva-ink)]">{state.followingHandles.length}</strong>{' '}
              <span className="text-[var(--konva-ink-muted)]">Following</span>
            </span>
            <span>
              <strong className="text-[var(--konva-ink)]">{state.friendHandles.length}</strong>{' '}
              <span className="text-[var(--konva-ink-muted)]">Friends</span>
            </span>
          </div>
        </div>
      </div>

      {/* Pending Friend Requests */}
      {state.incomingFriendRequests.length > 0 && (
        <section className="rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] p-4 flex flex-col gap-2.5">
          <h2 className="font-display font-bold text-sm text-[var(--konva-ink)]">
            Friend Requests
          </h2>
          {state.incomingFriendRequests.map((req) => (
            <div key={req.id} className="flex items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-semibold text-[var(--konva-ink)]">{req.requesterDisplayName}</p>
                <p className="text-[var(--konva-ink-muted)]">{req.requesterHandle}</p>
              </div>
              <KonvaPrimaryButton
                onClick={() => acceptFriendRequest(req.requesterHandle)}
              >
                <Check className="w-4 h-4" /> Accept
              </KonvaPrimaryButton>
            </div>
          ))}
        </section>
      )}

      {/* Quick Profile Editor */}
      {user && (
        <section className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-5 flex flex-col gap-3">
          <h2 className="font-display font-bold text-base text-[var(--konva-ink)] flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--konva-gold-bright)]" />
            Edit Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <KonvaTextField label="Display name" value={editName} onChange={setEditName} />
            <KonvaTextField label="Location" value={editLocation} onChange={setEditLocation} />
          </div>
          <KonvaTextField label="Bio" value={editBio} onChange={setEditBio} />
          <KonvaSecondaryButton
            className="self-start"
            onClick={() =>
              updateUserProfile({
                displayName: editName.trim() || user.displayName,
                location: editLocation.trim(),
                bio: editBio.trim(),
              })
            }
          >
            Save Profile
          </KonvaSecondaryButton>
        </section>
      )}

      <KonvaSegmentedTabs
        value={profileTab}
        onChange={setProfileTab}
        items={[
          { value: 'POSTS' as const, label: `Posts (${ownPosts.length})` },
          { value: 'SAVED' as const, label: `Saved (${savedPosts.length})` },
          { value: 'FAVORITES' as const, label: `Favorites (${state.favoriteCreators.length})` },
        ]}
      />

      {profileTab === 'POSTS' && (
        <div className="flex flex-col gap-3">
          {ownPosts.length === 0 ? (
            <p className="text-sm text-[var(--konva-ink-muted)] py-8 text-center">
              You haven&apos;t published any posts yet.
            </p>
          ) : (
            ownPosts.map((p, idx) => (
              <KonvaStaggerItem key={p.id} index={idx}>
                <KonvaHoverLiftCard className="p-4 text-sm text-[var(--konva-ink-secondary)]">
                  <p className="font-semibold text-[var(--konva-ink)]">{p.caption || 'Update'}</p>
                  <p className="mt-1 leading-relaxed">{p.content}</p>
                </KonvaHoverLiftCard>
              </KonvaStaggerItem>
            ))
          )}
        </div>
      )}

      {profileTab === 'SAVED' && (
        <div className="flex flex-col gap-3">
          {savedPosts.length === 0 ? (
            <p className="text-sm text-[var(--konva-ink-muted)] py-8 text-center">
              Bookmark posts from the feed to find them here.
            </p>
          ) : (
            savedPosts.map((p, idx) => (
              <KonvaStaggerItem key={p.id} index={idx}>
                <KonvaHoverLiftCard className="p-4 text-sm flex items-start gap-3">
                  <Bookmark className="w-4 h-4 text-[var(--konva-gold-bright)] shrink-0 mt-0.5 fill-current" />
                  <div>
                    <p className="font-semibold text-[var(--konva-ink)]">{p.authorHandle}</p>
                    <p className="text-[var(--konva-ink-secondary)] mt-0.5 leading-relaxed">
                      {p.content}
                    </p>
                  </div>
                </KonvaHoverLiftCard>
              </KonvaStaggerItem>
            ))
          )}
        </div>
      )}

      {profileTab === 'FAVORITES' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {state.favoriteCreators.map((c, idx) => (
            <KonvaStaggerItem key={c.creatorUserId} index={idx}>
              <KonvaHoverLiftCard className="p-4">
                <p className="font-semibold text-sm text-[var(--konva-ink)]">{c.creatorTitle}</p>
                <p className="text-xs text-[var(--konva-ink-muted)] mt-0.5">
                  {c.creatorHandle} · {c.category}
                </p>
              </KonvaHoverLiftCard>
            </KonvaStaggerItem>
          ))}
        </div>
      )}
    </div>
  );
}
