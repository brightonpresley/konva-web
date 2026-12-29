# KONVA — Database & Persistence Documentation

KONVA currently operates with **three distinct data layers**:
1. **Active Local SQLite (Room v2 — `konva_hybrid.db`)**: Partially used for outbox messages, conversation rows, chat wallpapers, preferences, and profile caching.
2. **Active Local Key-Value (`SharedPreferences`) & Volatile In-Memory (`MutableStateFlow`)**: Actually drives almost all UI state on startup and during sessions.
3. **Declarative Cloud Schema (`firebase-blueprint.json` + `firestore.rules`)**: Blueprint for Cloud Firestore; **NOT connected or active** in Kotlin code.

---

## 1. Active Local Database: Room (`konva_hybrid.db`, Version 2)

Defined in `app/src/main/java/com/example/data/local/KonvaRoomDatabase.kt` and `KonvaRoomEntities.kt`.  
Database export configuration: `exportSchema = false`, `MIGRATION_1_2` implemented (migrates `chat_wallpapers` and `cached_profiles` from v1 -> v2).

### Tables & Columns

#### 1.1 `local_conversations` (`LocalConversationEntity`)
| Column | Type | Key / Constraints | Purpose |
| :--- | :--- | :--- | :--- |
| `threadId` | `String` | `@PrimaryKey` | Thread identifier (`t1`, `creator_dm_*`, etc.) |
| `peerUserId` | `String` | NOT NULL | Remote participant ID |
| `peerName` | `String` | NOT NULL | Display name |
| `peerHandle` | `String` | NOT NULL | `@handle` |
| `peerIsOnline` | `Boolean` | NOT NULL | Presence cache |
| `unreadCount` | `Int` | NOT NULL | Cached unread counter |
| `isChatLocked` | `Boolean` | NOT NULL | Whether thread PIN lock is enabled |
| `isPaidCreatorThread` | `Boolean` | NOT NULL | K10 creator DM flag |
| `isUnlocked` | `Boolean` | NOT NULL | K10 unlock flag |
| `expiresAtEpochMs` | `Long` | NOT NULL | 12-hour ephemeral window timestamp |
| `lastUpdatedEpochMs` | `Long` | NOT NULL | Sort order timestamp (`ORDER BY lastUpdatedEpochMs DESC`) |

#### 1.2 `local_messages` (`LocalMessageEntity`)
- **Indices:** `Index("threadId")`, `Index("pendingSync")`
- **Columns:** `id` (`@PrimaryKey`), `threadId`, `senderId`, `text`, `timestampLabel`, `createdAtEpochMs`, `expiresAtEpochMs`, `isFromCurrentUser`, `deliveryStatus`, `attachmentLabel` (`String?`), `attachmentUri` (`String?`), `isVoiceNote`, `voiceDurationSec`, `voiceLocalFilePath` (`String?`), `waveformCsv` (`String`), `pendingSync` (`Boolean`), `uploadStatus` (`MediaUploadStatus` enum: `LOCAL_ONLY`, `UPLOADING`, `UPLOADED`, `FAILED`).

#### 1.3 `cached_contacts` (`CachedContactEntity`)
- **Columns:** `userId` (`@PrimaryKey`), `displayName`, `username`, `isCreator`, `isVerifiedCreator`, `isFollowed`, `avatarUri` (`String?`), `updatedAtEpochMs`.
- **Actual Usage:** **Never read or written** anywhere in `KonvaHybridSyncRepository` or ViewModels (dead table in v2).

#### 1.4 `recent_media` (`RecentMediaEntity`)
- **Columns:** `mediaId` (`@PrimaryKey`), `ownerUserId`, `localUri`, `remoteUrl` (`String?`), `mimeType`, `durationSec` (`Int?`), `uploadStatus` (`MediaUploadStatus`), `createdAtEpochMs`.
- **Actual Usage:** **Never read or written** anywhere in `KonvaHybridSyncRepository` or ViewModels (dead table in v2).

#### 1.5 `user_preferences` (`UserPreferenceEntity`)
- **Columns:** `prefKey` (`@PrimaryKey`), `prefValue` (`String`), `updatedAtEpochMs`.
- **Actual Usage:** Exposed via `KonvaHybridSyncRepository.savePreference` / `getPreference`, but **UI toggles (`UserSettingsState`) in `KonvaAppViewModel` do NOT read/write this table**.

#### 1.6 `chat_wallpapers` (`ChatWallpaperEntity`, added in v2)
- **Columns:** `threadId` (`@PrimaryKey`), `styleId` (`ChatWallpaperStyle`: `OBSIDIAN`, `NEBULA`, `CYAN_PULSE`, `AMBER_CREATOR`, `CUSTOM_IMAGE`), `customImageUri` (`String?`), `updatedAtEpochMs`.
- **Actual Usage:** Active via `observeWallpaper(threadId)`, `upsertWallpaper()`, and `resetWallpaper()`.

#### 1.7 `cached_profiles` (`CachedProfileEntity`, added in v2)
- **Columns:** `userId` (`@PrimaryKey`), `displayName`, `username`, `bio`, `location`, `websiteUrl`, `avatarUri` (`String?`), `coverPhotoUri` (`String?`), `profileModeName`, `profileThemeId`, `followerCount`, `followingCount`, `updatedAtEpochMs`.
- **Actual Usage:** Written by `saveProfile()` during registration/profile updates, **but `getProfile()` is NEVER called during session hydration (`restoreSession`)**, so custom profile fields are lost after app kill.

### Critical Room vs. UI State Synchronization Gap
- While `KonvaHybridSyncRepository` writes conversations/messages to Room on send/sync and deletes them on `clearThreadMessages()`, **`KonvaAppViewModel` NEVER observes `observeConversations()` or `observeMessagesForThread()` on cold start.**
- Consequently, after process death, `uiState.threads` resets to hardcoded seed threads (`t1`, `t2`, `t3`), and any newly sent local messages sitting in `konva_hybrid.db` become invisible to the user!

---

## 2. Active `SharedPreferences` Stores

| Store Name | Managed By | Persisted Keys | Omissions / Risks |
| :--- | :--- | :--- | :--- |
| **`konva_app_prefs`** | `KonvaAppViewModel` | `onboarding_completed`, `session_uid`, `session_display_name`, `session_username`, `session_email_or_phone`, `session_secondary_email`, `session_auth_method`, `session_dob_formatted`, `session_country_iso`, `session_country_dial` | **Omits** `isAgeVerified18Plus`, `isCreatorAccount`, `bio`, `location`, `websiteUrl`, `avatarUri`, `coverPhotoUri`, `profileMode`, `profileThemeId`, `blockedUserIds`, `notifications`, `financialLedger`, `posts`, `stories`. |
| **`konva_chat_locks`** | `ChatLockKeystoreManager` | `pin_record_<threadId>` | Stores encrypted `"KS:<iv>:<ct>"` or unencrypted fallback `"PLAIN:<salt>:<hash>"` PIN digests. Cleartext backup enabled via `allowBackup="true"`. |

---

## 3. In-Memory State Collections (`KonvaAppUiState`)

All social, creator, live, notification, and ledger collections currently live **solely in `MutableStateFlow<KonvaAppUiState>`**:
- `posts: List<CommunityPost>` (seeded with 3 demo posts, includes embedded `comments`)
- `stories: List<StoryItem>` (seeded with 3 demo stories, 24h TTL)
- `threads: List<ChatThread>` (seeded with 3 demo threads, 12h TTL)
- `liveBroadcasts: List<LiveBroadcast>` (seeded with 2 live rooms)
- `creatorProfile: CreatorProfile?` & `plugDrops: List<PlugDrop>` (seeded with `@amara_creates` and 2 drops)
- `notifications: List<KonvaNotification>`
- `financialLedger: List<FinancialLedgerRecord>`
- `reports: List<ModerationReport>`
- `bannedUserIds: Set<String>`

---

## 4. Declarative Firestore Schema (`firebase-blueprint.json` & `firestore.rules`)

**Status: Not deployed / Zero Firestore SDK code in Android app.**

### Blueprint Collections & Relationships

```mermaid
erDiagram
    users ||--o{ posts : "authorId"
    users ||--o{ stories : "authorId"
    users ||--o| ageAssurance : "18+ assurance"
    users ||--o{ follows : "followerId / targetId"
    users ||--o{ favorites : "userId"
    users ||--o{ subscriptions : "subscriberId / creatorId"
    users ||--o{ financialLedger : "payerId / creatorId"
    users ||--o{ creatorPayouts : "creatorId"
    users ||--o{ reports : "reporterId / targetId"
    users ||--o| bannedUsers : "ban record"
    posts ||--o{ comments : "subcollection"
    threads ||--o{ messages : "subcollection (12h TTL)"
```

| Collection Path | Primary Purpose | Security Rule in `firestore.rules` |
| :--- | :--- | :--- |
| `/users/{userId}` | Profile, handle, role (`STANDARD`, `CREATOR`, `MODERATOR`, `ADMIN`), age/creator flags, country | Read if signed in & not banned; create/update self ONLY while protecting `role`, `isVerifiedCreator`, `isAgeVerified18Plus`, `isBanned`, `suspensionStatus`, `accountBalanceNgwee`, `createdAt` from client writes. |
| `/ageAssurance/{userId}` | Adult `18+` verification method, status, verifiedAt | Read self or moderator/admin; **client writes forbidden** (`allow write: if false`). |
| `/posts/{postId}` & `/posts/{postId}/comments/{commentId}` | Community feed posts, anonymous aliases, moderation status, nested comments | Read if signed in & not blocked; create if `authorId == auth.uid`; comment `authorId` checked. |
| `/stories/{storyId}` | 24h ephemeral media stories | Read if signed in & not blocked; create/delete own. |
| `/follows/{followId}` | Follow relationships & private approval state (`PENDING`, `APPROVED`, `DECLINED`) | Read/write restricted to `followerId` or `targetId`; cannot update `followerId`/`targetId`/`createdAt`. |
| `/favorites/{favId}` | Saved/bookmarked posts | **RULE BUG:** `allow read` checks `request.resource.data.userId`, which does not exist on Firestore `read` operations (must be `resource.data.userId`). |
| `/threads/{threadId}` & `/threads/{threadId}/messages/{messageId}` | Direct/paid chat threads, `expiresAt` (12h), voice/media storage paths | Participant check (`auth.uid in resource.data.participantIds`), not blocked (`isBlockedEitherWay`), paid creator gate if `isPaidCreatorThread`. |
| `/subscriptions/{subId}` | Monthly creator subscriptions (K30/mo) | Read by subscriber/creator/admin; **writes forbidden (`allow write: if false`)** — server-only. |
| `/financialLedger/{recordId}` | Immutable ZMW ngwee split ledger (`grossNgwee`, `konvaFeeNgwee`, `creatorNetNgwee`, `paymentRail`) | Read by payer/creator/admin; **writes forbidden** — server-only. |
| `/creatorPayouts/{payoutId}` | Creator payout settlement records | Read by creator or `FINANCE_OPS`/`SUPER_ADMIN`; **writes forbidden**. |
| `/reports/{reportId}` | Abuse/safety moderation queue & preserved 12h evidence snapshots | Reporter can create own (`status == 'OPEN'`); read/update restricted to moderator/admin. |
| `/bannedUsers/{userId}` | Account ban/suspension records | Read self or moderator/admin; **writes forbidden**. |
| `/adminAuditLogs/{logId}` & `/adminSessions/{sessionId}` | Admin portal audit trail & session telemetry | Read/write strictly limited to admin portal custom claims (`admin`, `MODERATOR`, `SUPER_ADMIN`, etc.). |
| `/blocks/{blockId}` *(Referenced in helper)* | Referenced in `isBlockedEitherWay(userA, userB)` | **MISSING RULE:** `/blocks/{blockId}` has no `match` block in `firestore.rules`, causing default-deny on all block writes and potentially failing block lookups. |
