# KONVA — Notifications Architecture

## 1. Current Implementation: In-App Notification Center Only

KONVA's notification system currently operates **exclusively in memory** within `KonvaAppUiState`. There is **zero integration with Firebase Cloud Messaging (FCM)**, `NotificationManager`, `NotificationChannel`, `WorkManager`, or Android OS system tray notifications.

### 1.1 Data Models (`ui/state/KonvaModels.kt`)
- `KonvaNotification`: `id`, `title`, `message`, `timestampLabel`, `isUnread`, `category` (`SYSTEM`, `MODERATION`, `CREATOR_ALERT`, `CHAT_EXPIRY`).
- `CreatorProfile.creatorNotifications`: Separate list for creator-specific alerts (`Verified Creator`, follower/drop events).

### 1.2 UI & Interactions
- **Unread Badge (`KonvaNavigation.kt`):** Top Bar bell icon counts unread entries across `uiState.notifications` and displays a numeric `Badge`.
- **Notifications Dialog (`AdminAndProfileScreens.kt`):** `KonvaNotificationsDialog` lists all notifications, differentiates `isUnread`, and provides `markAllNotificationsRead()` (`KonvaAppViewModel`).

### 1.3 Implemented In-App Event Triggers
- **11-Hour Chat Expiry Warning (`KonvaMessagingMonetizationActions.kt`):** `sweepExpiredThreadsAndMessages` checks remaining time on active threads; when `<= 1 hour` (`3_600_000 ms`) remains and `expiryWarningSent == false`, it appends a `CHAT_EXPIRY` notification in memory.
- **Social, Moderation & Monetization Alerts:** Follows, likes, comments, K10/K30/gift events, report confirmations, and creator verification status changes append `KonvaNotification` objects into `uiState.notifications`.

---

## 2. Gaps & Missing Infrastructure

| Component | Current Status | Gap Details |
| :--- | :--- | :--- |
| **`POST_NOTIFICATIONS` Permission** | Missing | Not declared in `AndroidManifest.xml` (required for Android 13+ / API 33+ runtime prompt). |
| **FCM (`FirebaseMessagingService`)** | Not Implemented | Absent from `libs.versions.toml`, `app/build.gradle.kts`, and `AndroidManifest.xml`. (`FCM_SERVER_KEY` is only mentioned in `API_CONFIGURATION_GUIDE.md`.) |
| **OS Notification Channels** | Not Implemented | No `NotificationChannel` definitions for Messages, Social Activity, Creator Drops, or Expiry Warnings. |
| **Settings Persistence (`UserSettingsState`)** | In-Memory Only | `notificationsEnabled` and `creatorPostAlertsEnabled` toggles in `ProfileSettingsScreens.kt` reset to `true` on cold start (not wired to Room `user_preferences` or DataStore). |
| **Chat-Lock Push Privacy** | Not Implemented | Future push payload handling must suppress message body snippets for threads marked `isChatLocked == true`. |
