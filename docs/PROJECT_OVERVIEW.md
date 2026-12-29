# KONVA — Project Overview

**Operator:** Prestech Innovation  
**Application Name:** Konva (`@string/app_name`)  
**Version Info:** `versionCode = 1`, `versionName = "1.0"` (`app/build.gradle.kts`)  
**Workspace Scope:** Native Android application (`app/`) plus declarative Firebase & API configuration specs.

---

## 1. Product Vision & Domain Summary

KONVA is designed as a multi-service social communication, ephemeral messaging, live broadcast discovery, and creator monetization platform targeted primarily at Zambia and southern/global mobile-first audiences (using Zambian Kwacha `ZMW` / `K` pricing rails alongside 240+ international dialing codes).

As observed in the codebase, UI strings, and root design documents, the intended product spans six core pillars:

1. **Authentication & Account Onboarding:** Multi-step onboarding, cinematic brand landing, email/phone/`@username` login, E.164 registration with SMS OTP & email verification, and password recovery.
2. **Community Feed & Ephemeral Stories:** Rich text/media posts, carousel attachments, hashtags, likes ("pulses"), threaded comments, bookmarks, blocking, moderation reporting, anonymous posting (`Anon #XXXX`), and 24-hour expiring stories.
3. **Private Ephemeral Messaging:** Real-time-style direct chat threads with an automatic **12-hour deletion window** (expandable via A/B paid extension), per-thread biometric/PIN **Chat Lock**, custom chat wallpapers, voice notes (`.m4a`), context-sensitive media attachments, and an offline-first SQLite outbox.
4. **KONVA Live:** Live broadcast listing, synthetic WebRTC room discovery, interactive chat inside a live room, and ZMW live gifting.
5. **KONVA Plug (18+ Creator Platform):** Age-gated (`18+`) creator showcase, creator studio onboarding/verification, K10 paid chat unlocks, K30/month subscriptions, creator drops (standard vs. private 18+ locked), and tip/donation flows calculated via a deterministic **10% KONVA / 90% Creator** ngwee commission engine.
6. **Separated Trust, Safety & Finance Administration:** Client-side admin views are explicitly stripped from the Android APK in favor of a dedicated private admin origin (`https://admin.konva.app`), backed by declarative Firestore collections (`reports`, `bannedUsers`, `adminAuditLogs`, `adminSessions`, `financialLedger`, `creatorPayouts`).

---

## 2. Workspace Reality Check (Android App vs. Documented Platform)

`README.md` and `API_CONFIGURATION_GUIDE.md` describe a multi-repo or monorepo platform including:
- `android/` (or `app/` in this workspace)
- `web/src/konva-web-client.ts`
- `backend/` (NestJS API + payment webhooks)
- `admin-portal/` (`https://admin.konva.app`)
- Supabase Storage + Firebase Project

**Verified state of the current imported workspace (`/`):**
- **Present:** Only the native Android Gradle project (`app/`), Gradle config (`build.gradle.kts`, `settings.gradle.kts`, `gradle/libs.versions.toml`, `gradle.properties`), `.env.example`, `API_CONFIGURATION_GUIDE.md`, `firebase-blueprint.json`, `firestore.rules`, `metadata.json`, `debug.keystore.base64`, and `README.md`.
- **Absent:** No `web/`, `backend/`, or `admin-portal/` source folders exist anywhere in this workspace.
- **Implication:** The Android application currently runs as an **offline-simulated, state-driven client** populated by in-memory seed data (`KonvaUiState.kt` defaults / `KonvaAppViewModel`), local Room persistence for select entities (`konva_hybrid.db`), and local `SharedPreferences` (`konva_app_prefs`, `konva_chat_locks`). Cloud auth, network API calls, payment webhooks, remote media uploads, push notifications, and WebRTC video streams are **not yet wired**.

---

## 3. Technology Stack Summary

| Layer | Implemented in Workspace | Documented / Planned (Not Active) |
| :--- | :--- | :--- |
| **UI Framework** | Jetpack Compose + Material 3 (`Compose BOM 2024.09.00`) | Web companion (TypeScript) |
| **Language & Build** | Kotlin `2.4.21`, AGP `9.1.1`, KSP `2.3.5`, Kotlin DSL | Node.js / NestJS backend |
| **State Management** | `ViewModel` + `StateFlow` (`KonvaAppViewModel`, `LoginViewModel`) | — |
| **Navigation** | State enum `AppScreen` + `AnimatedContent` + `DashboardTab` | `navigation-compose` (commented out in Gradle) |
| **Local Database** | Room `2.7.0` (`konva_hybrid.db`, 7 tables) + `SharedPreferences` | DataStore Preferences (dep declared, unused) |
| **Cloud Database** | None active | Firebase Firestore (`firebase-blueprint.json`) |
| **Authentication** | Local validation + synthetic session creation | Firebase Auth + Google Credential Manager |
| **Networking** | None active (`KonvaOfflineSyncGateway` interface only) | NestJS REST + Webhooks, OkHttp/Retrofit |
| **Media & Audio** | Android Photo Picker, `FileProvider`, `MediaRecorder`/`MediaPlayer`, Coil `2.7.0` | Supabase Storage signed URLs, WebRTC |
| **Security Crypto** | `PBKDF2WithHmacSHA256` + Android Keystore AES-256-GCM (`ChatLockKeystoreManager`) | Firebase App Check + Custom Claims |
| **Testing** | JUnit 4 + Robolectric `4.16.1` + Compose UI Test | Firebase Emulator rules suite |
