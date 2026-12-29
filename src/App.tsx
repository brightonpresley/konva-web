import React, { useState } from 'react';
import {
  Bell,
  Home,
  Lock,
  MailQuestion,
  MessageCircle,
  Moon,
  PlayCircle,
  Plus,
  Search,
  Sun,
  User,
} from 'lucide-react';
import {
  AppScreen,
  DashboardTab,
  HidieSessionRole,
  KonvaThemeMode,
} from './types/konva';
import { KonvaLegalDocType } from './lib/legal';
import { KonvaStoreProvider, useKonvaStore } from './state/KonvaStore';
import { KonvaBrandLockup } from './components/ui/KonvaPrimitives';
import {
  KonvaFeedSkeleton,
  KonvaPageTransition,
  KonvaToast,
} from './components/ui/KonvaMotion';
import {
  KonvaLandingView,
  KonvaLoginView,
  KonvaOnboardingView,
  KonvaRegistrationView,
  KonvaSplashView,
  PrestechOpeningView,
} from './components/screens/IntroAndAuthScreens';
import { FeedScreen } from './components/screens/FeedScreen';
import { ReelsScreen, SearchDiscoveryScreen } from './components/screens/ReelsAndSearchScreens';
import {
  HidieGuestEntryModal,
  HidieHubModal,
  MessagingScreen,
  WhatsAppConfirmationModal,
} from './components/screens/MessagesAndHidieScreens';
import { LiveScreen, PlugScreen } from './components/screens/PlugAndLiveScreens';
import { ProfileScreen } from './components/screens/ProfileAndSettingsScreens';
import {
  CreateSheetModal,
  InspectedProfileModal,
  LegalDocumentModal,
  NotificationsModal,
  PostComposerModal,
} from './components/screens/AppModals';

const NAV_ITEMS = [
  { tab: DashboardTab.FEED, label: 'Home', icon: Home },
  { tab: DashboardTab.REELS, label: 'Reels', icon: PlayCircle },
  { tab: DashboardTab.PLUG, label: 'Plug', icon: Lock },
  { tab: DashboardTab.SEARCH, label: 'Search', icon: Search },
  { tab: DashboardTab.PROFILE, label: 'Profile', icon: User },
];

function KonvaAppContent() {
  const { state, setState, selectTab, toggleTheme, signOut, authLoading, resetToast } =
    useKonvaStore();
  const [legalDoc, setLegalDoc] = useState<KonvaLegalDocType | null>(null);
  const [showGuestModal, setShowGuestModal] = useState(false);

  const isGuest = state.sessionRole === HidieSessionRole.HIDIE_WHATSAPP_GUEST;
  const unreadNotifs = isGuest ? 0 : state.notifications.filter((n) => n.unread).length;
  const unreadMsgs = isGuest ? 0 : state.threads.reduce((sum, t) => sum + t.unreadCount, 0);
  const activeNavIndex = NAV_ITEMS.findIndex((i) => i.tab === state.selectedTab);

  // Skeleton shimmer during Supabase session bootstrap
  if (authLoading) {
    return <KonvaFeedSkeleton />;
  }

  if (state.currentScreen === AppScreen.PRESTECH_INTRO) {
    return (
      <KonvaPageTransition transitionKey="prestech">
        <PrestechOpeningView />
      </KonvaPageTransition>
    );
  }
  if (state.currentScreen === AppScreen.SPLASH) {
    return (
      <KonvaPageTransition transitionKey="splash">
        <KonvaSplashView />
      </KonvaPageTransition>
    );
  }
  if (state.currentScreen === AppScreen.ONBOARDING) {
    return (
      <KonvaPageTransition transitionKey="onboarding">
        <KonvaOnboardingView />
      </KonvaPageTransition>
    );
  }
  if (state.currentScreen === AppScreen.LANDING) {
    return (
      <KonvaPageTransition transitionKey="landing">
        <KonvaLandingView
          onOpenLegal={setLegalDoc}
          onOpenGuestDialog={() => setShowGuestModal(true)}
        />
        <LegalDocumentModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
        <HidieGuestEntryModal open={showGuestModal} onClose={() => setShowGuestModal(false)} />
        <KonvaToast
          message={state.toastMessage}
          onDismiss={resetToast}
          className="bottom-6"
        />
      </KonvaPageTransition>
    );
  }
  if (state.currentScreen === AppScreen.LOGIN) {
    return (
      <KonvaPageTransition transitionKey="login">
        <KonvaLoginView />
        <KonvaToast
          message={state.toastMessage}
          onDismiss={resetToast}
          className="bottom-6"
        />
      </KonvaPageTransition>
    );
  }
  if (state.currentScreen === AppScreen.REGISTRATION) {
    return (
      <KonvaPageTransition transitionKey="registration">
        <KonvaRegistrationView />
        <KonvaToast
          message={state.toastMessage}
          onDismiss={resetToast}
          className="bottom-6"
        />
      </KonvaPageTransition>
    );
  }

  // Restricted HIDIE WhatsApp Guest Shell
  if (isGuest) {
    return (
      <div className="min-h-screen bg-[var(--konva-canvas)] text-[var(--konva-ink)] flex flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 h-14 px-4 bg-[var(--konva-canvas)]/88 backdrop-blur-xl shadow-[0_6px_24px_-14px_rgba(133,0,255,0.22)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <KonvaBrandLockup logoSize={28} />
            <span className="text-[11px] text-[var(--konva-cyan)] font-semibold whitespace-nowrap">
              WhatsApp Guest
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, showHidieHub: true }))}
              className="konva-btn-press px-3.5 py-2 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-cyan)]/40 text-xs font-semibold text-[var(--konva-cyan)] cursor-pointer whitespace-nowrap shrink-0"
            >
              Submit HIDIE
            </button>
            <button
              type="button"
              onClick={signOut}
              style={{ backgroundImage: 'var(--konva-grad-primary)' }}
              className="konva-btn-press konva-shadow-magenta px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              Register
            </button>
          </div>
        </header>
        <div className="max-w-3xl mx-auto px-4 pt-4 w-full">
          <div className="rounded-2xl konva-glass p-3.5 text-xs text-[var(--konva-ink-secondary)] leading-relaxed">
            Guest Mode (
            <span className="konva-code text-[var(--konva-cyan)]">{state.guestWhatsappE164}</span>
            ): Read public posts, submit anonymous HIDIE messages, and track authorized replies.
            Comments, inbox, registered conversations &amp; private profiles require a KONVA
            account.
          </div>
        </div>
        <KonvaPageTransition transitionKey="guest-feed">
          <FeedScreen />
        </KonvaPageTransition>
        <HidieHubModal
          open={state.showHidieHub}
          onClose={() => setState((s) => ({ ...s, showHidieHub: false }))}
        />
        <KonvaToast
          message={state.toastMessage}
          onDismiss={resetToast}
          className="bottom-6"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--konva-canvas)] text-[var(--konva-ink)] flex flex-col overflow-x-clip">
      {/* Top App Bar — reduced borders, soft tinted shadow */}
      <header className="sticky top-0 z-30 h-14 px-4 lg:px-6 bg-[var(--konva-canvas)]/88 backdrop-blur-xl shadow-[0_8px_28px_-18px_rgba(133,0,255,0.28)] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => selectTab(DashboardTab.FEED)}
          className="konva-btn-press cursor-pointer shrink-0 rounded-xl"
        >
          <KonvaBrandLockup logoSize={28} />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-nowrap">
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showCreateSheet: true }))}
            aria-label="Create"
            className="konva-btn-press min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] text-[var(--konva-gold-bright)] hover:bg-[var(--konva-soft)] hover:shadow-[var(--konva-shadow-gold)] cursor-pointer shrink-0"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showHidieHub: true }))}
            aria-label="HIDIE Inbox"
            className="konva-btn-press min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] text-[var(--konva-cyan)] hover:bg-[var(--konva-soft)] hover:shadow-[var(--konva-shadow-cyan)] cursor-pointer shrink-0"
          >
            <MailQuestion className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showNotificationsSheet: true }))}
            aria-label="Notifications"
            className="konva-btn-press relative min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer shrink-0"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifs > 0 && (
              <span className="konva-code absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F000D8] text-[10px] font-bold text-white flex items-center justify-center shadow-[0_2px_10px_rgba(240,0,216,0.55)]">
                {unreadNotifs}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => selectTab(DashboardTab.MESSAGES)}
            aria-label="Messages"
            className={`konva-btn-press relative min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center cursor-pointer shrink-0 ${
              state.selectedTab === DashboardTab.MESSAGES
                ? 'bg-[var(--konva-soft)] text-[var(--konva-gold-bright)] shadow-[var(--konva-shadow-gold)]'
                : 'bg-[var(--konva-elevated)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)]'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
            {unreadMsgs > 0 && (
              <span className="konva-code absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F000D8] text-[10px] font-bold text-white flex items-center justify-center shadow-[0_2px_10px_rgba(240,0,216,0.55)]">
                {unreadMsgs}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="konva-btn-press min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer shrink-0"
          >
            {state.settings.themeMode === KonvaThemeMode.DARK ? (
              <Sun className="w-4 h-4 text-[#E5C675]" />
            ) : (
              <Moon className="w-4 h-4 text-[#3C4363]" />
            )}
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-w-0">
        {/* Desktop Navigation Rail with smooth gliding active indicator */}
        <aside className="hidden lg:flex flex-col w-24 py-5 px-2.5 bg-[var(--konva-surface)]/80 backdrop-blur-md shrink-0 sticky top-14 h-[calc(100vh-56px)]">
          <div className="relative flex flex-col gap-1.5">
            {activeNavIndex >= 0 && (
              <span
                aria-hidden="true"
                className="konva-nav-indicator pointer-events-none absolute left-0 right-0 h-[62px] rounded-xl bg-[var(--konva-soft)] shadow-[0_6px_20px_-8px_rgba(133,0,255,0.38)]"
                style={{
                  transform: `translate3d(0, ${activeNavIndex * 68}px, 0)`,
                }}
              >
                <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-gradient-to-b from-[#F000D8] via-[#8500FF] to-[#00CFFF]" />
              </span>
            )}
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = state.selectedTab === item.tab;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => selectTab(item.tab)}
                  aria-current={active ? 'page' : undefined}
                  className={`konva-btn-press relative z-10 flex flex-col items-center justify-center gap-1 h-[62px] rounded-xl text-[11px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'text-[var(--konva-gold-bright)]'
                      : 'text-[var(--konva-ink-muted)] hover:text-[var(--konva-ink)]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content with smooth page transitions */}
        <main className="flex-1 min-w-0">
          <KonvaPageTransition transitionKey={state.selectedTab}>
            {state.selectedTab === DashboardTab.FEED && <FeedScreen />}
            {state.selectedTab === DashboardTab.REELS && <ReelsScreen />}
            {state.selectedTab === DashboardTab.PLUG && <PlugScreen />}
            {state.selectedTab === DashboardTab.SEARCH && <SearchDiscoveryScreen />}
            {state.selectedTab === DashboardTab.LIVE && <LiveScreen />}
            {state.selectedTab === DashboardTab.MESSAGES && <MessagingScreen />}
            {state.selectedTab === DashboardTab.PROFILE && (
              <ProfileScreen onOpenLegal={setLegalDoc} />
            )}
          </KonvaPageTransition>
        </main>
      </div>

      {/* Mobile Floating Bottom Nav Bar with gliding active indicator */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-3xl konva-glass border border-[var(--konva-gold)]/28 px-2 py-1.5 konva-shadow-modal"
      >
        <div className="relative grid grid-cols-5">
          {activeNavIndex >= 0 && (
            <span
              aria-hidden="true"
              className="konva-nav-indicator pointer-events-none absolute top-0 bottom-0 left-0 w-1/5 rounded-2xl bg-[var(--konva-soft)] shadow-[0_4px_14px_-4px_rgba(133,0,255,0.4)]"
              style={{
                transform: `translate3d(${activeNavIndex * 100}%, 0, 0)`,
              }}
            />
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.selectedTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => selectTab(item.tab)}
                aria-current={active ? 'page' : undefined}
                className={`konva-btn-press relative z-10 flex flex-col items-center justify-center min-h-[48px] rounded-2xl text-[11px] cursor-pointer transition-colors ${
                  active
                    ? 'text-[var(--konva-gold-bright)] font-semibold'
                    : 'text-[var(--konva-ink-muted)] font-medium'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <CreateSheetModal />
      <PostComposerModal />
      <NotificationsModal />
      <HidieHubModal
        open={state.showHidieHub}
        onClose={() => setState((s) => ({ ...s, showHidieHub: false }))}
      />
      <WhatsAppConfirmationModal />
      <LegalDocumentModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
      <InspectedProfileModal />

      {/* Sliding Toast */}
      <KonvaToast
        message={state.toastMessage}
        onDismiss={resetToast}
        className="bottom-20 lg:bottom-6"
      />
    </div>
  );
}

export default function App() {
  return (
    <KonvaStoreProvider>
      <KonvaAppContent />
    </KonvaStoreProvider>
  );
}
