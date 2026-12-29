# KONVA — Testing & Quality Assurance

## 1. Automated Test Suite Inventory

The Android project uses **JUnit 4**, **Robolectric (`4.16.1`)**, **Compose UI Test**, and **in-memory Room (`allowMainThreadQueries`)**. All JVM unit/Robolectric tests pass when executed via `gradle :app:testDebugUnitTest` (verified `32` tests across 5 local test classes).

| Test File | Location | Scope & Coverage |
| :--- | :--- | :--- |
| **`ExampleUnitTest.kt`** | `app/src/test/java/com/example/` | Baseline arithmetic sanity test. |
| **`ExampleRobolectricTest.kt`** | `app/src/test/java/com/example/` | Baseline Robolectric `KonvaTheme` + text render smoke test. |
| **`KonvaAuthRedesignTest.kt`** | `app/src/test/java/com/example/` | Tests onboarding slides/skip/completion, landing backdrop & legal dialogs, `KonvaLoginIdentifierResolver` (Email / `@username` / Phone), `PasswordComplexityValidator`, Registration DOB `>= 13`, OTP step, Login error handling, and Password Recovery flow. |
| **`KonvaMasterUpgradeTest.kt`** | `app/src/test/java/com/example/` | Tests E.164 phone parsing across `KonvaCountryCatalog`, `KonvaCommissionCalculator` exact `10%` / `90%` ngwee splits & anti-double-deduction protection, `ChatLockKeystoreManager` PBKDF2 hashing/verification, and offline-first Room `KonvaHybridSyncRepository` queue + flush. |
| **`KonvaUpgradesRobolectricTest.kt`** | `app/src/test/java/com/example/` | Tests `KonvaAppViewModel` domain flows: 12h chat expiration sweep & paid extension (`submit` -> `verify`), `18+` DOB Plug gate blocking minors vs. allowing adults, K10 creator DM & K30 subscription gating, live room termination, non-bypass bans, and `KonvaPostCard` / `KonvaMediaAttachmentDropdown` UI rendering. |
| **`ExampleInstrumentedTest.kt`** | `app/src/androidTest/java/com/example/` | Default Android template instrumentation test (app context package check). **Cannot run in this cloud environment without Emulator / ADB.** |

---

## 2. How Tests Are Executed

- **Run JVM Unit + Robolectric Suite:**
  ```bash
  gradle :app:testDebugUnitTest
  ```
- **Compile Check:** Handled via Gradle debug assembly (`compile_applet`).

---

## 3. Identified QA & Test Coverage Gaps

1. **Simulated Test Doubles in ViewModel Tests:**
   - `KonvaAppViewModel` accepts `syncGateway = KonvaOfflineSyncGateway.Default` (no-op in-memory success) and `nowEpochMsProvider`—no tests exercise HTTP timeouts, `4xx/5xx` API rejections, or Room `pendingSync` retry backoff on network failure.
2. **Missing Cold-Start Restart & Hydration Tests:**
   - No test kills and re-instantiates `KonvaAppViewModel` against the same `konva_hybrid.db` + `SharedPreferences` to verify whether newly sent messages, edited bio, `isAgeVerified18Plus`, `blockedUserIds`, or settings persist (exposing the Room hydration gap).
3. **Missing Keystore Hardware / Plaintext Fallback Assertions:**
   - Robolectric executes Android Keystore differently from real hardware TEE/StrongBox devices; `ChatLockKeystoreManager`'s fallback to `"PLAIN:"` is untested under Keystore failure conditions.
4. **No Firestore Security Rules Emulator Tests:**
   - `firestore.rules` has zero automated test coverage via `@firebase/rules-unit-testing` (would immediately catch the `/favorites` `request.resource.data` read bug and missing `/blocks` rule).
5. **No End-to-End Media / Voice Recorder Hardware Tests:**
   - `VoiceNoteManager` (`MediaRecorder`/`MediaPlayer`), `TakePicture` camera capture, and SMS Retriever live broadcast intents are not covered on physical devices.
6. **Zero CI/CD Pipeline Config:**
   - No `.github/workflows/` directory exists in the workspace to automate lint, unit tests, and APK builds on pull requests.
