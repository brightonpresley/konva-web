# KONVA — User Roles, Permissions & Play Policy Compliance

## 1. Domain User Roles & Capabilities Matrix

Roles and gates are defined across `KonvaModels.kt`, `KonvaAppViewModel.kt`, `firebase-blueprint.json`, and `firestore.rules`:

| Role / Tier | How Determined Currently (Android Client) | Target Server Authority (`firestore.rules`) | Capabilities & Restrictions |
| :--- | :--- | :--- | :--- |
| **Unauthenticated Visitor** | `currentUser == null` (`SPLASH`, `ONBOARDING`, `LANDING`, `LOGIN`, `REGISTRATION`) | `request.auth == null` | Can view onboarding, legal docs, login, registration, password recovery. Zero access to dashboard or Firestore collections. |
| **Standard Minor (`13–17`)** | Registration DOB `>= 13`, `isAgeVerified18Plus == false` | `users/{uid}.role == "STANDARD"`, `isAgeVerified18Plus == false` | Feed, Stories, Messages (`12h`), Live Discovery, Bookmarks, Follow/Block. **Blocked from Plug 18+, Creator Onboarding, and Private 18+ Drops.** |
| **Age-Verified Adult (`18+`)** | Local DOB check in `PlugAgeVerificationCard` sets `isAgeVerified18Plus = true` (volatile in memory) | `ageAssurance/{uid}.status == "VERIFIED"` + `users/{uid}.isAgeVerified18Plus == true` (server-written) | All Standard features **plus** access to Plug `18+` portal, Creator Onboarding application, K10 Paid Creator Chat, K30 Monthly Subscriptions, Donations, and Live Gifts. |
| **Creator (`Pending` / `Verified`)** | `KonvaUser.isCreatorAccount == true` + `CreatorProfile.verificationStatus` (`PENDING_REVIEW`, `VERIFIED`, `SUSPENDED`) | `users/{uid}.role == "CREATOR"`, `isVerifiedCreator == true` | Publish Plug Drops (`standard` or `18+ private`), manage Creator Studio, receive 90% net ZMW payouts. *(Currently `completeCreatorOnboarding` sets `VERIFIED` locally without backend review.)* |
| **Banned / Suspended User** | `currentUser.id in uiState.bannedUserIds` | `/bannedUsers/{uid}` exists or `isBanned == true` | Blocked at login (`validateSignInAttempt`) and signed out immediately if `banOrSuspendUser(userId)` runs; blocked from all `firestore.rules` reads/writes (`isNotBanned()`). |
| **Platform Admins (`MODERATOR`, `TRUST_SAFETY`, `FINANCE_OPS`, `SUPER_ADMIN`)** | Not accessible from Android UI | Firebase Custom Claims + `https://admin.konva.app` (`adminSessions`, `adminAuditLogs`) | Content removal, user bans, creator verification, payout settlement, audit review. **Zero client UI in APK.** |

---

## 2. Profile Privacy & Social Relationship Permissions

- **Public vs. Private Account (`UserSettingsState.isPrivateAccount`):**
  - When enabled (`isPrivateAccount = true`), incoming follow taps enqueue into `pendingFollowRequests` (`FollowRequestStatus.PENDING`) instead of immediate follow; owner approves/declines in `KonvaProfileScreen`.
- **User Blocking (`blockedUserIds`):**
  - `KonvaSocialCoordinator.blockUser()` removes blocked author's posts from visible feed and adds ID to `blockedUserIds`. Unblocking is managed inside `KonvaSettingsSubScreen`.
  - In `firestore.rules`, `isBlockedEitherWay(userA, userB)` enforces bidirectional isolation across posts, stories, and chat threads *(subject to missing `/blocks/{blockId}` rule fix)*.

---

## 3. Android System Permissions (`AndroidManifest.xml`)

| Permission | Protection Level | Declared in Manifest? | Request Mechanism in Compose | Purpose & Scope |
| :--- | :--- | :--- | :--- | :--- |
| `android.permission.INTERNET` | Normal (Install-time) | Yes | N/A | Coil / future Firebase & API networking |
| `android.permission.CAMERA` | Dangerous (Runtime) | Yes | `ActivityResultContracts.RequestPermission` in `KonvaMediaControls.kt` | In-dropdown "Take Photo" action (`TakePicture` + `FileProvider`) |
| `android.permission.RECORD_AUDIO` | Dangerous (Runtime) | Yes | `ActivityResultContracts.RequestPermission` in `KonvaMediaControls.kt` | Voice note recording (`VoiceNoteManager` `.m4a`) |
| `android.permission.POST_NOTIFICATIONS` | Dangerous (Android 13+) | **No** | Not requested | Missing because FCM / system notification channels are not implemented yet |
| `READ_EXTERNAL_STORAGE` / `READ_MEDIA_IMAGES` / `READ_MEDIA_VIDEO` | Dangerous / Storage | **No (Intentionally Omitted)** | Zero-permission `ActivityResultContracts.PickVisualMedia` & `OpenDocument` | Complies with Google Play Photo and Video Permissions Policy |

---

## 4. Google Play Policy Considerations

1. **Photo/Video Policy Compliance:** Compliant — uses Android Photo Picker (`PickVisualMedia`, `PickMultipleVisualMedia`) and System Document Picker (`OpenDocument`) with zero broad storage permissions.
2. **Age-Restricted Content (`Plug 18+`):** Currently uses self-declared DOB (`PlugAgeVerificationCard`) and mentions adult `18+` creator features. Before Google Play Store submission, Prestech Innovation must validate compliance with Play's Restricted Content / Sexual Content / UGC policies, ensure strict moderation + reporting + blocking (already modeled in UI), and consider Google Play Age Signals / third-party `AgeAssuranceProvider` verification if serving `18+` content.
3. **Real-Money Digital Content vs. Creators/Tips:** K10 chat unlocks and K30 subscriptions for digital access inside Android apps are subject to Google Play's Payments policy unless exempted or routed appropriately by jurisdiction/product classification—requires legal/Play review in Phase 10.
