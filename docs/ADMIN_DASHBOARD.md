# KONVA — Admin Dashboard & Moderation Architecture

## 1. Architecture Decision: Complete Removal from Client APK

Per explicit inline comments in `ui/components/KonvaNavigation.kt` and `ui/screens/AdminAndProfileScreens.kt`, **the Admin Dashboard is intentionally excluded from the public Android application**:
- `DashboardDestinations` contains only `FEED`, `LIVE`, `MESSAGES`, `PLUG`, and `PROFILE`.
- `KonvaBackendContracts.kt` isolates administration to a separate web origin:
  - `PRIVATE_ADMIN_ORIGIN = "https://admin.konva.app"`
  - `ADMIN_REPORTS = "/api/v1/admin/reports"`
  - `ADMIN_MODERATION = "/api/v1/admin/moderation"`
  - `ADMIN_BANS = "/api/v1/admin/bans"`
  - `ADMIN_PAYOUTS = "/api/v1/admin/payouts"`

### Important Codebase Clarification: `AdminAndProfileScreens.kt`
Despite its filename (`ui/screens/AdminAndProfileScreens.kt`), this file **contains zero Admin screens**. It defines only:
1. `KonvaProfileScreen` (user profile view, edit dialog, follow approvals, settings entry point, sign-out).
2. `KonvaNotificationsDialog` (user notifications list).

---

## 2. Retained In-Memory Admin Hooks (`KonvaAppViewModel.kt`)

Although unreachable from any Android UI screen, `KonvaAppViewModel` retains four domain enforcement methods (used in unit/Robolectric tests to validate moderation behavior):
- `banOrSuspendUser(targetUserId: String, reason: String)` — Adds ID to `bannedUserIds`, logs a notification, and triggers immediate sign-out if targeting the active user.
- `setCreatorVerificationStatus(status: CreatorVerificationStatus)` — Updates `CreatorProfile.verificationStatus`.
- `terminateLiveBroadcast(broadcastId: String)` — Removes active live stream from `liveBroadcasts`.
- `togglePrivacyMode` / `unblockUser` — Profile privacy/block helpers.

---

## 3. Declarative Cloud Admin Governance (`firestore.rules` & `firebase-blueprint.json`)

The Firestore security model establishes strict separation for administrative data:
- **Admin Custom Claims (`firestore.rules`):** `isModeratorOrAdmin()` checks `admin == true` or `role in ['MODERATOR', 'TRUST_SAFETY', 'FINANCE_OPS', 'SUPER_ADMIN']`.
- **`/reports/{reportId}`:** Users can create `status == 'OPEN'` reports (including preserved 12h thread/message evidence IDs via `ChatThread.retainedForReportIds`); only moderators/admins can read or resolve reports.
- **`/bannedUsers/{userId}`:** Server/Admin-only enforcement; `isNotBanned()` blocks banned UIDs across social, messaging, and profile rules.
- **`/adminAuditLogs/{logId}` & `/adminSessions/{sessionId}`:** Strictly restricted to admin portal identities.

---

## 4. Workspace Verification Status

- **External Portal (`admin-portal/`) & Backend (`backend/`):** Referenced in `README.md` and `API_CONFIGURATION_GUIDE.md`, **but no source code exists in this workspace**. Implementation quality, RBAC enforcement, MFA, and IP allowlisting on `https://admin.konva.app` are **Unable to verify**.
