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
  const { state, setState, selectTab, toggleTheme, signOut } = useKonvaStore();
  const [legalDoc, setLegalDoc] = useState<KonvaLegalDocType | null>(null);
  const [showGuestModal, setShowGuestModal] = useState(false);

  const isGuest = state.sessionRole === HidieSessionRole.HIDIE_WHATSAPP_GUEST;
  const unreadNotifs = isGuest ? 0 : state.notifications.filter((n) => n.unread).length;
  const unreadMsgs = isGuest ? 0 : state.threads.reduce((sum, t) => sum + t.unreadCount, 0);

  if (state.currentScreen === AppScreen.PRESTECH_INTRO) {
    return <PrestechOpeningView />;
  }
  if (state.currentScreen === AppScreen.SPLASH) {
    return <KonvaSplashView />;
  }
  if (state.currentScreen === AppScreen.ONBOARDING) {
    return <KonvaOnboardingView />;
  }
  if (state.currentScreen === AppScreen.LANDING) {
    return (
      <>
        <KonvaLandingView
          onOpenLegal={setLegalDoc}
          onOpenGuestDialog={() => setShowGuestModal(true)}
        />
        <LegalDocumentModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
        <HidieGuestEntryModal open={showGuestModal} onClose={() => setShowGuestModal(false)} />
      </>
    );
  }
  if (state.currentScreen === AppScreen.LOGIN) {
    return <KonvaLoginView />;
  }
  if (state.currentScreen === AppScreen.REGISTRATION) {
    return <KonvaRegistrationView />;
  }

  // Restricted HIDIE WhatsApp Guest Shell
  if (isGuest) {
    return (
      <div className="min-h-screen bg-[var(--konva-canvas)] text-[var(--konva-ink)] flex flex-col">
        <header className="sticky top-0 z-30 h-14 px-4 border-b border-[var(--konva-divider)] bg-[var(--konva-canvas)]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <KonvaBrandLockup logoSize={28} />
            <span className="text-xs text-[var(--konva-cyan)] font-medium">
              WhatsApp Guest
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, showHidieHub: true }))}
              className="px-3.5 py-2 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-cyan)]/40 text-xs font-semibold text-[var(--konva-cyan)] cursor-pointer whitespace-nowrap"
            >
              Submit HIDIE
            </button>
            <button
              type="button"
              onClick={signOut}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#F000D8] to-[#8500FF] text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              Register
            </button>
          </div>
        </header>
        <div className="max-w-3xl mx-auto px-4 pt-4 w-full">
          <div className="rounded-xl bg-[var(--konva-surface)] border border-[var(--konva-cyan)]/40 p-3.5 text-xs text-[var(--konva-ink-secondary)]">
            Guest Mode ({state.guestWhatsappE164}): Read public posts, submit HIDIE messages, and track authorized replies. Comments, inbox, registered conversations &amp; private profiles require a KONVA account.
          </div>
        </div>
        <FeedScreen />
        <HidieHubModal
          open={state.showHidieHub}
          onClose={() => setState((s) => ({ ...s, showHidieHub: false }))}
        />
        {state.toastMessage && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-gold)]/50 text-xs font-medium text-[var(--konva-ink)] shadow-xl">
            {state.toastMessage}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--konva-canvas)] text-[var(--konva-ink)] flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 h-14 px-4 lg:px-6 border-b border-[var(--konva-divider)] bg-[var(--konva-canvas)]/92 backdrop-blur-md flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => selectTab(DashboardTab.FEED)}
          className="cursor-pointer shrink-0"
        >
          <KonvaBrandLockup logoSize={28} />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showCreateSheet: true }))}
            aria-label="Create"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-[var(--konva-gold-bright)] hover:bg-[var(--konva-soft)] cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showHidieHub: true }))}
            aria-label="HIDIE Inbox"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-[var(--konva-cyan)] hover:bg-[var(--konva-soft)] cursor-pointer"
          >
            <MailQuestion className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showNotificationsSheet: true }))}
            aria-label="Notifications"
            className="relative min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifs > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F000D8] text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                {unreadNotifs}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => selectTab(DashboardTab.MESSAGES)}
            aria-label="Messages"
            className="relative min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            {unreadMsgs > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F000D8] text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                {unreadMsgs}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center bg-[var(--konva-elevated)] border border-[var(--konva-border)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer"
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
        {/* Desktop Navigation Rail */}
        <aside className="hidden lg:flex flex-col gap-1.5 w-24 py-5 px-2.5 border-r border-[var(--konva-divider)] bg-[var(--konva-surface)] shrink-0 sticky top-14 h-[calc(100vh-56px)]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.selectedTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => selectTab(item.tab)}
                className={`flex flex-col items-center justify-center gap-1 py-3 rounded-xl text-[11px] font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--konva-soft)] text-[var(--konva-gold-bright)]'
                    : 'text-[var(--konva-ink-muted)] hover:text-[var(--konva-ink)] hover:bg-[var(--konva-elevated)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {state.selectedTab === DashboardTab.FEED && <FeedScreen />}
          {state.selectedTab === DashboardTab.REELS && <ReelsScreen />}
          {state.selectedTab === DashboardTab.PLUG && <PlugScreen />}
          {state.selectedTab === DashboardTab.SEARCH && <SearchDiscoveryScreen />}
          {state.selectedTab === DashboardTab.LIVE && <LiveScreen />}
          {state.selectedTab === DashboardTab.MESSAGES && <MessagingScreen />}
          {state.selectedTab === DashboardTab.PROFILE && (
            <ProfileScreen onOpenLegal={setLegalDoc} />
          )}
        </main>
      </div>

      {/* Mobile Floating Bottom Nav Bar */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-3xl bg-[var(--konva-surface)]/95 backdrop-blur-md border border-[var(--konva-gold)]/40 px-2 py-1.5 shadow-2xl"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.selectedTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => selectTab(item.tab)}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-2xl text-[10px] font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--konva-soft)] text-[var(--konva-gold-bright)] font-semibold'
                    : 'text-[var(--konva-ink-muted)]'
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

      {state.toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[var(--konva-elevated)] border border-[var(--konva-gold)]/60 text-xs font-medium text-[var(--konva-ink)] shadow-xl max-w-[90vw] text-center"
        >
          {state.toastMessage}
        </div>
      )}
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
