# KONVA — Project Structure

This document catalogs every verified directory and source file present in the workspace (`/`).

---

## 1. Root Workspace Files

| Path | Purpose | Status |
| :--- | :--- | :--- |
| `README.md` | High-level project readme referencing Android, Web, Backend, Admin architecture | Informational (Web/Backend/Admin folders absent) |
| `API_CONFIGURATION_GUIDE.md` | Configuration checklist for Firebase, Supabase, MoMo/Card, WebRTC, and `.env` | Reference doc only |
| `metadata.json` | AI Studio platform identity (`name: "Konva"`, `majorCapabilities`) | Platform metadata |
| `.env.example` | Empty/commented template placeholders (`GEMINI_API_KEY`, `SUPABASE_*`, `KONVA_API_BASE_URL`, etc.) | Config template |
| `.gitignore` | Standard Gradle/Android/IDE ignores (`.env`, `.gradle`, `build/`, `local.properties`) | Active |
| `build.gradle.kts` | Root Gradle plugin declarations (`android.application`, `kotlin.compose`, `ksp`, `google-services`, `secrets`) | Active |
| `settings.gradle.kts` | Plugin/dependency repositories (`google()`, `mavenCentral()`) and `rootProject.name = "Konva"` | Active |
| `gradle.properties` | JVM args, AndroidX flags, `googleServices.missing.passthrough=true` | Active |
| `gradle/libs.versions.toml` | Centralized Gradle Version Catalog | Active |
| `firebase-blueprint.json` | Declarative Firestore data schema (13 collections/subcollections) | Declarative blueprint (no SDK connected) |
| `firestore.rules` | Declarative Firestore Security Rules | Declarative rules (undeployed) |
| `debug.keystore.base64` | Base64-encoded debug signing keystore | Build toolchain |

---

## 2. Android Module Structure (`app/`)

### Build & Manifest
- `app/build.gradle.kts` — Android app config (`namespace = "com.example"`, `applicationId = "com.aistudio.kenzo.kzmwqt"`, `Secrets` plugin, dependencies).
- `app/proguard-rules.pro` — ProGuard/R8 rules (`isMinifyEnabled = false` on release; keep rules are template comments only).
- `app/src/main/AndroidManifest.xml` — Permissions (`INTERNET`, `CAMERA`, `RECORD_AUDIO`), `FileProvider`, exported `MainActivity` (`windowSoftInputMode="adjustResize"`), launcher icon bindings.

### Kotlin Source Packages (`app/src/main/java/com/example/`)

#### Entry Point
- `MainActivity.kt` — `ComponentActivity` with `enableEdgeToEdge()`, `KonvaAppRoot` navigation host, top-level modals (Age Gate, Chat Extension, Creator Onboarding, K10 Unlock, K30 Subscribe, Tip/Donate, Legal Docs), and `KonvaSnackbarHost`.

#### Data Layer (`com/example/data/`)
- `data/KonvaBackendContracts.kt` — API base origins, endpoint constants (`KonvaBackendEndpoints`), offline sync gateway contract (`KonvaOfflineSyncGateway`), `AgeAssuranceProvider` interface, `KonvaAppMode`.
- `data/finance/KonvaCommissionCalculator.kt` — Deterministic integer-ngwee commission math (`10%` platform / `90%` creator), `PaymentRail` fees, `PaymentExecutionResult`.
- `data/local/KonvaRoomDatabase.kt` — Room database `KonvaRoomDatabase` (v2, `konva_hybrid.db`), `MIGRATION_1_2`, and 7 DAOs (`LocalConversationDao`, `LocalMessageDao`, `CachedContactDao`, `RecentMediaDao`, `UserPreferenceDao`, `ChatWallpaperDao`, `CachedProfileDao`).
- `data/local/KonvaRoomEntities.kt` — `@Entity` definitions for all 7 tables + `ChatWallpaperStyle` & `MediaUploadStatus` enums.
- `data/media/VoiceNoteManager.kt` — `MediaRecorder` (`.m4a` AAC) and `MediaPlayer` wrapper with `1x / 1.5x / 2x` speed toggle and amplitude bar sampler.
- `data/security/ChatLockKeystoreManager.kt` — PBKDF2-HMAC-SHA256 hashing + Android Keystore AES-256-GCM pin wrapping (`konva_chat_locks` prefs).
- `data/sync/KonvaHybridSyncRepository.kt` — Hybrid Room + gateway repository (`upsertConversation`, `sendOrQueueMessage`, `flushOutbox`, wallpaper persistence, preferences, profile cache).

#### State Layer (`com/example/ui/state/`)
- `ui/state/KonvaModels.kt` — Core domain models (`AppScreen`, `DashboardTab`, `KonvaUser`, `CommunityPost`, `StoryItem`, `ChatThread`, `ChatMessage`, `LiveBroadcast`, `CreatorProfile`, `PlugDrop`, `FinancialLedgerRecord`, `ModerationReport`, `KonvaNotification`, `UserSettingsState`, etc.).
- `ui/state/KonvaUiState.kt` — `KonvaAppUiState` root state class + seeded initial demo data (feeds, stories, threads, live rooms, creator profile/drops, notifications).
- `ui/state/KonvaAppViewModel.kt` — Root `AndroidViewModel` (~1,426 lines): session persistence, onboarding/auth flows, SMS OTP + DOB `>= 13` verification, coordinator wiring, in-memory domain admin hooks, modal state.
- `ui/state/KonvaSocialActions.kt` — `KonvaSocialCoordinator`: social feed CRUD, hashtags, anonymous aliases, comments, bookmarks, stories, follow/privacy approvals, blocking, profile & settings updates, reporting.
- `ui/state/KonvaMessagingMonetizationActions.kt` — `KonvaMessagingMonetizationCoordinator`: messaging, 12h expiry sweep/extension, chat lock, wallpapers, voice notes, 18+ DOB gate, creator drops, K10/K30/donations/live gifts, and `KonvaCommissionCalculator` integration.
- `ui/state/KonvaStateHelpers.kt` — Pure helpers (`formatTimeLabel`, `parseHashtags`, `generateAnonymousAlias`, `normalizeHandle`, `supportedMediaOptionsFor`, `computeExactAgeYears`, `formatRemainingDuration`, `formatVoiceDuration`).

#### Theme System (`com/example/ui/theme/`)
- `ui/theme/Color.kt` — Brand, semantic, neutral, and creator-gold color definitions + `KonvaDarkColorScheme`.
- `ui/theme/Type.kt` — `SpaceGroteskFontFamily` (`R.font.space_grotesk`), `InterFontFamily` (`R.font.inter`), `KonvaTypography`.
- `ui/theme/KonvaTokens.kt` — `KonvaColors`, `KonvaGradients`, `KonvaSpacing`, `KonvaRadii`, `KonvaBorders`, `KonvaShadows`, `KonvaMotion`, `KonvaBreakpoints`, `KonvaDimensions`, and `KonvaDesignTokens`.
- `ui/theme/KonvaTheme.kt` — `KonvaTheme` composable wrapping `MaterialTheme` and `CompositionLocalProvider(LocalKonvaTokens)`.

#### Authentication UI (`com/example/ui/login/`)
- `ui/login/LoginScreen.kt` — `LoginRoute` + `KonvaLoginScreen` + internal `LoginViewModel` + `LoginUiState` (Email / `@username` / E.164 phone unified login).
- `ui/login/LoginIdentifierResolver.kt` — `KonvaLoginIdentifierResolver` (classifies Email, `@username`, Phone + libphonenumber E.164 normalization).
- `ui/login/PasswordComplexityValidator.kt` — `PasswordComplexityValidator` (8+ chars, upper/lower/digit/special/no whitespace) and strength score (`WEAK`, `MEDIUM`, `STRONG`).
- `ui/login/PasswordStrengthIndicator.kt` — Animated password strength meter & live checklist composable.
- `ui/login/PasswordRecoveryScreen.kt` — Multi-step `KonvaPasswordRecoveryScreen` wizard (Identifier -> 6-digit OTP -> Reset password -> Complete).

#### Reusable UI Components (`com/example/ui/components/`)
- `ui/components/KonvaAuthBackdrop.kt` — Full-bleed portrait backdrop (`bg_konva_auth_portrait`), translucent `KonvaAuthGlassCard`, `GoogleBadgeIcon`, `KonvaLegalDocumentDialog`.
- `ui/components/KonvaButtons.kt` — `KonvaPrimaryButton`, `KonvaSecondaryButton`, `KonvaGoogleAuthButton`, `KonvaSocialAuthChip`, `KonvaStatusChip`, `KonvaPillTab`.
- `ui/components/KonvaCards.kt` — `KonvaSurfaceCard`, `KonvaUserAvatar`, `KonvaProfileCard`, `KonvaPostCard` (carousel + actions), `KonvaChatBubble`, `KonvaUploadDropzone`.
- `ui/components/KonvaCountryData.kt` — 240+ ISO countries + flags + dial codes powered by Google `libphonenumber`.
- `ui/components/KonvaFeedback.kt` — `KonvaOrbitalSpinner`, `KonvaLoadingIndicator`, `KonvaLoadingOverlay`, `KonvaInlineLoadingBar`, `KonvaEmptyState`, `KonvaErrorState`, `KonvaSuccessBanner`, `KonvaDialog`.
- `ui/components/KonvaInputs.kt` — `KonvaTextField`, `KonvaPasswordField`, `KonvaPhoneField` (country picker + manual dial toggle), `KonvaOtpField` (6-box PIN input), `KonvaCheckbox`, `KonvaDropdownSelector`.
- `ui/components/KonvaLogo.kt` — `KonvaLogoMark`, `KonvaOrbitalVectorMark`, `KonvaBrandLockup`.
- `ui/components/KonvaMediaControls.kt` — `KonvaMediaAttachmentDropdown`, `KonvaVoiceRecorderBar`, `KonvaVoiceNotePlayer`.
- `ui/components/KonvaNavigation.kt` — `DashboardDestinations` (5 tabs), `KonvaAppShell` (Bottom Bar / Rail + Top Bar with Plug 18+, Live, Notifications bell), `KonvaTopNavPill`, `KonvaSnackbarHost`.

#### Feature Screens (`com/example/ui/screens/`)
- `ui/screens/SplashAndLandingScreens.kt` — `KonvaSplashScreen` + `KonvaLandingScreen`.
- `ui/screens/OnboardingScreen.kt` — 4-slide `KonvaOnboardingScreen` with skip/back/get-started.
- `ui/screens/RegistrationScreen.kt` — 2-step `KonvaRegistrationScreen` + SMS Retriever `BroadcastReceiver` + 45s OTP cooldown + Email confirmation card.
- `ui/screens/DashboardCommunityScreen.kt` — Community Feed, Post composer modal, Comment sheet, Edit Post modal, and anonymous posting toggle.
- `ui/screens/StoriesComponents.kt` — Horizontal `KonvaStoriesStrip`, `KonvaStoryComposerDialog`, and `KonvaStoryViewerModal`.
- `ui/screens/PlugFeedCards.kt` — Creator spotlight cards rendered inside the Community Feed.
- `ui/screens/MessagingScreen.kt` — Thread list (search + unread), private message detail view, 12h expiry banner, Chat Lock prompt, 12h extension CTA, attachment dropdown, voice recorder.
- `ui/screens/MessagingDialogs.kt` — Chat Lock PIN setup/unlock/recovery dialogs, Chat Wallpaper selector, Video Call placeholder dialog, Chat Extension dialog, Creator K10 Unlock dialog.
- `ui/screens/LiveDiscoveryScreen.kt` — Broadcast discovery list, Start Live Broadcast dialog, Live Broadcast viewport room + live chat + Live Gift modal.
- `ui/screens/PlugCreatorScreen.kt` — Adult `18+` Plug portal (`PlugAgeGateView`, `PlugCreatorContent`), K30 subscription, tip/donation, Plug drop feed, Creator Studio management.
- `ui/screens/PlugAgeVerificationCard.kt` — Explicit `18+` DOB verification card and legal disclaimer.
- `ui/screens/AdminAndProfileScreens.kt` — `KonvaProfileScreen` (profile card, stats, edit profile dialog, follow request approvals, navigation to Settings, Sign Out) and `KonvaNotificationsDialog`. *(Contains NO Admin dashboard UI despite filename.)*
- `ui/screens/ProfileSettingsScreens.kt` — `KonvaSettingsSubScreen` (Preferences, Privacy, Plug Creator Status, Blocked Users, Financial Ledger history) and `KonvaAccountSettingsSubScreen`.

### Resources (`app/src/main/res/`)
- `drawable/` — `ic_konva_logo.png`, `ic_launcher_background.xml`, `ic_launcher_foreground.xml`, `ic_launcher_monochrome.xml`.
- `drawable-nodpi/` — `img_konva_hero.jpg`, `bg_konva_auth_portrait.png`, `ic_konva_launcher_fg.png`.
- `font/` — `space_grotesk.ttf`, `inter.ttf`.
- `mipmap-anydpi-v26/` & `mipmap-*` — Adaptive launcher icon configs and mipmap densities.
- `values/` — `strings.xml`, `colors.xml`, `themes.xml`.
- `xml/` — `file_paths.xml`, `backup_rules.xml`, `data_extraction_rules.xml`.

### Automated Tests
- `app/src/test/java/com/example/` — `ExampleUnitTest.kt`, `ExampleRobolectricTest.kt`, `KonvaAuthRedesignTest.kt`, `KonvaMasterUpgradeTest.kt`, `KonvaUpgradesRobolectricTest.kt`.
- `app/src/androidTest/java/com/example/` — `ExampleInstrumentedTest.kt` (default template instrumentation test; cannot run in cloud environment without emulator/ADB).
