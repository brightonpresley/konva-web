# KONVA — Security & Privacy Audit

**Confidentiality Notice:** No user credentials, API secrets, or private keystore contents appear in this document.

---

## 1. Current Security Posture Summary

KONVA includes thoughtful security design primitives (`ChatLockKeystoreManager`, zero-trust `firestore.rules`, anonymous author tracking, non-bypass bans, and Android Photo Picker isolation), **but critical enforcement gaps exist because the backend is not connected and several client mocks bypass verification checks.**

---

## 2. Verified Security Controls (Implemented Locally)

| Control | Implementation Location | Verified Behavior |
| :--- | :--- | :--- |
| **PBKDF2 PIN Hashing** | `data/security/ChatLockKeystoreManager.kt` | `PBKDF2WithHmacSHA256`, `10,000` iterations, `256`-bit derived key, `16`-byte `SecureRandom` salt, constant-time `MessageDigest.isEqual` comparison. |
| **Android Keystore AES-GCM Wrapping** | `data/security/ChatLockKeystoreManager.kt` | Key alias `konva_chat_lock_aes_key`, `AES/GCM/NoPadding`, `12`-byte IV, `128`-bit authentication tag (`KS:<b64_iv>:<b64_ct>`). |
| **SMS Broadcast Export Guard** | `ui/screens/RegistrationScreen.kt` | Registers `SMS_RETRIEVED` receiver with `ContextCompat.RECEIVER_NOT_EXPORTED` on Android 13+ (API 33+). |
| **FileProvider Scope Isolation** | `res/xml/file_paths.xml`, `AndroidManifest.xml` | `exported="false"`, `grantUriPermissions="true"`, paths strictly limited to `cache/camera/` and `files/voice_notes/`. |
| **12-Hour Ephemeral Chat Sweep** | `KonvaMessagingMonetizationActions.kt` | Messages & expired threads auto-purged after `43,200,000 ms` unless covered by paid extension or preserved abuse report. |
| **Anonymous Author Accountability** | `KonvaSocialActions.kt`, `KonvaStateHelpers.kt` | Anonymous posts display `"Anon #XXXX"` in UI while retaining underlying `authorId` internally for reporting & moderation bans. |
| **Admin Isolation** | `KonvaNavigation.kt`, `KonvaBackendContracts.kt` | Admin UI is removed from the Android APK; administration is isolated to `https://admin.konva.app`. |

---

## 3. Critical & High Security Weaknesses Identified

### 3.1 CRITICAL — Passwordless Login & Credential Bypass (`KonvaAppViewModel.kt`)
- `KonvaAppViewModel.validateSignInAttempt(identifier)` only verifies `userId !in bannedUserIds`.
- `KonvaAppViewModel.signInUser(...)` constructs a new `KonvaUser` directly from the typed identifier and enters `DASHBOARD` **without matching any password or server token**.
- `completeRegistration()` discards the user's password; `KonvaUser` has no password/credential verification backing it.

### 3.2 CRITICAL — Hardcoded Payment Confirmation Bypass (`MainActivity.kt`)
- In `MainActivity.kt` (lines `206`, `227`, `276`), UI payment dialogs for **Live Gifts**, **K10 Creator Chat Unlock**, **K30 Subscriptions**, and **Donations** pass `backendConfirmed = true` directly into `KonvaMessagingMonetizationCoordinator`.
- Any user entering any 6+ character reference string unlocks paid content and mutates local `financialLedger` & `creatorNetNgwee` without any server/MoMo verification.

### 3.3 HIGH — `"PLAIN:"` Keystore Fallback & Trivial Lock Recovery (`ChatLockKeystoreManager.kt`, `KonvaMessagingMonetizationActions.kt`)
- **Fallback Risk:** If Android Keystore throws any exception during encryption, `ChatLockKeystoreManager.storePin()` silently stores `"PLAIN:<salt>:<hash>"` in `SharedPreferences("konva_chat_locks")` without warning the user.
- **No Device Auth Binding:** `KeyGenParameterSpec` does not call `setUserAuthenticationRequired(true)`.
- **Trivial Recovery Bypass:** `recoverThreadLockWithAccountAuth(threadId)` unlocks/clears the thread PIN whenever `currentUser?.id?.isNotBlank() == true`—requiring zero re-authentication or biometrics.

### 3.4 HIGH — `allowBackup="true"` Without Exclusions (`AndroidManifest.xml`)
- `AndroidManifest.xml` sets `android:allowBackup="true"`, while `res/xml/backup_rules.xml` and `res/xml/data_extraction_rules.xml` contain only commented-out template rules.
- `konva_app_prefs`, `konva_chat_locks`, `konva_hybrid.db`, and unencrypted `files/voice_notes/*.m4a` can be backed up or extracted unless excluded.

### 3.5 HIGH — Declarative `firestore.rules` Defects (Not Deployed Yet)
Auditing `/firestore.rules` revealed three defects that must be fixed before production deployment:
1. **`/favorites/{favId}` Read Rule Uses `request.resource.data`:** Line 154 specifies `allow read: if isSignedIn() && isNotBanned() && request.resource.data.userId == request.auth.uid;`. On Firestore `read` (`get`/`list`), `request.resource` is null/undefined—it must be `resource.data.userId`.
2. **Missing `/blocks/{blockId}` Match Rule:** Helper `isBlockedEitherWay(userA, userB)` calls `exists(/databases/$(database)/documents/blocks/$(userA + '_' + userB))`, yet no `/blocks/{blockId}` rule exists in `firestore.rules` to permit users to create/read/delete their own blocks.
3. **`ModerationReport` Preserved Evidence Security:** `reports` allows anyone signed in and not banned to create `status == 'OPEN'`, which is good, **but does not restrict attachment/evidence array sizes or enforce rate limits via App Check/Cloud Functions**.

### 3.6 MEDIUM — Release Build Minification Disabled (`app/build.gradle.kts`)
- `buildTypes.release` has `isMinifyEnabled = false`, leaving compiled Kotlin bytecode un-obfuscated and larger than necessary.

---

## 4. Privacy & Data Minimization Notes

- **12-Hour Chat Auto-Wipe vs. Abuse Preservation:** `ChatThread.retainedForReportIds` preserves evidence references when a user reports a thread (`submitModerationReport`), preventing abusers from relying on the 12-hour timer to erase reported evidence—an essential trust & safety pattern that must be replicated server-side via Cloud Functions / NestJS.
- **Phone / Email PII Exposure in `konva_app_prefs`:** `session_email_or_phone` and `session_dob_formatted` are stored in plaintext `SharedPreferences`. Should migrate to EncryptedSharedPreferences / DataStore + server token auth.
