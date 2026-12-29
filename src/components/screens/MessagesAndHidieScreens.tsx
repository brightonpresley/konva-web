import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Link2,
  Lock,
  Mic,
  Palette,
  Send,
  ShieldCheck,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  ChatWallpaperPreset,
  HidieApprovalStatus,
  HidieDeliveryPreference,
  HidieSessionRole,
  WhatsAppDispatchSourceType,
} from '../../types/konva';
import {
  formatDurationHhMmSs,
  isValidE164PhoneNumber,
  SEND_WHATSAPP_LABEL,
} from '../../lib/domain';
import { getThreadRemainingMs } from '../../lib/initialData';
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
  KonvaEmptyArt,
  KonvaStaggerItem,
  KonvaToggle,
} from '../ui/KonvaMotion';

const WALLPAPER_CLASS: Record<ChatWallpaperPreset, string> = {
  [ChatWallpaperPreset.DEFAULT_MIDNIGHT]: 'bg-[var(--konva-canvas)]',
  [ChatWallpaperPreset.NEON_GRID]:
    'bg-gradient-to-br from-[#071124] via-[#0B1026] to-[#1A0833]',
  [ChatWallpaperPreset.GOLD_AURORA]:
    'bg-gradient-to-br from-[#1C160A] via-[#0B1026] to-[#050612]',
  [ChatWallpaperPreset.CYBER_VIOLET]:
    'bg-gradient-to-br from-[#1D0835] via-[#0B1026] to-[#050612]',
  [ChatWallpaperPreset.CUSTOM_PHOTO]: 'bg-[#090B16]',
};

export function MessagingScreen() {
  const {
    state,
    setState,
    openOrStartThread,
    sendMessage,
    unlockCreatorThread,
    extendThread12h,
    clearThread,
    setThreadWallpaper,
    lockThread,
    unlockThreadPin,
    requestWhatsAppPreview,
  } = useKonvaStore();

  const [newHandle, setNewHandle] = useState('');
  const [newAnon, setNewAnon] = useState(false);
  const [draft, setDraft] = useState('');
  const [sendAnon, setSendAnon] = useState(false);
  const [txRef, setTxRef] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [showWallpaperModal, setShowWallpaperModal] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const activeThread = state.threads.find((t) => t.id === state.activeThreadId) ?? state.threads[0] ?? null;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-5 pb-28 lg:pb-8 grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-4 min-h-[calc(100vh-110px)]">
      {/* Thread List */}
      <aside className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-4 flex flex-col gap-3">
        <h1 className="font-display font-bold text-lg text-[var(--konva-ink)]">
          Private Messaging
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (newHandle.trim()) {
              openOrStartThread(newHandle, newAnon);
              setNewHandle('');
            }
          }}
          className="flex flex-col gap-2.5"
        >
          <div className="flex gap-2 flex-nowrap">
            <input
              value={newHandle}
              onChange={(e) => setNewHandle(e.target.value)}
              placeholder="@username"
              className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-xs text-[var(--konva-ink)]"
            />
            <button
              type="submit"
              style={{ backgroundImage: 'var(--konva-grad-primary)' }}
              className="konva-btn-press konva-shadow-magenta px-3.5 rounded-xl text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              Open
            </button>
          </div>
          <KonvaToggle
            checked={newAnon}
            onChange={setNewAnon}
            label="Start anonymous 12h thread"
          />
        </form>

        <div className="flex flex-col gap-1.5 mt-1 overflow-y-auto no-scrollbar max-h-[520px]">
          {state.threads.map((t, idx) => {
            const rem = getThreadRemainingMs(t.lastActivityEpochMs, now);
            const selected = activeThread?.id === t.id;
            return (
              <KonvaStaggerItem key={t.id} index={idx}>
                <button
                  type="button"
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      activeThreadId: t.id,
                      threads: s.threads.map((x) => (x.id === t.id ? { ...x, unreadCount: 0 } : x)),
                    }))
                  }
                  className={`konva-btn-press w-full p-3 rounded-xl text-left flex items-center gap-3 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[var(--konva-elevated)] shadow-[0_6px_18px_-10px_rgba(200,164,77,0.45)]'
                      : 'bg-transparent hover:bg-[var(--konva-soft)]'
                  }`}
                >
                  <KonvaAvatar
                    name={t.isAnonymousThread ? t.anonymousPeerAlias : t.peerHandle}
                    size={40}
                    isOnline={t.isPeerOnline && !t.isAnonymousThread}
                    goldRing={t.isCreatorThread}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[var(--konva-ink)] truncate">
                        {t.isAnonymousThread ? t.anonymousPeerAlias : t.peerHandle}
                      </p>
                      {t.unreadCount > 0 && (
                        <span className="konva-code text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-[#F000D8] text-white">
                          {t.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--konva-ink-muted)] truncate mt-0.5">
                      {t.isCreatorThread && !t.creatorPaidUnlocked
                        ? 'Creator chat · K10 unlock'
                        : t.messages[t.messages.length - 1]?.text || 'Auto-clears in 12h'}
                    </p>
                    <p className="konva-code text-[11px] text-[var(--konva-cyan)] mt-0.5">
                      {t.isClearedByRetention ? 'Cleared' : formatDurationHhMmSs(rem)}
                    </p>
                  </div>
                </button>
              </KonvaStaggerItem>
            );
          })}
        </div>
      </aside>

      {/* Active Chat */}
      <section className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card flex flex-col overflow-hidden min-h-[520px]">
        {!activeThread ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <KonvaEmptyArt
              variant="messages"
              title="Select a conversation"
              description="Private threads automatically clear 12 hours after the last message for your privacy."
            />
          </div>
        ) : (
          <>
            <div className="px-4 py-3 border-b border-[var(--konva-divider)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <KonvaAvatar
                  name={activeThread.peerHandle}
                  size={38}
                  isOnline={activeThread.isPeerOnline}
                  goldRing={activeThread.isCreatorThread}
                />
                <div>
                  <p className="text-sm font-semibold text-[var(--konva-ink)]">
                    {activeThread.isAnonymousThread
                      ? activeThread.anonymousPeerAlias
                      : activeThread.peerHandle}
                  </p>
                  <p className="text-[11px] text-[var(--konva-cyan)] flex items-center gap-1">
                    <Clock className="w-3 h-3 shrink-0" />
                    <span>Auto-clears in</span>
                    <span className="konva-code font-semibold">
                      {formatDurationHhMmSs(getThreadRemainingMs(activeThread.lastActivityEpochMs, now))}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowWallpaperModal(true)}
                  aria-label="Chat wallpaper"
                  className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-[var(--konva-ink-secondary)] hover:bg-[var(--konva-soft)] cursor-pointer"
                >
                  <Palette className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowLockModal(true)}
                  aria-label="Lock thread"
                  className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-[var(--konva-ink-secondary)] hover:bg-[var(--konva-soft)] cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowExtendModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--konva-elevated)] border border-[var(--konva-gold)]/40 text-[11px] font-semibold text-[var(--konva-gold-bright)] cursor-pointer"
                >
                  Extend (K10)
                </button>
                <button
                  type="button"
                  onClick={() => clearThread(activeThread.id)}
                  aria-label="Clear chat"
                  className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-[var(--konva-error)] hover:bg-[var(--konva-soft)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {activeThread.isPasswordProtected && !activeThread.isUnlockedForSession ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 gap-3 max-w-xs mx-auto text-center">
                <Lock className="w-8 h-8 text-[var(--konva-gold-bright)]" />
                <h3 className="font-display font-bold text-base text-[var(--konva-ink)]">
                  Protected Conversation
                </h3>
                <KonvaTextField
                  type="password"
                  value={pinInput}
                  onChange={setPinInput}
                  placeholder="Enter conversation PIN"
                  className="w-full"
                />
                <KonvaPrimaryButton
                  className="w-full"
                  onClick={() => {
                    const ok = unlockThreadPin(activeThread.id, pinInput);
                    if (ok) setPinInput('');
                  }}
                >
                  <Unlock className="w-4 h-4" /> Unlock
                </KonvaPrimaryButton>
              </div>
            ) : activeThread.isCreatorThread && !activeThread.creatorPaidUnlocked ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 gap-3 max-w-sm mx-auto text-center">
                <h3 className="font-display font-bold text-lg text-[var(--konva-ink)]">
                  Creator Paid Messaging (K10)
                </h3>
                <p className="text-xs text-[var(--konva-ink-secondary)] leading-relaxed">
                  Unlocking a private thread with {activeThread.peerHandle} costs K10 (10% platform fee, 90% creator net).
                </p>
                <KonvaTextField
                  label="Payment transaction reference"
                  value={txRef}
                  onChange={setTxRef}
                  mono
                  placeholder="TXN-MSG-001"
                  className="w-full text-left"
                />
                <KonvaPrimaryButton
                  className="w-full"
                  onClick={() => {
                    unlockCreatorThread(activeThread.id, txRef);
                    setTxRef('');
                  }}
                >
                  Verify K10 &amp; Unlock Chat
                </KonvaPrimaryButton>
              </div>
            ) : (
              <>
                {activeThread.warningNotifiedAt11h && (
                  <div className="px-4 py-2.5 bg-[#2F230A] text-xs text-[#F6D87E] flex items-center justify-between gap-2">
                    <span>
                      Under 1 hour remaining before this thread clears automatically. Extend for K10 to keep it active.
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowExtendModal(true)}
                      className="konva-btn-press underline font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Extend 12h
                    </button>
                  </div>
                )}

                <div
                  className={`flex-1 p-4 flex flex-col gap-3 overflow-y-auto ${
                    WALLPAPER_CLASS[activeThread.wallpaperPreset]
                  }`}
                >
                  {activeThread.messages.length === 0 ? (
                    <p className="text-xs text-[var(--konva-ink-muted)] text-center my-auto">
                      {activeThread.isClearedByRetention
                        ? 'Conversation cleared after 12h inactivity. Safety audit logs remain archived.'
                        : 'No messages yet. Say hello!'}
                    </p>
                  ) : (
                    activeThread.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`max-w-[82%] flex flex-col ${
                          m.isFromCurrentUser ? 'self-end items-end' : 'self-start items-start'
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-2.5 text-sm ${
                            m.isFromCurrentUser
                              ? 'bg-gradient-to-r from-[#8500FF] to-[#F000D8] text-white'
                              : 'bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-[var(--konva-ink)]'
                          }`}
                        >
                          {m.isVoiceNote && (
                            <p className="text-xs font-semibold flex items-center gap-1.5 mb-0.5">
                              <Mic className="w-3.5 h-3.5" /> Voice note ({m.voiceDurationSec}s)
                            </p>
                          )}
                          <p>{m.text}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-[var(--konva-ink-muted)]">
                          <span>
                            {m.isAnonymous ? m.anonymousAlias : m.senderHandle} · {m.timestampLabel}
                          </span>
                          {m.isFromCurrentUser && (
                            <button
                              type="button"
                              onClick={() =>
                                requestWhatsAppPreview({
                                  senderUserId: state.currentUser?.id ?? 'me',
                                  senderHandle: state.currentUser?.username ?? '@you',
                                  recipientUserId: activeThread.peerUserId,
                                  recipientLabel: activeThread.peerHandle,
                                  verifiedRecipientWhatsappE164: '+260971234567',
                                  conversationId: activeThread.id,
                                  selectedMessageId: m.id,
                                  selectedMessageText: m.text,
                                  sourceType: WhatsAppDispatchSourceType.DIRECT_REPLY_SINGLE,
                                  participantUserIds: [state.currentUser?.id ?? 'me', activeThread.peerUserId],
                                })
                              }
                              className="text-[#00E5A3] hover:underline cursor-pointer"
                            >
                              {SEND_WHATSAPP_LABEL}
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-3 flex flex-col gap-2.5">
                  <KonvaToggle
                    checked={sendAnon}
                    onChange={setSendAnon}
                    label="Send anonymously"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        sendMessage(activeThread.id, 'Voice memo recorded in browser', {
                          isVoiceNote: true,
                          voiceDurationSec: 8,
                          isAnonymous: sendAnon,
                        })
                      }
                      aria-label="Send voice note"
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] flex items-center justify-center text-[var(--konva-cyan)] cursor-pointer"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && draft.trim()) {
                          e.preventDefault();
                          sendMessage(activeThread.id, draft, { isAnonymous: sendAnon });
                          setDraft('');
                        }
                      }}
                      placeholder="Message…"
                      className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-sm text-[var(--konva-ink)]"
                    />
                    <KonvaPrimaryButton
                      onClick={() => {
                        if (draft.trim()) {
                          sendMessage(activeThread.id, draft, { isAnonymous: sendAnon });
                          setDraft('');
                        }
                      }}
                    >
                      <Send className="w-4 h-4" />
                    </KonvaPrimaryButton>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </section>

      <KonvaModal
        open={showWallpaperModal}
        title="Chat Wallpaper"
        onClose={() => setShowWallpaperModal(false)}
      >
        <div className="grid grid-cols-2 gap-2.5">
          {[
            [ChatWallpaperPreset.DEFAULT_MIDNIGHT, 'Default KONVA'],
            [ChatWallpaperPreset.NEON_GRID, 'Neon Horizon'],
            [ChatWallpaperPreset.GOLD_AURORA, 'Creator Gold'],
            [ChatWallpaperPreset.CYBER_VIOLET, 'Electric Violet'],
          ].map(([preset, label]) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                if (activeThread) setThreadWallpaper(activeThread.id, preset as ChatWallpaperPreset);
                setShowWallpaperModal(false);
              }}
              className="p-4 rounded-xl border border-[var(--konva-border)] bg-[var(--konva-elevated)] text-xs font-semibold text-[var(--konva-ink)] hover:border-[var(--konva-gold)] cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>
      </KonvaModal>

      <KonvaModal
        open={showLockModal}
        title="Lock Conversation"
        subtitle="Protect this chat thread with a 4+ digit PIN."
        onClose={() => setShowLockModal(false)}
      >
        <div className="flex flex-col gap-3">
          <KonvaTextField
            type="password"
            label="Conversation PIN"
            value={pinInput}
            onChange={setPinInput}
            placeholder="4–8 digits"
          />
          <KonvaPrimaryButton
            onClick={() => {
              if (activeThread && pinInput.length >= 4) {
                lockThread(activeThread.id, pinInput);
                setPinInput('');
                setShowLockModal(false);
              }
            }}
          >
            Enable Chat Lock
          </KonvaPrimaryButton>
        </div>
      </KonvaModal>

      <KonvaModal
        open={showExtendModal}
        title="Extend Chat by 12 Hours (K10)"
        subtitle="Prevent automatic 12-hour clearing by verifying a K10 extension reference."
        onClose={() => setShowExtendModal(false)}
      >
        <div className="flex flex-col gap-3">
          <KonvaTextField
            label="Payment transaction reference"
            value={txRef}
            onChange={setTxRef}
            mono
            placeholder="TXN-EXT-001"
          />
          <KonvaPrimaryButton
            onClick={() => {
              if (activeThread) {
                extendThread12h(activeThread.id, txRef);
                setTxRef('');
                setShowExtendModal(false);
              }
            }}
          >
            Verify &amp; Extend 12h
          </KonvaPrimaryButton>
        </div>
      </KonvaModal>
    </div>
  );
}

export function HidieHubModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    state,
    createHidieShareLink,
    updateHidieApproval,
    submitHidieMessage,
    requestWhatsAppPreview,
  } = useKonvaStore();
  const [tab, setTab] = useState<'INBOX' | 'SUBMIT' | 'LINKS'>('INBOX');
  const [linkTitle, setLinkTitle] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [submitBody, setSubmitBody] = useState('');
  const [submitAlias, setSubmitAlias] = useState('');
  const [submitPref, setSubmitPref] = useState<HidieDeliveryPreference>(
    HidieDeliveryPreference.WHATSAPP,
  );
  const [waNumber, setWaNumber] = useState(state.guestWhatsappE164 || '+260971234567');
  const isGuest = state.sessionRole === HidieSessionRole.HIDIE_WHATSAPP_GUEST;

  return (
    <KonvaModal
      open={open}
      title="HIDIE Inbox & Share Links"
      subtitle="Anonymous submissions, approvals, secure tracking & explicit single-message WhatsApp dispatch."
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        <KonvaSegmentedTabs
          value={isGuest ? 'SUBMIT' : tab}
          onChange={setTab}
          items={
            isGuest
              ? [{ value: 'SUBMIT' as const, label: 'Submit & Track' }]
              : [
                  { value: 'INBOX' as const, label: 'Inbox & Approvals' },
                  { value: 'SUBMIT' as const, label: 'Submit & Track' },
                  { value: 'LINKS' as const, label: 'Share Links' },
                ]
          }
        />

        {!isGuest && tab === 'INBOX' && (
          <div className="flex flex-col gap-3">
            {state.hidieMessages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] p-4 flex flex-col gap-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--konva-ink)]">
                    {msg.senderAlias} → {msg.recipientHandle}
                  </span>
                  <span className="text-[var(--konva-cyan)] font-medium">
                    {msg.approvalStatus} · <span className="konva-code">{msg.trackingToken}</span>
                  </span>
                </div>
                <blockquote className="konva-quote text-sm text-[var(--konva-ink-secondary)] leading-relaxed">
                  {msg.body}
                </blockquote>
                <p className="text-[11px] text-[var(--konva-ink-muted)]">
                  Preference: {msg.deliveryPreference} · Auto-send authorized: Never
                </p>

                <KonvaTextField
                  value={replyDrafts[msg.id] ?? msg.selectedResponseText ?? ''}
                  onChange={(val) => setReplyDrafts((prev) => ({ ...prev, [msg.id]: val }))}
                  placeholder="Write an authorized response…"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateHidieApproval(
                        msg.id,
                        HidieApprovalStatus.APPROVED,
                        replyDrafts[msg.id] ?? msg.selectedResponseText,
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#082E2B] text-[#00E5A3] text-xs font-semibold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateHidieApproval(msg.id, HidieApprovalStatus.REJECTED)}
                    className="px-3 py-1.5 rounded-lg bg-[#380C1C] text-[#FF3B6B] text-xs font-semibold cursor-pointer"
                  >
                    Reject
                  </button>
                  {msg.verifiedWhatsappE164 &&
                    (replyDrafts[msg.id] || msg.selectedResponseText) && (
                      <button
                        type="button"
                        onClick={() =>
                          requestWhatsAppPreview({
                            senderUserId: state.currentUser?.id ?? 'me',
                            senderHandle: state.currentUser?.username ?? '@you',
                            recipientUserId: msg.senderUserId,
                            recipientLabel: msg.senderAlias,
                            verifiedRecipientWhatsappE164: msg.verifiedWhatsappE164!,
                            conversationId: msg.conversationId,
                            selectedMessageId: msg.id,
                            selectedMessageText:
                              replyDrafts[msg.id] || msg.selectedResponseText || '',
                            sourceType: WhatsAppDispatchSourceType.HIDIE_RESPONSE,
                            participantUserIds: [
                              state.currentUser?.id ?? 'me',
                              msg.recipientUserId,
                            ],
                            hidieMessageId: msg.id,
                            trackingToken: msg.trackingToken,
                          })
                        }
                        className="ml-auto px-3 py-1.5 rounded-lg bg-[#00E5A3]/15 border border-[#00E5A3]/40 text-[#00E5A3] text-xs font-semibold cursor-pointer"
                      >
                        {SEND_WHATSAPP_LABEL}
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}

        {(isGuest || tab === 'SUBMIT') && (
          <div className="flex flex-col gap-3">
            <KonvaTextField
              label="Anonymous display alias (optional)"
              value={submitAlias}
              onChange={setSubmitAlias}
              placeholder="Night Owl"
            />
            <KonvaTextField
              label="Your HIDIE message"
              multiline
              value={submitBody}
              onChange={setSubmitBody}
              placeholder="Ask a question or send an anonymous note…"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubmitPref(HidieDeliveryPreference.WHATSAPP)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer border ${
                  submitPref === HidieDeliveryPreference.WHATSAPP
                    ? 'border-[#00CFFF] bg-[#00CFFF]/15 text-[#00CFFF]'
                    : 'border-[var(--konva-border)] text-[var(--konva-ink-secondary)]'
                }`}
              >
                WhatsApp (Manual Send Only)
              </button>
              <button
                type="button"
                onClick={() => setSubmitPref(HidieDeliveryPreference.IN_APP)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer border ${
                  submitPref === HidieDeliveryPreference.IN_APP
                    ? 'border-[#00CFFF] bg-[#00CFFF]/15 text-[#00CFFF]'
                    : 'border-[var(--konva-border)] text-[var(--konva-ink-secondary)]'
                }`}
              >
                Tracking Page Only
              </button>
            </div>
            {submitPref === HidieDeliveryPreference.WHATSAPP && (
              <div className="flex flex-col gap-2">
                <KonvaTextField
                  label="Verified WhatsApp number (E.164)"
                  value={waNumber}
                  onChange={setWaNumber}
                  placeholder="+260971234567"
                />
                <p className="text-[11px] text-[var(--konva-ink-muted)] flex items-start gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--konva-cyan)] shrink-0 mt-0.5" />
                  Choosing WhatsApp NEVER automatically authorizes sending all messages. Only an explicitly confirmed single response can be dispatched.
                </p>
              </div>
            )}
            <KonvaPrimaryButton
              onClick={() => {
                if (
                  submitPref === HidieDeliveryPreference.WHATSAPP &&
                  !isValidE164PhoneNumber(waNumber)
                ) {
                  return;
                }
                const token = submitHidieMessage({
                  shareLinkId: state.hidieShareLinks[0]?.id ?? 'hl_1',
                  body: submitBody,
                  alias: submitAlias,
                  preference: submitPref,
                  whatsappE164:
                    submitPref === HidieDeliveryPreference.WHATSAPP ? waNumber : undefined,
                });
                if (token) setSubmitBody('');
              }}
            >
              Submit HIDIE Message
            </KonvaPrimaryButton>

            <div className="pt-3 border-t border-[var(--konva-divider)] flex flex-col gap-2">
              <h4 className="text-xs font-semibold text-[var(--konva-ink)]">
                Secure Tracking Records
              </h4>
              {state.hidieTrackingRecords.map((rec) => (
                <div
                  key={rec.trackingToken}
                  className="p-3 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-xs"
                >
                  <p className="font-semibold text-[var(--konva-cyan)]">
                    <span className="konva-code">{rec.trackingToken}</span> · {rec.approvalStatus}
                  </p>
                  <p className="text-[var(--konva-ink-secondary)] mt-0.5">{rec.promptExcerpt}</p>
                  {rec.authorizedResponseText && (
                    <p className="text-[#00E5A3] mt-1">Reply: {rec.authorizedResponseText}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!isGuest && tab === 'LINKS' && (
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <KonvaTextField
                value={linkTitle}
                onChange={setLinkTitle}
                placeholder="New anonymous link title…"
                className="flex-1"
              />
              <KonvaPrimaryButton
                onClick={() => {
                  if (linkTitle.trim()) {
                    createHidieShareLink(linkTitle);
                    setLinkTitle('');
                  }
                }}
              >
                Create
              </KonvaPrimaryButton>
            </div>
            {state.hidieShareLinks.map((link) => (
              <div
                key={link.id}
                className="p-3.5 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--konva-ink)] truncate">
                    {link.title}
                  </p>
                  <p className="text-xs text-[var(--konva-cyan)] truncate">{link.shareUrl}</p>
                </div>
                <Link2 className="w-4 h-4 text-[var(--konva-ink-muted)] shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </KonvaModal>
  );
}

export function WhatsAppConfirmationModal() {
  const { state, setState, confirmWhatsAppDispatch } = useKonvaStore();
  const preview = state.pendingWhatsAppPreview;
  if (!preview) return null;

  return (
    <KonvaModal
      open={Boolean(preview)}
      title="Confirm WhatsApp Message Delivery"
      subtitle="Explicit single-message authorization required"
      onClose={() => setState((s) => ({ ...s, pendingWhatsAppPreview: null }))}
    >
      <div className="flex flex-col gap-4">
        <div className="p-3.5 rounded-xl bg-[#2F230A] border border-[#FFB800]/40 text-xs text-[#FFB800] leading-relaxed">
          Only the single selected message below will be sent to the verified WhatsApp number. Comments, replies, bulk threads, other users&apos; messages, and private notifications are never forwarded.
        </div>
        <div className="p-4 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-sm">
          <p className="text-xs text-[var(--konva-ink-muted)] mb-1">
            Recipient: <strong className="text-[var(--konva-ink)]">{preview.verifiedRecipientWhatsappE164}</strong>
          </p>
          <p className="text-[var(--konva-ink)]">{preview.selectedMessageText}</p>
        </div>
        <div className="flex justify-end gap-2">
          <KonvaSecondaryButton
            onClick={() => setState((s) => ({ ...s, pendingWhatsAppPreview: null }))}
          >
            Cancel
          </KonvaSecondaryButton>
          <KonvaPrimaryButton onClick={() => confirmWhatsAppDispatch()}>
            <CheckCircle2 className="w-4 h-4" />
            Confirm &amp; Send
          </KonvaPrimaryButton>
        </div>
      </div>
    </KonvaModal>
  );
}

export function HidieGuestEntryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { enterHidieGuest } = useKonvaStore();
  const [phone, setPhone] = useState('+260971234567');
  const [alias, setAlias] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <KonvaModal
      open={open}
      title="HIDIE WhatsApp Guest Access"
      subtitle="Submit HIDIE messages, read public posts, and track authorized replies."
      onClose={onClose}
    >
      <div className="flex flex-col gap-3">
        <p className="text-xs text-[var(--konva-ink-secondary)] leading-relaxed">
          Choosing WhatsApp never auto-sends messages. Comments, inbox, registered conversations, and private profiles require a full KONVA account.
        </p>
        <KonvaTextField
          label="Verified WhatsApp number (E.164)"
          value={phone}
          onChange={(v) => {
            setPhone(v);
            setError(null);
          }}
          placeholder="+260971234567"
          error={error}
        />
        <KonvaTextField
          label="Guest display alias (optional)"
          value={alias}
          onChange={setAlias}
          placeholder="Anonymous Whisper"
        />
        <KonvaPrimaryButton
          onClick={() => {
            if (!isValidE164PhoneNumber(phone)) {
              setError('Enter a valid E.164 number starting with + (e.g. +260971234567).');
              return;
            }
            enterHidieGuest(phone.trim(), alias);
            onClose();
          }}
        >
          Enter Guest Mode
        </KonvaPrimaryButton>
      </div>
    </KonvaModal>
  );
}
