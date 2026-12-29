# KONVA — System Architecture

## 1. Architectural Pattern Overview

The existing Android codebase follows a **Single-Activity MVVM + Domain Coordinator** pattern in Jetpack Compose, backed by a **partial local Room persistence layer** and **declarative interface contracts** intended for an external backend:

1. **Entry & UI Shell (`MainActivity`, `ui/screens/*`, `ui/login/*`, `ui/components/*`)**
   - `MainActivity.kt` hosts `KonvaTheme` and `KonvaAppRoot`.
   - Screen transitions use `AnimatedContent` driven by `KonvaAppViewModel.uiState.currentScreen` (`AppScreen`) and `activeTab` (`DashboardTab`).
   - `KonvaAppShell` (`KonvaNavigation.kt`) adapts between `NavigationBar` (`< 600.dp`) and `NavigationRail` (`>= 600.dp`).
2. **State & Coordinator Layer (`ui/state/*`)**
   - `KonvaAppViewModel` owns the central `MutableStateFlow<KonvaAppUiState>` and delegates specialized domains to:
     - `KonvaSocialCoordinator` (`KonvaSocialActions.kt`): Feed posts, stories, comments, bookmarks, follows, privacy approvals, blocking, profile editing, settings, reports.
     - `KonvaMessagingMonetizationCoordinator` (`KonvaMessagingMonetizationActions.kt`): Ephemeral messaging, 12h expiry sweep/extension, chat lock/PIN, wallpapers, voice notes, 18+ age gate, creator studio, K10/K30/donation/live-gift transactions, and offline sync queue flushes.
   - `LoginViewModel` (`ui/login/LoginScreen.kt`) manages form-level state separately for the unified login screen and delegates final session confirmation back to `KonvaAppViewModel`.
3. **Local Data & Hardware Services (`data/*`)**
   - **Room (`KonvaRoomDatabase`):** Stores offline outbox messages, conversation metadata, wallpapers, and cached profiles in `konva_hybrid.db`.
   - **Keystore (`ChatLockKeystoreManager`):** Hashes chat PINs with PBKDF2 and encrypts with AES-256-GCM via Android Keystore (`konva_chat_locks` `SharedPreferences`).
   - **Session Prefs (`SharedPreferences("konva_app_prefs")`):** Persists onboarding flag and basic active user profile fields across cold starts.
   - **Media (`VoiceNoteManager`):** Wraps `MediaRecorder` and `MediaPlayer` for `.m4a` voice notes in `filesDir/voice_notes`.
   - **Commission Engine (`KonvaCommissionCalculator`):** Pure deterministic integer-ngwee split calculator (`10%` platform / `90%` creator).
4. **Declared External Architecture (Not Connected in Workspace)**
   - `KonvaBackendContracts.kt`, `API_CONFIGURATION_GUIDE.md`, `firebase-blueprint.json`, and `firestore.rules` define REST endpoints (`api.konva.app`), an isolated Admin Portal (`admin.konva.app`), Firebase Auth/Firestore/App Check, Supabase Media Buckets, and WebRTC signaling.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Android["Android Application (Present & Active on Disk)"]
        UI["Jetpack Compose UI Layer\nMainActivity, Onboarding, Landing, Login, Registration,\nFeed, Stories, Live, Messages, Plug 18+, Profile/Settings"]
        VM["State & Coordinators\nKonvaAppViewModel + LoginViewModel\nKonvaSocialCoordinator + KonvaMessagingMonetizationCoordinator"]
        FIN["Finance & Validation\nKonvaCommissionCalculator (ZMW Ngwee)\nKonvaCountryCatalog (libphonenumber)\nPasswordComplexityValidator"]
        SEC["Local Security & Media\nChatLockKeystoreManager (PBKDF2 + AES-GCM)\nVoiceNoteManager (MediaRecorder/Player)\nPhoto Picker + FileProvider + SMS Receiver"]
        SYNC["Sync & Session Storage\nKonvaHybridSyncRepository\nSharedPreferences (konva_app_prefs, konva_chat_locks)"]
        ROOM[("Room SQLite\nkonva_hybrid.db v2\n7 Tables")]

        UI --> VM
        VM --> FIN
        VM --> SEC
        VM --> SYNC
        SYNC --> ROOM
    end

    subgraph Contracts["Declarative Interfaces & Schemas (On Disk, Unwired)"]
        BC["KonvaBackendContracts.kt\nKonvaOfflineSyncGateway\nAgeAssuranceProvider"]
        FS_BP["firebase-blueprint.json\n& firestore.rules"]
        API_GUIDE["API_CONFIGURATION_GUIDE.md\n& .env.example"]
    end

    subgraph External["External / Planned Services (NOT Present in Workspace)"]
        FA["Firebase Auth + Google Credential Manager\n& Firebase App Check"]
        FS[("Cloud Firestore\n13+ Collections")]
        FCM["Firebase Cloud Messaging (FCM)"]
        NEST["KONVA NestJS API\nhttps://api.konva.app/api/v1/*"]
        PAY["Zambian Payment Rails\nMTN MoMo, Airtel Money,\nZamtel, Bank, Card Gateway"]
        SUPA["Supabase Storage\nSigned Media & Voice Buckets"]
        RTC["WebRTC Signaling & TURN\nLive Video & Calls"]
        ADMIN["Isolated Admin Web Portal\nhttps://admin.konva.app"]
    end

    SYNC -. "Stubbed DefaultGateway\n(No HTTP / SDK Client)" .-> BC
    VM -. "Requires Firebase Setup" .-> FA
    BC -. "Planned REST Calls" .-> NEST
    NEST -. "Planned Webhooks" .-> PAY
    SEC -. "Planned Signed Uploads" .-> SUPA
    UI -. "Synthetic Room IDs Only" .-> RTC
    FA -.-> FS
    ADMIN -. "Custom Claims + Audit Logs" .-> FS
    ADMIN -.-> NEST
    NEST -. "Planned Push" .-> FCM
    FS_BP -. "Defines Schema For" .-> FS
```

---

## 3. Information Flow Walkthroughs

### 3.1 Implemented Local Flow (Message Send & Offline Outbox)
1. User enters text or records a `.m4a` voice note in `MessagingScreen.kt`.
2. `KonvaAppViewModel.sendMessage()` routes to `KonvaMessagingMonetizationCoordinator`.
3. Message is appended to in-memory `KonvaAppUiState.threads` (`StateFlow`) with a 12-hour `expiresAtEpochMs` (`+ 43_200_000 ms`).
4. `KonvaHybridSyncRepository.sendOrQueueMessage()` writes a `LocalMessageEntity` (`pendingSync = true`) and `LocalConversationEntity` into `konva_hybrid.db`.
5. `flushOutbox()` passes queued messages to `KonvaOfflineSyncGateway` (currently defaults to `KonvaOfflineSyncGateway.Default`, which immediately returns `KonvaSyncResult.Success` in memory without network I/O) and marks `pendingSync = false`.
6. **Limitation:** On app restart, `KonvaAppViewModel` restores only basic profile fields from `konva_app_prefs`; it does **not** reload messages or threads from `konva_hybrid.db`.

### 3.2 Intended Cloud Flow (Documented Target State — Currently Inactive)
1. Client authenticates via Firebase Auth + Google Credential Manager and attaches an App Check token.
2. Social content reads/writes sync with Firestore collections governed by `firestore.rules`.
3. Private media selects/captures generate signed upload URLs from the backend to Supabase Storage (`media_uploads`, `voice_notes`, `creator_drops`).
4. Monetization payments submit a transaction to NestJS (`/api/v1/payments/*`), wait for MoMo/Card webhook settlement, and write immutable `financialLedger` records server-side (`allow create, update, delete: if false` in `firestore.rules`).
5. Moderation, bans, creator verification, and payouts execute exclusively on `https://admin.konva.app`.
