# KONVA — 10-Phase Development Roadmap

**Status:** Proposal / Blueprint Only — **Do NOT implement until user approval is granted.**

---

## Phase 1: Existing Project Stabilization
- **Objectives:** Eliminate cold-start data loss, fix broken Firestore rules, clean unused dependencies, and decouple oversized ViewModels.
- **Required Changes:**
  - Hydrate `KonvaAppUiState` from Room (`observeConversations`, `observeMessagesForThread`, `getProfile`, `user_preferences`) on cold start.
  - Copy picked local avatar/wallpaper images into `filesDir` or take persistable URI grants.
  - Fix `firestore.rules` `/favorites` (`resource.data.userId`) and add `/blocks/{blockId}` rules.
  - Remove or wire unused `okhttp` / `datastore-preferences` and dead Room tables (`cached_contacts`, `recent_media`), or implement them intentionally.
  - Split `KonvaAppViewModel.kt` (`1,426` lines) into focused feature ViewModels/use cases.
- **Dependencies:** None (foundation phase).
- **Relevant Files:** `KonvaAppViewModel.kt`, `KonvaHybridSyncRepository.kt`, `KonvaRoomDatabase.kt`, `firestore.rules`, `app/build.gradle.kts`.
- **Potential Risks:** Room schema bumps requiring a tested `MIGRATION_2_3`.
- **Testing Requirements:** Cold-start persistence Robolectric tests; Firebase Emulator `@firebase/rules-unit-testing` suite for `firestore.rules`.
- **Completion Criteria:** App kill/relaunch retains sent messages, edited profiles, wallpapers, settings, and block lists; `firestore.rules` passes 100% emulator tests.

## Phase 2: Branding and User Experience Improvements
- **Objectives:** Polish typography, accessibility toggles, audio UX, and Navigation architecture.
- **Required Changes:**
  - Wire `UserSettingsState.reducedMotionPreferred` & `highContrastLabels` into `KonvaTheme.tokens`.
  - Verify variable `.ttf` weight rendering (`SpaceGrotesk`, `Inter`) or bundle distinct static weights (`Regular`, `Medium`, `SemiBold`, `Bold`).
  - Centralize single active `VoiceNoteManager` playback coordinator + animated playback scrub bar.
  - Evaluate migrating `AppScreen` enum switching to type-safe Navigation Compose (`@Serializable` routes) for Predictive Back & deep-link support.
- **Dependencies:** Phase 1.
- **Relevant Files:** `Type.kt`, `KonvaTheme.kt`, `KonvaMediaControls.kt`, `VoiceNoteManager.kt`, `MainActivity.kt`, `ProfileSettingsScreens.kt`.
- **Potential Risks:** Animation regressions or deep-link state mismatch during navigation refactor.
- **Testing Requirements:** Compose UI accessibility & touch-target audits (`>= 48.dp`), reduced-motion visual checks.
- **Completion Criteria:** Accessibility toggles visually affect theme/motion; only one voice note plays at a time with live progress indicator.

## Phase 3: Authentication and Registration Improvements
- **Objectives:** Replace local/passwordless stubs with verifiable Firebase Auth, Google Sign-In, real OTPs, and App Check.
- **Required Changes:**
  - Provision Firebase project (`app/google-services.json`) and uncomment Firebase Auth, Credential Manager (`googleid`), and App Check dependencies.
  - Replace `signInUser` synthetic creation with real Firebase Email/Password, Phone SMS Auth, and Google Sign-In tokens.
  - Wire real `SmsRetrieverClient.startSmsRetriever()` and backend/Firebase email verification links (`isEmailVerified`).
  - Implement real server-backed password reset flow in `KonvaPasswordRecoveryScreen`.
  - Enforce server-verified DOB / `bannedUsers` checks on session bootstrap.
- **Dependencies:** Phase 1 + User approval on Firebase provisioning & OAuth credentials.
- **Relevant Files:** `app/build.gradle.kts`, `KonvaAppViewModel.kt`, `LoginScreen.kt`, `RegistrationScreen.kt`, `PasswordRecoveryScreen.kt`, `SplashAndLandingScreens.kt`.
- **Potential Risks:** SMS carrier delivery delays in Zambia; OAuth SHA-1/SHA-256 fingerprint mismatches across debug/release builds.
- **Testing Requirements:** Firebase Auth Emulator integration tests for registration, wrong-password rejection, banned-user lockout, and Google Sign-In fallback.
- **Completion Criteria:** Unregistered or wrong-password sign-ins are strictly rejected; Google Sign-In and OTP verification execute end-to-end.

## Phase 4: Social and Community Features
- **Objectives:** Move Feed, Stories, Follows, Blocks, and Moderation from in-memory lists to Firestore & Supabase Storage.
- **Required Changes:**
  - Connect `KonvaSocialCoordinator` to Firestore `/posts`, `/comments`, `/stories`, `/follows`, `/favorites`, `/blocks`.
  - Integrate Supabase signed-URL uploads for post carousels and 24h stories with real progress indicators.
  - Implement server-side 24h story TTL cleanup and AI/keyword moderation pipeline (`GEMINI_API_KEY` via Cloud Functions/NestJS or Firebase AI Logic).
  - Fix `LiveDiscoveryScreen` follow state bug and persist `blockedUserIds` to Firestore.
- **Dependencies:** Phase 3 + Supabase Storage credentials.
- **Relevant Files:** `KonvaSocialActions.kt`, `DashboardCommunityScreen.kt`, `StoriesComponents.kt`, `KonvaCards.kt`, `firestore.rules`.
- **Potential Risks:** Firestore read amplification on large feeds without pagination; stale Coil image caches on edited posts.
- **Testing Requirements:** Pagination, real-time listener detachment, bidirectional block isolation tests (`isBlockedEitherWay`).
- **Completion Criteria:** Multi-user posts, comments, likes, bookmarks, 24h stories, and blocks persist across devices in real time.

## Phase 5: Chat and Communication
- **Objectives:** Deliver real-time 12h ephemeral messaging, secure Chat Lock, offline outbox sync, and WebRTC calls/live streams.
- **Required Changes:**
  - Implement real HTTP/Firestore implementation of `KonvaOfflineSyncGateway` (`Retrofit`/`Moshi` or Firestore SDK) with exponential backoff.
  - Enforce server-side `12h` message/thread auto-delete TTL (preserving threads flagged in `retainedForReportIds`).
  - Remove `"PLAIN:"` Keystore fallback in `ChatLockKeystoreManager`; require `BiometricPrompt` / device credential for lock & recovery.
  - Integrate WebRTC SDK (`WEBRTC_SIGNALING_URL`, STUN/TURN) for Live Broadcasts and P2P Video Calls.
  - Implement FCM (`FirebaseMessagingService`), `POST_NOTIFICATIONS`, OS channels, and locked-thread push redaction.
- **Dependencies:** Phase 3, Phase 4 + WebRTC TURN/Signaling & FCM setup.
- **Relevant Files:** `KonvaMessagingMonetizationActions.kt`, `KonvaHybridSyncRepository.kt`, `ChatLockKeystoreManager.kt`, `MessagingScreen.kt`, `LiveDiscoveryScreen.kt`.
- **Potential Risks:** Network drops on Zambian mobile networks during WebRTC/voice uploads; TURN bandwidth costs.
- **Testing Requirements:** Airplane-mode queue & reconnect flush tests, 12h TTL expiration tests, biometric Chat Lock security tests.
- **Completion Criteria:** Real-time 2-device chat, voice note upload/playback, 12h auto-purge (except reported threads), and live video streams operate end-to-end.

## Phase 6: Creator Platform and Plug
- **Objectives:** Enforce third-party `18+` age assurance and server-verified creator onboarding & exclusive Plug drops.
- **Required Changes:**
  - Implement server-backed `AgeAssuranceProvider` writing `/ageAssurance/{uid}` and `users/{uid}.isAgeVerified18Plus` exclusively from backend.
  - Route Creator Onboarding applications through pending review (`/users` role update via Admin approval) rather than auto-approving locally.
  - Gate `PRIVATE_18_PLUS` Plug Drop media URLs via signed short-lived URLs validated against active `/subscriptions`.
- **Dependencies:** Phase 3, Phase 4 + Age Assurance vendor selection.
- **Relevant Files:** `PlugCreatorScreen.kt`, `PlugAgeVerificationCard.kt`, `PlugFeedCards.kt`, `KonvaBackendContracts.kt`, `firestore.rules`.
- **Potential Risks:** Minor circumvention via self-entered DOB; Play Store policy restrictions on `18+` user-generated content.
- **Testing Requirements:** Server-side access-control tests verifying minor/unsubscribed users receive `PERMISSION_DENIED` on private drops.
- **Completion Criteria:** Age gate and creator drops are strictly server-enforced; unsubscribed users cannot fetch locked drop media.

## Phase 7: Payments and Monetization
- **Objectives:** Eliminate client payment bypass and integrate real Zambian MoMo, Bank, and Card gateways with immutable ledgers.
- **Required Changes:**
  - Remove hardcoded `backendConfirmed = true` from `MainActivity.kt` (`LiveGift`, `K10`, `K30`, `Donate`).
  - Wire `/api/v1/payments/submit` and `/api/v1/payments/verify` against NestJS / Cloud Functions connected to MTN MoMo, Airtel Money, Zamtel, Bank, and Card webhooks.
  - Fix global ledger summation bug (`creatorGrossNgwee` filtered strictly by `creatorId`).
  - Enforce server-side writes to `/financialLedger`, `/subscriptions`, and `/creatorPayouts` (`K100` / `10,000 ngwee` minimum payout).
- **Dependencies:** Phase 3, Phase 6 + Merchant credentials & NestJS backend deployment.
- **Relevant Files:** `MainActivity.kt`, `KonvaCommissionCalculator.kt`, `KonvaMessagingMonetizationActions.kt`, `KonvaUiState.kt`, `MessagingDialogs.kt`, `ProfileSettingsScreens.kt`.
- **Potential Risks:** Duplicate webhook callbacks (mitigate with idempotency keys); Google Play Billing compliance for digital unlocks.
- **Testing Requirements:** Idempotency, webhook signature validation, failed/pending payment rollback, and exact `10%/90%` ngwee reconciliation tests.
- **Completion Criteria:** Paid entitlements unlock ONLY after verified webhook confirmation; zero client-writable financial state.

## Phase 8: Administration and Moderation
- **Objectives:** Stand up and verify the isolated `https://admin.konva.app` portal and backend moderation pipelines.
- **Required Changes:**
  - Deploy separate `admin-portal/` web app + NestJS admin endpoints (`/api/v1/admin/*`) gated by Firebase custom claims + MFA.
  - Wire moderation queue for `/reports` (including preserved 12h chat evidence), `bannedUsers`, creator verification approvals, live stream termination, and payout approvals.
  - Remove or test-scope unused in-memory admin methods from `KonvaAppViewModel.kt`.
  - Rename `AdminAndProfileScreens.kt` to `ProfileAndNotificationsScreens.kt` to reflect actual APK scope.
- **Dependencies:** Phase 4, Phase 7.
- **Relevant Files:** `KonvaBackendContracts.kt`, `KonvaAppViewModel.kt`, `AdminAndProfileScreens.kt`, `firestore.rules`, external `admin-portal/` & `backend/`.
- **Potential Risks:** Privilege escalation if custom claims or CORS origins on `admin.konva.app` are misconfigured.
- **Testing Requirements:** RBAC penetration tests (`STANDARD` / `CREATOR` users blocked from all `/admin/*` endpoints & `adminAuditLogs`).
- **Completion Criteria:** Moderators/Finance Ops manage reports, bans, payouts, and live streams exclusively from `admin.konva.app` with immutable audit logs.

## Phase 9: Security, Testing and Performance
- **Objectives:** Harden device storage, enable R8 obfuscation, eliminate leaks/regressions, and establish CI quality gates.
- **Required Changes:**
  - Configure `backup_rules.xml` & `data_extraction_rules.xml` (or `allowBackup="false"`) to exclude `konva_app_prefs`, `konva_chat_locks`, `konva_hybrid.db`, and `voice_notes/`.
  - Encrypt local SQLite/preferences (SQLCipher / EncryptedSharedPreferences / DataStore + Keystore) and migrate PII out of plaintext prefs.
  - Enable `isMinifyEnabled = true` and `isShrinkResources = true` with tested ProGuard keep rules (`Room`, `Coil`, `libphonenumber`, `Moshi`/serialization).
  - Configure Firebase App Check (Play Integrity) and Android Lint + GitHub Actions CI running `testDebugUnitTest` + `lint`.
- **Dependencies:** Phases 1–8.
- **Relevant Files:** `AndroidManifest.xml`, `backup_rules.xml`, `data_extraction_rules.xml`, `app/build.gradle.kts`, `proguard-rules.pro`.
- **Potential Risks:** Over-aggressive R8 shrinking stripping reflection-based DTOs/nav keys.
- **Testing Requirements:** Release APK smoke tests, OWASP MASVS checklist audit, memory/startup profiling.
- **Completion Criteria:** Release APK passes obfuscated smoke tests, zero plaintext sensitive prefs/backups, and automated CI passes on all PRs.

## Phase 10: Production Readiness and Google Play Deployment
- **Objectives:** Complete legal, Play Store Policy, Privacy/Data Safety, and staged production rollout.
- **Required Changes:**
  - Resolve Google Play Digital Payments vs. Creator Monetization compliance (`BillingClient` if required for in-app digital unlocks) and `18+` Plug UGC policy compliance.
  - Finalize production Privacy Policy, Terms of Service, Data Deletion URL, and Play Console Data Safety declaration.
  - Configure dedicated Google Play release signing key (do NOT ship `debug.keystore`), Play App Signing, Crashlytics/monitoring, and Closed Testing -> Staged Production rollout.
- **Dependencies:** Phase 9 + Legal/Policy Sign-off from Prestech Innovation.
- **Relevant Files:** `app/build.gradle.kts`, `strings.xml`, Play Console metadata.
- **Potential Risks:** Play Store rejection over `18+` content or third-party payment rails for digital chat/drops.
- **Testing Requirements:** Internal & Closed track physical device QA across Android 7–15+ (`minSdk 24`–`targetSdk 36`).
- **Completion Criteria:** Approved Google Play production release (`AAB`), live monitoring, and verified ZMW settlement operations.
