import React, { useState } from 'react';
import {
  Calendar,
  Heart,
  Lock,
  Radio,
  Send,
  ShieldCheck,
  Star,
  Users,
  Verified,
} from 'lucide-react';
import {
  CreatorProfile,
  DashboardTab,
  LiveAudienceMode,
  LiveSignalingState,
  MediaAttachmentType,
  PlugDropAccessTier,
  PlugMode,
} from '../../types/konva';
import {
  formatKwacha,
  PLUG_CATEGORY_FILTER_OPTIONS,
  PLUG_DISCOVERY_CATEGORIES,
} from '../../lib/domain';
import { useKonvaStore } from '../../state/KonvaStore';
import {
  KonvaAvatar,
  KonvaGoldButton,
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
  KonvaTiltCard,
  KonvaToggle,
} from '../ui/KonvaMotion';

export function PlugScreen() {
  const {
    state,
    setState,
    selectTab,
    updateSettings,
    verifyAge18Plus,
    activateCreatorProfile,
    publishCreatorDrop,
    toggleDropLike,
    subscribeToCreator,
    startLiveBroadcast,
    scheduleBroadcast,
    toggleFavoriteCreator,
  } = useKonvaStore();

  const [dob, setDob] = useState('1996-05-14');
  const [ageConsent, setAgeConsent] = useState(false);
  const [ageError, setAgeError] = useState<string | null>(null);
  const [category, setCategory] = useState('All');
  const [nicknameDraft, setNicknameDraft] = useState(state.settings.plugViewerNickname || '');
  const [showNickModal, setShowNickModal] = useState(false);
  const [subscribeTarget, setSubscribeTarget] = useState<CreatorProfile | null>(null);
  const [subTxRef, setSubTxRef] = useState('');

  // Creator studio state
  const [creatorTitle, setCreatorTitle] = useState('');
  const [creatorCat, setCreatorCat] = useState(PLUG_DISCOVERY_CATEGORIES[0]);
  const [creatorBio, setCreatorBio] = useState('');
  const [dropCaption, setDropCaption] = useState('');
  const [dropTier, setDropTier] = useState<PlugDropAccessTier>(PlugDropAccessTier.PUBLIC_FREE);
  const [liveTitle, setLiveTitle] = useState('');
  const [liveCat, setLiveCat] = useState(PLUG_DISCOVERY_CATEGORIES[0]);
  const [liveAud, setLiveAud] = useState<LiveAudienceMode>(LiveAudienceMode.PUBLIC);
  const [schedTitle, setSchedTitle] = useState('');
  const [schedWhen, setSchedWhen] = useState('Fri · 21:00 CAT');

  const isVerified18 = Boolean(state.currentUser?.isAgeVerified18Plus);
  const plugMode = state.settings.selectedPlugMode;

  if (!isVerified18) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 pb-28">
        <div className="rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-gold)]/50 p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[var(--konva-gold-container)] flex items-center justify-center text-[var(--konva-gold-bright)]">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[var(--konva-gold-bright)]">
                18+ ADULTS ONLY
              </p>
              <h1 className="font-display font-bold text-xl text-[var(--konva-ink)]">
                Age Verification Required
              </h1>
            </div>
          </div>
          <p className="text-sm text-[var(--konva-ink-secondary)] leading-relaxed">
            Plug is KONVA’s 18+ creator section. Confirm your date of birth and consent to adult-oriented creator spaces before entering. No government ID or passport photo is collected.
          </p>
          <KonvaTextField
            label="Date of birth"
            type="date"
            value={dob}
            onChange={(v) => {
              setDob(v);
              setAgeError(null);
            }}
          />
          <label className="flex items-start gap-2.5 text-xs text-[var(--konva-ink-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={ageConsent}
              onChange={(e) => {
                setAgeConsent(e.target.checked);
                setAgeError(null);
              }}
              className="mt-0.5"
            />
            <span>
              I confirm that I am at least 18 years old and consent to viewing Plug 18+ adult-oriented creator content.
            </span>
          </label>
          {ageError && <p className="text-xs text-[var(--konva-error)] font-medium">{ageError}</p>}
          <div className="flex gap-2.5 mt-1">
            <KonvaSecondaryButton onClick={() => selectTab(state.previousNonPlugTab)}>
              Leave
            </KonvaSecondaryButton>
            <KonvaGoldButton
              className="flex-1"
              onClick={() => {
                const [y, m, d] = dob.split('-').map(Number);
                const res = verifyAge18Plus(y, m, d, ageConsent);
                if (!res.ok) setAgeError(res.error ?? 'Verification failed.');
              }}
            >
              Verify Age &amp; Enter Plug
            </KonvaGoldButton>
          </div>
        </div>
      </div>
    );
  }

  const allDrops = state.creatorProfilesDirectory.flatMap((c) => c.drops);
  const liveNow = state.liveBroadcasts.filter((b) => b.signalingState === LiveSignalingState.LIVE_ACTIVE);
  const filteredCreators = state.creatorProfilesDirectory.filter(
    (c) => category === 'All' || c.category === category,
  );

  const grossNgwee = state.financialLedger.reduce((sum, l) => sum + l.breakdown.grossNgwee, 0);
  const commNgwee = state.financialLedger.reduce(
    (sum, l) => sum + l.breakdown.platformCommissionNgwee,
    0,
  );
  const netNgwee = state.financialLedger.reduce((sum, l) => sum + l.breakdown.creatorNetNgwee, 0);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-5 pb-28 lg:pb-10 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[var(--konva-gold-bright)] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            18+ Verified Space
          </p>
          <h1 className="font-display font-bold text-2xl text-[var(--konva-ink)]">KONVA PLUG</h1>
        </div>
        <KonvaSegmentedTabs<PlugMode>
          value={plugMode}
          onChange={(mode) => updateSettings((s) => ({ ...s, selectedPlugMode: mode }))}
          items={[
            { value: PlugMode.VIEWER, label: 'Viewer Mode' },
            { value: PlugMode.CREATOR, label: 'Creator Mode' },
          ]}
        />
      </div>

      {plugMode === PlugMode.VIEWER ? (
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[var(--konva-ink)]">
                PLUG Nickname: {state.settings.plugViewerNickname || 'PLUG Viewer'}
              </p>
              <p className="text-xs text-[var(--konva-ink-muted)]">
                Shown only inside PLUG (separate from your KONVA @username).
              </p>
            </div>
            <KonvaSecondaryButton onClick={() => setShowNickModal(true)}>
              Edit Nickname
            </KonvaSecondaryButton>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {PLUG_CATEGORY_FILTER_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  category === cat
                    ? 'bg-[var(--konva-gold-container)] border-[var(--konva-gold)] text-[var(--konva-gold-bright)]'
                    : 'bg-[var(--konva-surface)] border-[var(--konva-border)] text-[var(--konva-ink-secondary)] hover:text-[var(--konva-ink)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Live Rooms Strip */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[var(--konva-ink)]">
                Live Now
              </h2>
              <button
                type="button"
                onClick={() => selectTab(DashboardTab.LIVE)}
                className="text-xs font-semibold text-[var(--konva-cyan)] hover:underline cursor-pointer"
              >
                Open Live Hub
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liveNow.map((b, idx) => (
                <KonvaStaggerItem key={b.id} index={idx}>
                  <KonvaTiltCard
                    glowColor="rgba(255, 59, 107, 0.22)"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        activeBroadcastId: b.id,
                        selectedTab: DashboardTab.LIVE,
                      }))
                    }
                    className="rounded-2xl overflow-hidden bg-[var(--konva-surface)] konva-shadow-card text-left cursor-pointer"
                  >
                    <KonvaMediaFrame
                      src={b.coverImageUri}
                      alt={b.title}
                      aspectClass="aspect-[16/9]"
                      className="rounded-none"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050612]/85 via-transparent to-[#050612]/30 p-3 flex flex-col justify-between">
                        <span className="self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FF3B6B] text-white text-[11px] font-bold shadow-[0_4px_14px_rgba(255,59,107,0.45)]">
                          <Radio className="w-3 h-3" /> LIVE
                        </span>
                        <div className="text-white">
                          <p className="font-display font-bold text-base truncate">{b.title}</p>
                          <p className="text-xs text-white/85 tabular-nums">
                            {b.creatorHandle} · {b.category} · {b.viewerCount} watching
                          </p>
                        </div>
                      </div>
                    </KonvaMediaFrame>
                  </KonvaTiltCard>
                </KonvaStaggerItem>
              ))}
            </div>
          </section>

          {/* Featured Creators */}
          <section className="flex flex-col gap-3">
            <h2 className="font-display font-bold text-lg text-[var(--konva-ink)]">
              Featured Creators
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCreators.map((creator, idx) => {
                const isSub = state.activeSubscriptions.some(
                  (s) => s.creatorUserId === creator.creatorUserId,
                );
                const isFav = state.favoriteCreators.some(
                  (f) => f.creatorUserId === creator.creatorUserId,
                );
                return (
                  <KonvaStaggerItem key={creator.creatorUserId} index={idx}>
                    <KonvaHoverLiftCard className="p-5 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <KonvaAvatar name={creator.title} size={48} goldRing />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--konva-ink)] flex items-center gap-1.5 truncate">
                              {creator.title}
                              <Verified className="w-4 h-4 text-[var(--konva-gold-bright)] shrink-0" />
                            </p>
                            <p className="text-xs text-[var(--konva-ink-muted)] truncate">
                              {creator.creatorHandle} · {creator.category}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            toggleFavoriteCreator({
                              creatorUserId: creator.creatorUserId,
                              creatorHandle: creator.creatorHandle,
                              creatorTitle: creator.title,
                              category: creator.category,
                            })
                          }
                          aria-label="Favorite creator"
                          className={`konva-btn-press p-2 rounded-lg bg-[var(--konva-elevated)] cursor-pointer ${
                            isFav ? 'text-[var(--konva-gold-bright)]' : 'text-[var(--konva-ink-muted)]'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <blockquote className="konva-quote text-xs text-[var(--konva-ink-secondary)] leading-relaxed">
                        {creator.bio}
                      </blockquote>
                      <div className="flex items-center justify-between gap-2 pt-2">
                        <span className="text-xs text-[var(--konva-ink-muted)] tabular-nums">
                          {creator.subscriberCount} subscribers · 10% fee
                        </span>
                        <KonvaGoldButton
                          onClick={() => !isSub && setSubscribeTarget(creator)}
                          disabled={isSub}
                        >
                          {isSub ? 'Subscribed' : `Subscribe · K${creator.monthlySubscriptionZmw}/mo`}
                        </KonvaGoldButton>
                      </div>
                    </KonvaHoverLiftCard>
                  </KonvaStaggerItem>
                );
              })}
            </div>
          </section>

          {/* Creator Drops */}
          <section className="flex flex-col gap-3">
            <h2 className="font-display font-bold text-lg text-[var(--konva-ink)]">
              Creator Drops
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allDrops.map((drop, idx) => {
                const unlocked =
                  drop.accessTier !== PlugDropAccessTier.SUBSCRIBER_K30 ||
                  state.activeSubscriptions.some((s) => s.creatorUserId === drop.creatorUserId) ||
                  drop.creatorUserId === state.currentUser?.id;
                return (
                  <KonvaStaggerItem key={drop.id} index={idx}>
                    <KonvaTiltCard
                      glowColor="rgba(229, 198, 117, 0.2)"
                      className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card overflow-hidden flex flex-col h-full"
                    >
                      <KonvaMediaFrame
                        src={drop.mediaUri}
                        alt={drop.mediaLabel || drop.caption}
                        aspectClass="aspect-[4/3]"
                        className="rounded-none"
                      >
                        {!unlocked && (
                          <div className="absolute inset-0 bg-[#050612]/72 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center text-white gap-1.5">
                            <Lock className="w-6 h-6 text-[#E5C675]" />
                            <p className="text-xs font-semibold">Subscriber-only (K30/mo)</p>
                          </div>
                        )}
                      </KonvaMediaFrame>
                      <div className="p-4 flex flex-col gap-2 flex-1">
                        <p className="text-xs text-[var(--konva-gold-bright)] font-semibold">
                          {drop.creatorHandle} · {drop.accessTier === PlugDropAccessTier.SUBSCRIBER_K30 ? 'K30/mo' : drop.accessTier === PlugDropAccessTier.FOLLOWER_ONLY ? 'Followers' : 'Free'}
                        </p>
                        <p className="text-sm text-[var(--konva-ink-secondary)] line-clamp-2 flex-1 leading-relaxed">
                          {drop.caption}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleDropLike(drop.id)}
                          className={`konva-btn-press self-start inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer rounded-lg px-2 py-1 -ml-2 hover:bg-[var(--konva-soft)] ${
                            drop.hasLiked ? 'text-[#F000D8]' : 'text-[var(--konva-ink-muted)]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${drop.hasLiked ? 'fill-current' : ''}`} />
                          <span className="tabular-nums">{drop.likeCount}</span>
                        </button>
                      </div>
                    </KonvaTiltCard>
                  </KonvaStaggerItem>
                );
              })}
            </div>
          </section>
        </div>
      ) : !state.creatorProfile ? (
        <div className="max-w-lg rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-gold)]/50 p-6 flex flex-col gap-4">
          <h2 className="font-display font-bold text-xl text-[var(--konva-ink)]">
            Creator Studio (18+)
          </h2>
          <p className="text-sm text-[var(--konva-ink-secondary)]">
            Activate your verified Plug creator profile to publish drops, host live rooms, and earn 90% net on subscriptions and K10 private chats.
          </p>
          <KonvaTextField
            label="Creator display title"
            value={creatorTitle}
            onChange={setCreatorTitle}
            placeholder="e.g. Lusaka Nights Studio"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--konva-ink-secondary)]">Category</label>
            <select
              value={creatorCat}
              onChange={(e) => setCreatorCat(e.target.value)}
              className="min-h-[46px] rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] px-3 text-sm text-[var(--konva-ink)]"
            >
              {PLUG_DISCOVERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <KonvaTextField
            label="Creator bio"
            multiline
            value={creatorBio}
            onChange={setCreatorBio}
            placeholder="Tell subscribers what exclusive content you produce…"
          />
          <KonvaGoldButton
            onClick={() => activateCreatorProfile(creatorTitle, creatorCat, creatorBio)}
          >
            Activate Creator Profile
          </KonvaGoldButton>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Revenue & Commission KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Gross Volume', value: formatKwacha(grossNgwee) },
              { label: 'KONVA Fee (10%)', value: formatKwacha(commNgwee) },
              { label: 'Creator Net (90%)', value: formatKwacha(netNgwee) },
            ].map((kpi, idx) => (
              <KonvaStaggerItem key={kpi.label} index={idx}>
                <KonvaHoverLiftCard className="p-5">
                  <p className="text-xs text-[var(--konva-ink-muted)]">{kpi.label}</p>
                  <p className="konva-code font-display font-bold text-2xl text-[var(--konva-gold-bright)] mt-1">
                    {kpi.value}
                  </p>
                </KonvaHoverLiftCard>
              </KonvaStaggerItem>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Upload Drop */}
            <div className="rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] p-5 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg text-[var(--konva-ink)]">
                Publish Creator Drop
              </h3>
              <KonvaTextField
                label="Drop caption"
                multiline
                value={dropCaption}
                onChange={setDropCaption}
                placeholder="Write a caption for your drop…"
              />
              <select
                value={dropTier}
                onChange={(e) => setDropTier(e.target.value as PlugDropAccessTier)}
                className="min-h-[44px] rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] px-3 text-sm text-[var(--konva-ink)]"
              >
                <option value={PlugDropAccessTier.PUBLIC_FREE}>Public Free</option>
                <option value={PlugDropAccessTier.FOLLOWER_ONLY}>Followers Only</option>
                <option value={PlugDropAccessTier.SUBSCRIBER_K30}>Subscriber-only (K30/mo)</option>
              </select>
              <KonvaGoldButton
                onClick={() => {
                  if (dropCaption.trim()) {
                    publishCreatorDrop(dropCaption, dropTier, '/assets/images/discover_plug_gold_1796128701250.jpg', MediaAttachmentType.IMAGE);
                    setDropCaption('');
                  }
                }}
              >
                Upload Drop
              </KonvaGoldButton>
            </div>

            {/* Go Live */}
            <div className="rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] p-5 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg text-[var(--konva-ink)]">
                Go Live Now
              </h3>
              <KonvaTextField
                label="Broadcast title"
                value={liveTitle}
                onChange={setLiveTitle}
                placeholder="e.g. Late-Night Creator Session"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={liveCat}
                  onChange={(e) => setLiveCat(e.target.value)}
                  className="min-h-[44px] rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] px-3 text-xs text-[var(--konva-ink)]"
                >
                  {PLUG_DISCOVERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={liveAud}
                  onChange={(e) => setLiveAud(e.target.value as LiveAudienceMode)}
                  className="min-h-[44px] rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] px-3 text-xs text-[var(--konva-ink)]"
                >
                  <option value={LiveAudienceMode.PUBLIC}>Public</option>
                  <option value={LiveAudienceMode.FOLLOWERS}>Followers only</option>
                  <option value={LiveAudienceMode.SUBSCRIBERS_K30}>Subscribers (K30)</option>
                </select>
              </div>
              <KonvaPrimaryButton
                onClick={() => startLiveBroadcast(liveTitle, liveCat, liveAud)}
              >
                <Radio className="w-4 h-4" /> GO LIVE
              </KonvaPrimaryButton>
            </div>
          </div>

          {/* Schedule Broadcast */}
          <div className="rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] p-5 flex flex-col gap-3">
            <h3 className="font-display font-bold text-base text-[var(--konva-ink)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--konva-cyan)]" />
              Schedule Live Broadcast
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-2">
              <KonvaTextField
                value={schedTitle}
                onChange={setSchedTitle}
                placeholder="Upcoming session title…"
              />
              <KonvaTextField
                value={schedWhen}
                onChange={setSchedWhen}
                placeholder="Fri · 21:00 CAT"
              />
              <KonvaSecondaryButton
                onClick={() => {
                  if (schedTitle.trim()) {
                    scheduleBroadcast(schedTitle, creatorCat, schedWhen);
                    setSchedTitle('');
                  }
                }}
              >
                Schedule
              </KonvaSecondaryButton>
            </div>
          </div>
        </div>
      )}

      <KonvaModal
        open={showNickModal}
        title="Edit PLUG Display Nickname"
        onClose={() => setShowNickModal(false)}
      >
        <div className="flex flex-col gap-3">
          <KonvaTextField
            label="PLUG Nickname"
            value={nicknameDraft}
            onChange={setNicknameDraft}
            placeholder="Shown only inside PLUG"
          />
          <KonvaGoldButton
            onClick={() => {
              updateSettings((s) => ({ ...s, plugViewerNickname: nicknameDraft.trim() }));
              setShowNickModal(false);
            }}
          >
            Save Nickname
          </KonvaGoldButton>
        </div>
      </KonvaModal>

      <KonvaModal
        open={Boolean(subscribeTarget)}
        title={`Subscribe to ${subscribeTarget?.creatorHandle ?? ''}`}
        subtitle="K30/month manual renewal · 10% KONVA fee, 90% creator net"
        onClose={() => setSubscribeTarget(null)}
      >
        <div className="flex flex-col gap-3">
          <KonvaTextField
            label="Payment transaction reference"
            value={subTxRef}
            onChange={setSubTxRef}
            mono
            placeholder="TXN-SUB-001"
          />
          <KonvaGoldButton
            onClick={() => {
              if (subscribeTarget) {
                subscribeToCreator(subscribeTarget, subTxRef);
                setSubTxRef('');
                setSubscribeTarget(null);
              }
            }}
          >
            Confirm Subscription (K30/mo)
          </KonvaGoldButton>
        </div>
      </KonvaModal>
    </div>
  );
}

export function LiveScreen() {
  const {
    state,
    setState,
    endLiveBroadcast,
    sendLiveChat,
    sendLiveReaction,
    submitSupportLiveTest,
  } = useKonvaStore();

  const [chatDraft, setChatDraft] = useState('');
  const [chatAnon, setChatAnon] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);

  const active = state.liveBroadcasts.find((b) => b.id === state.activeBroadcastId) ?? null;

  if (active) {
    const isHost = active.creatorUserId === state.currentUser?.id;
    return (
      <div className="w-full max-w-6xl mx-auto px-4 py-5 pb-28 lg:pb-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-4">
        <div className="flex flex-col gap-3">
          <div className="relative rounded-2xl overflow-hidden bg-black border border-[var(--konva-border)] aspect-video">
            <img
              src={active.coverImageUri || '/assets/images/img_konva_hero.jpg'}
              alt={active.title}
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/45 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FF3B6B] text-white text-xs font-bold">
                    <Radio className="w-3.5 h-3.5" /> LIVE
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/60 text-white text-xs tabular-nums">
                    <Users className="w-3.5 h-3.5" /> {active.viewerCount}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    isHost
                      ? endLiveBroadcast(active.id)
                      : setState((s) => ({ ...s, activeBroadcastId: null }))
                  }
                  className="px-3 py-1.5 rounded-lg bg-black/65 text-white text-xs font-semibold hover:bg-black cursor-pointer"
                >
                  {isHost ? 'End Broadcast' : 'Exit Stream'}
                </button>
              </div>
              <div className="text-white">
                <h1 className="font-display font-bold text-xl">{active.title}</h1>
                <p className="text-xs text-white/80">
                  {active.creatorDisplayName} ({active.creatorHandle}) · {active.category}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] p-4">
            <div className="flex items-center gap-2">
              {['🔥', '💜', '🎉', '✨'].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => sendLiveReaction(active.id, emoji)}
                  className="px-3 py-2 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-sm hover:border-[var(--konva-gold)] cursor-pointer tabular-nums"
                >
                  {emoji} {active.reactionCounts[emoji] ?? 0}
                </button>
              ))}
            </div>
            <KonvaGoldButton onClick={() => setShowSupportModal(true)}>
              Support Live (K20 Test)
            </KonvaGoldButton>
          </div>
        </div>

        <aside className="rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] flex flex-col overflow-hidden min-h-[420px]">
          <div className="px-4 py-3 border-b border-[var(--konva-divider)] font-display font-bold text-sm text-[var(--konva-ink)]">
            Live Chat
          </div>
          <div className="flex-1 p-4 flex flex-col gap-2.5 overflow-y-auto max-h-[380px]">
            {active.chatMessages.map((m) => (
              <div
                key={m.id}
                className={`p-2.5 rounded-xl text-xs ${
                  m.isGiftOrDonation
                    ? 'bg-[var(--konva-gold-container)] border border-[var(--konva-gold)]/50 text-[var(--konva-gold-bright)]'
                    : 'bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-[var(--konva-ink-secondary)]'
                }`}
              >
                <span className="font-semibold text-[var(--konva-ink)]">{m.displayLabel}</span>:{' '}
                {m.text}
                {m.giftAmountDisplay && (
                  <p className="font-bold mt-1">{m.giftAmountDisplay}</p>
                )}
              </div>
            ))}
          </div>
          <div className="p-3 flex flex-col gap-2.5">
            <KonvaToggle
              checked={chatAnon}
              onChange={setChatAnon}
              label="Chat anonymously"
            />
            <div className="flex gap-2">
              <input
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && chatDraft.trim()) {
                    sendLiveChat(active.id, chatDraft, chatAnon);
                    setChatDraft('');
                  }
                }}
                placeholder="Say something live…"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-xs text-[var(--konva-ink)]"
              />
              <KonvaPrimaryButton
                onClick={() => {
                  if (chatDraft.trim()) {
                    sendLiveChat(active.id, chatDraft, chatAnon);
                    setChatDraft('');
                  }
                }}
              >
                <Send className="w-4 h-4" />
              </KonvaPrimaryButton>
            </div>
          </div>
        </aside>

        <KonvaModal
          open={showSupportModal}
          title="Support Live (Prototype)"
          subtitle="TEST TRANSACTION · PROTOTYPE"
          onClose={() => setShowSupportModal(false)}
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-[var(--konva-ink-secondary)] leading-relaxed">
              This is a prototype Support Live simulation of K20 ZMW via Mobile Money. No real Mobile Money charge is processed, no PIN is collected, and funds are non-withdrawable.
            </p>
            <KonvaGoldButton
              onClick={() => {
                submitSupportLiveTest(active.id);
                setShowSupportModal(false);
              }}
            >
              Confirm &amp; Send K20 (Test)
            </KonvaGoldButton>
          </div>
        </KonvaModal>
      </div>
    );
  }

  const liveList = state.liveBroadcasts.filter(
    (b) => b.signalingState === LiveSignalingState.LIVE_ACTIVE,
  );

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-5 pb-28 lg:pb-10 flex flex-col gap-5">
      <div>
        <h1 className="font-display font-bold text-2xl text-[var(--konva-ink)]">KONVA LIVE</h1>
        <p className="text-sm text-[var(--konva-ink-muted)] mt-1">
          Real-time creator broadcasts
        </p>
      </div>
      {liveList.length === 0 ? (
        <KonvaEmptyArt
          variant="plug"
          title="No Live Broadcasts Right Now"
          description="When verified creators start a live session, it will appear here in real time."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {liveList.map((b, idx) => (
            <KonvaStaggerItem key={b.id} index={idx}>
              <KonvaTiltCard
                glowColor="rgba(255, 59, 107, 0.24)"
                onClick={() => setState((s) => ({ ...s, activeBroadcastId: b.id }))}
                className="rounded-2xl overflow-hidden bg-[var(--konva-surface)] konva-shadow-card text-left cursor-pointer"
              >
                <KonvaMediaFrame
                  src={b.coverImageUri}
                  alt={b.title}
                  aspectClass="aspect-[16/9]"
                  className="rounded-none"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050612]/88 via-transparent to-[#050612]/30 p-4 flex flex-col justify-between">
                    <span className="self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FF3B6B] text-white text-xs font-bold shadow-[0_4px_14px_rgba(255,59,107,0.45)]">
                      <Radio className="w-3.5 h-3.5" /> LIVE
                    </span>
                    <div className="text-white">
                      <p className="font-display font-bold text-lg">{b.title}</p>
                      <p className="text-xs text-white/85 tabular-nums">
                        {b.creatorDisplayName} · {b.category} · {b.viewerCount} viewers
                      </p>
                    </div>
                  </div>
                </KonvaMediaFrame>
              </KonvaTiltCard>
            </KonvaStaggerItem>
          ))}
        </div>
      )}
    </div>
  );
}
