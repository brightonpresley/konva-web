# KONVA — Complete Feature Inventory

**Status Rubric (Strict Evidence Standard):**
1. `1. Fully implemented.` — End-to-end complete UI, logic, persistence, and integration verified on disk.
2. `2. Partially implemented.` — Working client UI/logic exists, but lacks backend persistence, network integration, or full wiring.
3. `3. Planned but not implemented.` — Stub, placeholder UI, or doc/schema-only specification with no execution engine.
4. `4. Broken or requires investigation.` — Present in code with verified functional defect, security bypass, or broken rule/hydration.
5. `5. Unable to verify.` — Code resides in external/missing repositories (`backend/`, `web/`, `admin-portal/`) unavailable in this workspace.

---

## 1. Onboarding & Authentication Features

### 1.1 Splash Screen & First-Run Routing
- **Purpose:** Display brand identity (`1350ms`) and route based on session/onboarding state.
- **UX:** Animated glowing brand card transitions to Onboarding, Landing, or Dashboard.
- **Frontend:** `SplashAndLandingScreens.kt` (`KonvaSplashScreen`), `MainActivity.kt`.
- **Backend / DB / APIs:** `SharedPreferences("konva_app_prefs")` (`onboarding_completed`, `session_uid`).
- **Status:** `1. Fully implemented.` *(for local session/onboarding state; see Profile Hydration limitation in Session Restore)*.
- **Limitations:** Restored `KonvaUser` drops `isAgeVerified18Plus`, `isCreatorAccount`, `bio`, `avatarUri`, `coverPhotoUri` (`KonvaAppViewModel.restoreSession`).

### 1.2 Interactive Onboarding Carousel (4 Slides)
- **Purpose:** Introduce KONVA community, messaging privacy (`12h`), and Plug `18+`.
- **UX:** 4 swipe/button slides with Back, Skip, progress pills, and `BackHandler`.
- **Frontend:** `OnboardingScreen.kt`, `KonvaAuthBackdrop.kt`.
- **Backend / DB / APIs:** `konva_app_prefs` (`onboarding_completed`).
- **Status:** `1. Fully implemented.`

### 1.3 Brand Landing Page
- **Purpose:** Entry point to Sign In, Create Account, or Google Sign-In with Legal docs modal.
- **UX:** Portrait backdrop, floating dark obsidian glass card, Terms/Privacy dialogs.
- **Frontend:** `SplashAndLandingScreens.kt` (`KonvaLandingScreen`), `KonvaAuthBackdrop.kt`.
- **Status:** `1. Fully implemented.` *(Google button routes to placeholder snackbar—tracked separately).*

### 1.4 Unified Login (`Email`, `@username`, or `E.164 Phone`)
- **Purpose:** Single form supporting any identifier format.
- **UX:** Identifier classification badge, password visibility toggle, inline validation errors, Forgot Password link.
- **Frontend:** `ui/login/LoginScreen.kt` (`LoginRoute`, `LoginViewModel`), `LoginIdentifierResolver.kt`, `PasswordComplexityValidator.kt`.
- **Backend / DB / APIs:** `KonvaAppViewModel.validateSignInAttempt` & `signInUser`; `libphonenumber`.
- **Status:** `4. Broken or requires investigation.` *(UI & resolver work cleanly, **but `signInUser` creates a synthetic `KonvaUser` and logs in ANY non-banned identifier with ANY syntactically valid password without checking credentials**)*.

### 1.5 Two-Step Registration, DOB `>= 13`, SMS Retriever & Email Verify
- **Purpose:** Register new account with strict password policy, minimum age (`13+`), E.164 phone, OTP & email check.
- **UX:** Step 1 details + password strength meter -> Step 2 6-box OTP (with `45s` cooldown + SMS auto-fill receiver) + email confirmation checkbox.
- **Frontend:** `RegistrationScreen.kt`, `KonvaInputs.kt` (`KonvaPhoneField`, `KonvaOtpField`), `PasswordStrengthIndicator.kt`.
- **Backend / DB / APIs:** `KonvaAppViewModel`, `libphonenumber`, Android `SMS_RETRIEVED` `BroadcastReceiver`, `Room.saveProfile()`, `konva_app_prefs`.
- **Status:** `2. Partially implemented.`
- **Limitations:** No SMS or verification email is sent; any 6 digits pass OTP; checkbox self-attests email; password is discarded and never persisted.

### 1.6 Password Recovery Wizard
- **Purpose:** Recover account access via identifier + OTP + new password.
- **UX:** 4-stage wizard (`REQUEST_IDENTIFIER` -> `VERIFY_OTP` -> `RESET_PASSWORD` -> `COMPLETED`).
- **Frontend:** `ui/login/PasswordRecoveryScreen.kt`.
- **Status:** `2. Partially implemented.`
- **Limitations:** Local UI state only; accepts any 6-digit code and updates zero stored credentials.

### 1.7 Google Sign-In (`Continue with Google`)
- **Purpose:** Federated OAuth login via Jetpack Credential Manager + Firebase Auth.
- **UX:** Styled button triggers informative snackbar (`R.string.google_signin_requires_firebase`).
- **Frontend:** `SplashAndLandingScreens.kt`, `LoginScreen.kt`, `KonvaButtons.kt`.
- **Backend / DB / APIs:** `androidx.credentials` & `firebase-auth` commented out in `app/build.gradle.kts`; `google-services.json` absent.
- **Status:** `3. Planned but not implemented.`

---

## 2. Social & Community Features

### 2.1 Community Feed (Posts, Carousel, Likes, Comments, Bookmarks, Edit/Delete)
- **Purpose:** Multi-media social feed with interactive engagement.
- **UX:** Feed cards with single image or `HorizontalPager` carousel, hashtags, pulse likes, comments modal, saved filter, author edit/delete dialogs.
- **Frontend:** `DashboardCommunityScreen.kt`, `KonvaCards.kt` (`KonvaPostCard`), `KonvaMediaControls.kt`.
- **Backend / DB / APIs:** `KonvaSocialCoordinator` (in-memory `uiState.posts`), Firestore `/posts` blueprint (unwired).
- **Status:** `2. Partially implemented.` *(Full interactive local CRUD; volatile in-memory state resets on app restart; local keyword-only moderation check).*

### 2.2 Anonymous Posting (`Anon #XXXX`)
- **Purpose:** Let users post anonymously while preserving underlying `authorId` for safety enforcement.
- **UX:** Anonymous toggle chip in composer; displays `Anon #XXXX` and hidden avatar in feed.
- **Frontend:** `DashboardCommunityScreen.kt`, `KonvaStateHelpers.kt` (`generateAnonymousAlias`).
- **Backend / DB / APIs:** `KonvaSocialCoordinator.createPost` stores `authorId` alongside `isAnonymous = true`.
- **Status:** `2. Partially implemented.` *(Works locally in memory; no Firestore server validation).*

### 2.3 24-Hour Ephemeral Stories
- **Purpose:** Share photo/video/text stories expiring in 24 hours.
- **UX:** Horizontal avatar ring strip (`KonvaStoriesStrip`), composer dialog, full-screen viewer modal.
- **Frontend:** `StoriesComponents.kt`.
- **Backend / DB / APIs:** `KonvaSocialCoordinator` (in-memory `uiState.stories`), Firestore `/stories` blueprint (unwired).
- **Status:** `2. Partially implemented.` *(In-memory only; no background server TTL).*

### 2.4 Follow, Private Account Approvals & User Blocking
- **Purpose:** Follow creators/peers, approve pending follow requests when account is private, and block abusive users.
- **UX:** Follow pills on posts & Plug cards; approve/decline list in Profile; unblock list in Settings.
- **Frontend:** `KonvaCards.kt`, `AdminAndProfileScreens.kt`, `ProfileSettingsScreens.kt`.
- **Backend / DB / APIs:** `KonvaSocialCoordinator`, `blockedUserIds` / `followingUserIds` in memory; `firestore.rules` `/follows` + `/blocks` (missing match rule).
- **Status:** `2. Partially implemented.` *(In-memory only; `blockedUserIds` not persisted across restarts; `LiveDiscoveryScreen` reads wrong flag for `isFollowingCreator`).*

---

## 3. Messaging & Ephemeral Privacy Features

### 3.1 Ephemeral Direct Messaging & 12-Hour Auto-Delete Window
- **Purpose:** Direct chats that automatically wipe after 12 hours (`43,200,000 ms`).
- **UX:** Searchable thread list, countdown banner, auto-purge expired threads/messages, `11h` expiry warning notification.
- **Frontend:** `MessagingScreen.kt`, `KonvaCards.kt` (`KonvaChatBubble`).
- **Backend / DB / APIs:** `KonvaMessagingMonetizationCoordinator`, Room `local_conversations` & `local_messages`, `KonvaHybridSyncRepository`.
- **Status:** `4. Broken or requires investigation.` *(Send/enqueue writes to Room, **but `KonvaAppViewModel` never hydrates `threads`/`messages` back from Room on cold start**, so newly sent messages disappear on app restart; sync gateway is a no-op stub).*

### 3.2 Voice Notes (`.m4a` Recording & Playback)
- **Purpose:** Record and play voice messages with speed control (`1x`, `1.5x`, `2x`).
- **UX:** Animated waveform bar during hold/tap recording (`RECORD_AUDIO` permission flow) and play/pause bubble player.
- **Frontend:** `KonvaMediaControls.kt` (`KonvaVoiceRecorderBar`, `KonvaVoiceNotePlayer`), `data/media/VoiceNoteManager.kt`.
- **Status:** `2. Partially implemented.` *(Local recording/playback works; no remote Supabase upload; multiple bubbles use independent `VoiceNoteManager` instances so audio can overlap and progress slider stays static).*

### 3.3 Context-Aware Media Attachments & Camera Capture
- **Purpose:** Attach Photos, Videos, Camera captures, Audio, Documents (Chat), or Voice Notes (Chat) cleanly per context.
- **UX:** Dropdown menu filtered by `MediaAttachmentContext`; Photo Picker / Document Picker / Camera launcher.
- **Frontend:** `KonvaMediaControls.kt`, `MessagingScreen.kt`, `DashboardCommunityScreen.kt`.
- **Status:** `2. Partially implemented.` *(Local device selection works; remote upload status `UPLOADED` is simulated locally).*

### 3.4 Per-Thread Chat Lock (PIN + Keystore)
- **Purpose:** Protect sensitive threads behind a 4–8 digit PIN.
- **UX:** Lock icon -> setup dialog -> blurred/gated thread view -> unlock or `"Use Account Recovery"`.
- **Frontend:** `MessagingScreen.kt`, `MessagingDialogs.kt`.
- **Backend / DB / APIs:** `ChatLockKeystoreManager` (`PBKDF2` + Android Keystore AES-GCM, `konva_chat_locks` prefs).
- **Status:** `2. Partially implemented.` *(Local PIN crypto works, **but includes insecure `"PLAIN:"` fallback on Keystore error, lacks biometric binding, and recovery dialog bypasses PIN whenever `currentUser.id` is non-blank**).*

### 3.5 Per-Thread Chat Wallpapers
- **Purpose:** Customize chat thread background (`OBSIDIAN`, `NEBULA`, `CYAN_PULSE`, `AMBER_CREATOR`, or `CUSTOM_IMAGE`).
- **UX:** Wallpaper selector dialog with preset chips & Photo Picker custom image.
- **Frontend:** `MessagingScreen.kt`, `MessagingDialogs.kt`.
- **Backend / DB / APIs:** Room `chat_wallpapers` table via `KonvaHybridSyncRepository`.
- **Status:** `1. Fully implemented.` *(Persists cleanly in Room v2; note that selected `CUSTOM_IMAGE` URIs only survive if URI permission persists across restarts).*

### 3.6 Video Call Action (Messaging)
- **Purpose:** Initiate peer-to-peer video calls from chat header.
- **UX:** Videocam icon opens `AlertDialog` explaining WebRTC video calling is not yet connected (`video_call_dialog_desc`).
- **Frontend:** `MessagingScreen.kt`, `MessagingDialogs.kt`.
- **Status:** `3. Planned but not implemented.`

---

## 4. Live Discovery & Creator Platform (`KONVA Plug 18+`)

### 4.1 KONVA Live Discovery, Rooms & Broadcasting
- **Purpose:** Discover active streams, go live, chat in room, and send live gifts.
- **UX:** Live list, Start Broadcast modal, Active Room card (`live_webrtc_viewport`) with viewer badge, live chat box, and gift button.
- **Frontend:** `LiveDiscoveryScreen.kt`.
- **Backend / DB / APIs:** `KonvaMessagingMonetizationCoordinator` (in-memory `liveBroadcasts`); WebRTC absent (`"konva-rtc-<id>"` synthetic room ID).
- **Status:** `3. Planned but not implemented.` *(UI prototype + in-memory chat/gifts only; zero audio/video WebRTC transport).*

### 4.2 Plug `18+` Explicit DOB Age Gate
- **Purpose:** Gate adult `18+` Plug portal behind explicit age `>= 18` confirmation and policy acknowledgment.
- **UX:** Modal/portal card requiring `MM/DD/YY` input + checkbox (`isAgeVerified18Plus`).
- **Frontend:** `PlugAgeVerificationCard.kt`, `PlugCreatorScreen.kt`, `MainActivity.kt`.
- **Backend / DB / APIs:** `AgeAssuranceProvider` interface unwired; `firestore.rules` `/ageAssurance` requires server writes.
- **Status:** `2. Partially implemented.` *(Strict local DOB math works, **but `isAgeVerified18Plus` resets on cold start and lacks third-party ID/age assurance provider verification**).*

### 4.3 Plug Creator Studio & Drops (Standard vs. Private 18+)
- **Purpose:** Onboard creators (`18+` gated), track verified status, and publish public or subscriber-only drops.
- **UX:** Creator onboarding modal, Plug drop feed cards, create drop form, Studio revenue metrics.
- **Frontend:** `PlugCreatorScreen.kt`, `PlugFeedCards.kt`.
- **Backend / DB / APIs:** `KonvaMessagingMonetizationCoordinator` (in-memory `creatorProfile`, `plugDrops`).
- **Status:** `2. Partially implemented.` *(All state is in-memory; creator onboarding grants `isCreatorAccount = true` purely locally).*

---

## 5. Monetization & Payments

### 5.1 ZMW Ngwee Commission Calculator (`10%` KONVA / `90%` Creator)
- **Purpose:** Deterministically compute net creator payout, platform fee, and gateway fees in integer ngwee (`1 ZMW = 100 ngwee`).
- **Backend / Logic:** `data/finance/KonvaCommissionCalculator.kt`.
- **Status:** `1. Fully implemented.` *(Pure domain math verified by unit/Robolectric tests).*

### 5.2 K10 Creator Paid Chat, 12h Chat Extension, K30 Subscriptions, Donations & Live Gifts
- **Purpose:** Collect Zambian MoMo / Bank / Card payments and record ledger entries.
- **UX:** Payment modals (`PaymentRail` selector + transaction reference input), unlock chat/drops, view ledger in Settings.
- **Frontend:** `MessagingDialogs.kt`, `PlugCreatorScreen.kt`, `LiveDiscoveryScreen.kt`, `MainActivity.kt`, `ProfileSettingsScreens.kt`.
- **Backend / DB / APIs:** `KonvaMessagingMonetizationCoordinator`, `KonvaCommissionCalculator`; `/api/v1/payments/*` & MoMo webhooks unimplemented.
- **Status:** `4. Broken or requires investigation.` **(`MainActivity.kt` hardcodes `backendConfirmed = true` for K10 Chat Unlock, K30 Subscribe, Donate, and Live Gift, bypassing server verification and immediately unlocking paid entitlements for any 6+ char reference string. `creatorGrossNgwee` also sums ledger globally across all creators.)**

---

## 6. Profile, Settings, Notifications & Admin

### 6.1 Profile, Settings & Account Settings
- **Purpose:** Edit profile metadata, bio, location, website, avatar/cover photos, privacy toggles, and review financial ledger.
- **UX:** Dedicated Profile tab -> Settings sub-screen -> Account Settings sub-screen with `BackHandler`.
- **Frontend:** `AdminAndProfileScreens.kt`, `ProfileSettingsScreens.kt`, `KonvaCards.kt` (`KonvaProfileCard`).
- **Status:** `2. Partially implemented.` *(Settings toggles and edited bio/photos are not restored after process restart; `reducedMotionPreferred` & `highContrastLabels` toggles do not alter theme tokens).*

### 6.2 Notifications Center
- **Purpose:** Track interactions, moderation updates, 11h expiry alerts, and creator events.
- **UX:** Unread badge on Top Bar bell icon -> `KonvaNotificationsDialog` -> Mark Read.
- **Frontend:** `KonvaNavigation.kt`, `AdminAndProfileScreens.kt`.
- **Status:** `2. Partially implemented.` *(In-memory notification list only; zero FCM push integration or OS system notifications).*

### 6.3 Admin & Moderation Operations
- **Purpose:** Content moderation, bans, creator verification, live kill-switch, and audit logs.
- **UX:** **Intentionally removed from Android client** (`https://admin.konva.app`).
- **Frontend / State:** `KonvaAppViewModel` retains in-memory helper methods (`banOrSuspendUser`, `setCreatorVerificationStatus`, `terminateLiveBroadcast`), no UI calls them.
- **Backend / Portal:** External `admin-portal/` and NestJS `backend/` referenced in `KonvaBackendContracts.kt` and `firestore.rules`.
- **Status:** `5. Unable to verify.` *(External `admin-portal/` and `backend/` source code are absent from this workspace).*
