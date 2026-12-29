# KONVA — Known Issues & Technical Debt Register

All issues below were **verified directly from files on disk** and classified strictly by operational and security severity. No automatic fixes have been applied.

---

## 1. Critical Severity Issues

### CRIT-01: Missing Backend, Web & Admin Portal Repositories
- **Evidence:** Root directory contains Android app (`app/`), `firebase-blueprint.json`, `firestore.rules`, and `API_CONFIGURATION_GUIDE.md`. Documented `backend/`, `web/`, and `admin-portal/` codebases do not exist in the workspace.
- **Impact:** Zero cloud persistence, authentication, media hosting, real-time messaging, payments, or moderation exist.

### CRIT-02: Passwordless Login & Unverified Registration Credentials
- **Evidence:** `ui/state/KonvaAppViewModel.kt` (`validateSignInAttempt`, `signInUser`, `completeRegistration`) & `ui/login/LoginScreen.kt`.
- **Detail:** `completeRegistration()` discards the user's password; `signInUser` creates a synthetic `KonvaUser` for ANY non-banned identifier paired with ANY syntactically valid password. Registration OTP accepts any 6 digits and email verification is a self-attested checkbox.
- **Impact:** Anyone can impersonate any user handle, email, or phone number locally without owning the account or password.

### CRIT-03: Hardcoded Payment Confirmation Bypass (`backendConfirmed = true`)
- **Evidence:** `MainActivity.kt` lines `206`, `227`, and `276`.
- **Detail:** Live Gift, K10 Creator Chat Unlock, K30 Subscription, and Donation dialogs pass `backendConfirmed = true` directly to `KonvaMessagingMonetizationCoordinator`. Any 6+ character string immediately unlocks paid content and increments local ZMW ledger counters without server or Mobile Money verification.

### CRIT-04: Unconnected Firebase Project (`google-services.json` Missing & SDKs Disabled)
- **Evidence:** `app/build.gradle.kts` (all Firebase/Firestore/Auth/Credentials dependencies commented out), `gradle.properties` (`googleServices.missing.passthrough=true`), absence of `app/google-services.json`.
- **Impact:** Google Sign-In displays an unavailable snackbar; Firestore security rules are not deployed; multi-user auth and cloud storage do not function.

---

## 2. High Severity Issues

### HIGH-01: Room-to-UI Cold-Start Hydration Missing (Silent Local Data Loss)
- **Evidence:** `KonvaAppViewModel.kt`, `KonvaHybridSyncRepository.kt`, `KonvaRoomDatabase.kt`.
- **Detail:** Sending messages writes to Room (`local_messages`, `local_conversations`) and saving profiles writes to `cached_profiles`, **but `KonvaAppViewModel` never observes `observeConversations()`, `observeMessagesForThread()`, or calls `getProfile()` on startup**. Process restart wipes newly sent messages, edited bio/avatar, `isAgeVerified18Plus`, `isCreatorAccount`, posts, stories, blocks, and ledger entries back to seeded demo defaults.

### HIGH-02: Insecure `"PLAIN:"` Keystore Fallback & Trivial Chat Lock Recovery
- **Evidence:** `data/security/ChatLockKeystoreManager.kt`, `ui/state/KonvaMessagingMonetizationActions.kt` (`recoverThreadLockWithAccountAuth`).
- **Detail:** Keystore encryption errors silently store `"PLAIN:<salt>:<hash>"` in `SharedPreferences`; Keystore key lacks biometric/device credential binding (`setUserAuthenticationRequired`); PIN recovery bypasses the lock simply when `currentUser.id.isNotBlank()` without re-authenticating.

### HIGH-03: `android:allowBackup="true"` Without Exclusions
- **Evidence:** `AndroidManifest.xml`, `res/xml/backup_rules.xml`, `res/xml/data_extraction_rules.xml`.
- **Detail:** Backup XML rules contain commented templates only, allowing plaintext backup/extraction of `konva_app_prefs` (session PII), `konva_chat_locks` (PIN records), `konva_hybrid.db`, and `files/voice_notes/`.

### HIGH-04: Broken `firestore.rules` Rules (`/favorites` Read & Missing `/blocks`)
- **Evidence:** `/firestore.rules` (line `154` and helper `isBlockedEitherWay`).
- **Detail:** `/favorites/{favId}` `allow read` checks `request.resource.data.userId` (undefined on Firestore reads instead of `resource.data.userId`). Additionally, `isBlockedEitherWay` queries `/blocks/{A_B}` which has no `match /blocks/{blockId}` rule anywhere in `firestore.rules`.

### HIGH-05: Missing WebRTC Engine & Push Notifications (FCM)
- **Evidence:** `LiveDiscoveryScreen.kt` (synthetic `"konva-rtc-<id>"`), `MessagingDialogs.kt` (explanatory placeholder dialog for video calls), `AndroidManifest.xml` (no `POST_NOTIFICATIONS` or `FirebaseMessagingService`).
- **Impact:** Live streaming video, peer-to-peer video calls, and background push alerts do not exist.

---

## 3. Medium Severity Issues

### MED-01: Global Financial Ledger Aggregation Bug
- **Evidence:** `ui/state/KonvaUiState.kt` (`creatorGrossNgwee`, `creatorNetNgwee`, `konvaCommissionNgwee`).
- **Detail:** Aggregates all `VERIFIED` ledger records globally across all creators rather than filtering by the signed-in `creatorId`.

### MED-02: `LiveDiscoveryScreen` Hardcodes Wrong `isFollowingCreator` Flag
- **Evidence:** `ui/screens/LiveDiscoveryScreen.kt` (checks `uiState.creatorProfile?.isFollowedByCurrentUser` for all live broadcast rooms regardless of host).

### MED-03: Unpersisted `UserSettingsState` & Disconnected Accessibility Toggles
- **Evidence:** `ui/state/KonvaModels.kt`, `KonvaSocialActions.kt`, `ui/theme/KonvaTheme.kt`.
- **Detail:** Settings toggles (`notificationsEnabled`, `isPrivateAccount`, `readReceiptsEnabled`, `highContrastLabels`, `reducedMotionPreferred`) reset on restart, and `reducedMotionPreferred`/`highContrastLabels` are not wired into `KonvaTheme.tokens`.

### MED-04: Overlapping Voice Note Playback & Unanimated Progress Bar
- **Evidence:** `ui/components/KonvaMediaControls.kt` (`KonvaVoiceNotePlayer`).
- **Detail:** Instantiates one `VoiceNoteManager` per bubble rather than a single shared coordinator; multiple voice notes can play simultaneously and the progress bar stays static.

### MED-05: Temporary `content://` URI Grants Saved to Profile/Wallpapers
- **Evidence:** `KonvaMediaControls.kt`, `MessagingDialogs.kt`, `AdminAndProfileScreens.kt`.
- **Detail:** Photo Picker URIs lack `takePersistableUriPermission` (or local file copy), causing avatars, covers, and custom wallpapers to break after URI permission expiry/reboot.

### MED-06: Unused Room Tables & Unused Gradle Dependencies
- **Evidence:** `KonvaRoomDatabase.kt` (`cached_contacts`, `recent_media`, `user_preferences` unused by UI); `app/build.gradle.kts` (`okhttp:4.10.0` & `datastore-preferences:1.1.7` compiled but unused; `okhttp-logging` commented version `4.12.0` mismatches `4.10.0`).

### MED-07: Large `KonvaAppViewModel.kt` (`1,426` Lines) & Split Login State
- **Evidence:** `ui/state/KonvaAppViewModel.kt`, `ui/login/LoginScreen.kt` (`LoginViewModel`), `PasswordRecoveryScreen.kt`.
- **Detail:** Exceeds modular file-size recommendations (~500 lines) and splits auth state across multiple ViewModels/screen states.

### MED-08: Release R8 Minification Disabled
- **Evidence:** `app/build.gradle.kts` (`buildTypes.release.isMinifyEnabled = false`).

---

## 4. Low Severity Issues

### LOW-01: Font Weight Mapping to Single `.ttf` File
- **Evidence:** `ui/theme/Type.kt` (`space_grotesk.ttf`, `inter.ttf` mapped across Normal/Medium/SemiBold/Bold weights; requires verification on older API levels if variable weights do not render).
### LOW-02: Deprecated `MediaRecorder()` Fallback & Legacy Color Imports
- **Evidence:** `VoiceNoteManager.kt` (`< API 31` branch), `KonvaTokens.kt` (`android.graphics.Color.parseColor` unused or `Settings.Global.ANIMATOR_DURATION_SCALE`).
### LOW-03: Filename vs. Responsibility Mismatch
- **Evidence:** `ui/screens/AdminAndProfileScreens.kt` contains zero Admin composables (only Profile & Notifications).
### LOW-04: Two-Digit DOB Century Cutoff (`parseDobAndCheckMinAge`)
- **Evidence:** `KonvaAppViewModel.kt` assumes `yy <= currentTwoDigitYear -> 2000 + yy`, misclassifying users >= 100 years old as minors (`< 13`).
### LOW-05: Default `ExampleInstrumentedTest` Template
- **Evidence:** `app/src/androidTest/java/com/example/ExampleInstrumentedTest.kt` has not been customized for KONVA flows.
