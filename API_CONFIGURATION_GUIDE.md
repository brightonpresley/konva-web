# KONVA — Production API Configuration Centre

**Repository Audit & Production Hosting Preparation Guide**  
**Android Package / Application ID:** `com.aistudio.konva.kxmpzq` (`namespace = "com.example"`)  
**Workspace Scope Verified from Source Code:** Android Jetpack Compose app (`app/`), Firebase Firestore rules & emulator tests (`firestore.rules`, `firestore.test.js`, `firebase.json`), documentation (`docs/`).  
**Important Repository Fact:** No `backend/` (NestJS/Node.js) or `web/` source directories exist inside this workspace. Android defines typed Retrofit API contracts (`KonvaBackendApiService.kt`, `KonvaBackendContracts.kt`, `KonvaApiDtos.kt`) and a `SupabaseSignedUploadClient` (`KonvaNetworkClient.kt`) ready to connect once the backend service is implemented and hosted.

---

## Objective 1 — Inspected Project Integration Audit

Every integration below was verified directly in source files (`app/build.gradle.kts`, `app/google-services.json`, `app/src/main/AndroidManifest.xml`, `app/src/main/java/com/example/**`, `firebase.json`, `firestore.rules`, `.env.example`, `metadata.json`).

| Integration | Code Verification Evidence | Audit Classification | Card Status Badge |
| :--- | :--- | :--- | :--- |
| **Firebase Project & Firestore** | `app/google-services.json`, `firebase_applet_config.xml`, `firebase.json`, `firestore.rules`, `KonvaFirestoreRepository.kt` | **1. Fully configured and working** (client SDK + schema + emulator-tested rules; live device verification still recommended) | `CONFIGURED` |
| **Firebase Auth & Google Sign-In** | `KonvaGoogleAuthManager.kt` (`CredentialManager` + `GetSignInWithGoogleOption`), debug SHA-1 in `app/google-services.json` | **2. Configured but not tested** (on live Play Services device; release SHA-1/256 & email/phone Firebase Auth dispatch incomplete) | `TESTING REQUIRED` |
| **Firebase App Check** | `libs.firebase.appcheck.*` commented out in `app/build.gradle.kts:122-123`; no Kotlin init | **5. Missing implementation** | `IMPLEMENTATION REQUIRED` |
| **Firebase Admin SDK** | Required by `firestore.rules` & bearer verification, but `backend/` directory & service account are absent | **4. Missing credentials** & **5. Missing implementation** | `MISSING CREDENTIAL` |
| **Supabase Storage** | `SupabaseSignedUploadClient` + `POST /api/v1/storage/signed-upload` in Android; backend endpoint & credentials absent | **3. Partially implemented** (Android upload client ready) + **4. Missing credentials** | `MISSING CREDENTIAL` |
| **KONVA Backend Hosting (NestJS)** | Retrofit contracts in `KonvaBackendApiService.kt`, `BuildConfig.KONVA_API_BASE_URL = "https://api.konva.app"` (unhosted; `UnknownHostException` in tests) | **5. Missing implementation** & **4. Missing credentials** | `NOT CONFIGURED` |
| **WebSocket Server** | Zero WebSocket code in Android (`app/src/main`); chat sync uses Firestore `.snapshots()` | **6. Not required by the existing architecture** (for chat); **5. Missing implementation** if added for WebRTC signaling | `NOT APPLICABLE` |
| **Real-Time Messaging** | Firestore `.snapshots()` + Room offline outbox (`KonvaHybridSyncRepository.kt`) + Keystore lock; no typing/presence listeners or FCM | **3. Partially implemented** | `TESTING REQUIRED` |
| **Push Notifications (FCM)** | No `firebase-messaging` dependency, no `FirebaseMessagingService`, no `POST_NOTIFICATIONS` permission | **5. Missing implementation** & **4. Missing credentials** | `IMPLEMENTATION REQUIRED` |
| **Voice & Video Calls (WebRTC)** | `RECORD_AUDIO` & `CAMERA` in manifest; placeholder dialog in `MessagingDialogs.kt`; zero WebRTC SDK or STUN/TURN | **5. Missing implementation** & **4. Missing credentials** | `IMPLEMENTATION REQUIRED` |
| **Email Service** | Zero SMTP/Resend/SendGrid SDK in workspace; `RegistrationScreen.kt` uses local confirmation checkbox | **5. Missing implementation** & **4. Missing credentials** | `IMPLEMENTATION REQUIRED` |
| **Payment Gateway & Mobile Money** | `KonvaCommissionCalculator.kt` (10%/90% ngwee math) + Retrofit DTO stubs; zero live MoMo/card/webhook SDK | **5. Missing implementation** & **4. Missing credentials** | `IMPLEMENTATION REQUIRED` |
| **Live Streaming** | `LiveDiscoveryScreen.kt` UI + synthetic `konva-rtc-*` IDs + `/api/v1/live/webrtc/signal` stub; zero streaming SDK | **5. Missing implementation** & **4. Missing credentials** | `IMPLEMENTATION REQUIRED` |
| **Google SMS Retriever API** | `SmsRetriever` BroadcastReceiver implemented in `RegistrationScreen.kt`; requires backend SMS gateway + app hash | **3. Partially implemented** | `TESTING REQUIRED` |
| **Gemini AI Studio Capability** | `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` in `metadata.json`; commented `firebase-ai` & `GEMINI_API_KEY`; no runtime AI calls | **6. Not required by the existing architecture** (Optional future capability) | `OPTIONAL` |

---

## Objective 2 & 3 — API Configuration Cards

---

### Card 1: Firebase (Auth, Firestore, FCM, Admin SDK, App Check)

1. **Service name:** Firebase (Authentication, Cloud Firestore, Firebase Cloud Messaging, Firebase Admin SDK, Firebase App Check)
2. **Purpose:** Google Sign-In (`CredentialManager` + `GetSignInWithGoogleOption`), user identity, real-time Firestore database sync, zero-trust database security, server-side token verification, and abuse protection.
3. **Integration status:**
   - **Firestore + Rules:** `1. Fully configured and working` — **`CONFIGURED`**
   - **Firebase Auth / Google Sign-In:** `2. Configured but not tested` — **`TESTING REQUIRED`** (debug SHA-1 present; release SHA-1/SHA-256 missing)
   - **Firebase Admin SDK (Backend):** `4. Missing credentials` / `5. Missing implementation` — **`MISSING CREDENTIAL`**
   - **Firebase App Check:** `5. Missing implementation` — **`IMPLEMENTATION REQUIRED`**
4. **Required API keys or configuration values:**
   - **Already Configured (Android):**
     - Firebase Project ID: `gen-lang-client-0674779214` (`project_number: 8664510875`)
     - Firestore Database ID: `ai-studio-android-konvaaa-70c22615-eec0-44f7-8eca-4b2c614f41f6`
     - Android Package: `com.aistudio.konva.kxmpzq`
     - Debug SHA-1: `006394ed08907850392d4ba0e0d7b83d2e8bd4b5`
     - Web OAuth Client ID (`default_web_client_id`): `8664510875-lsq5jmrp0305l5tkcu77epg1ivri2mtq.apps.googleusercontent.com`
   - **Missing:**
     - Release keystore SHA-1 and SHA-256 fingerprints registered in Firebase Console & refreshed `app/google-services.json`
     - Backend Firebase Admin Service Account (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` or `GOOGLE_APPLICATION_CREDENTIALS`)
     - Play Integrity / App Check debug & release registration
5. **Exact environment variable names:**
   - `FIREBASE_PROJECT_ID` (backend/hosting)
   - `FIREBASE_CLIENT_EMAIL` (backend/hosting)
   - `FIREBASE_PRIVATE_KEY` (backend/hosting)
   - `GOOGLE_APPLICATION_CREDENTIALS` (local backend dev only)
   - `FIREBASE_APPCHECK_DEBUG_TOKEN` (optional local Android debug only; ignored from APK `BuildConfig`)
6. **Exact existing file locations:**
   - `app/google-services.json`
   - `app/src/main/res/values/firebase_applet_config.xml`
   - `firebase.json`
   - `firestore.rules`
   - `firestore.test.js`
   - `app/build.gradle.kts`
   - `app/src/main/java/com/example/data/firebase/KonvaGoogleAuthManager.kt`
   - `app/src/main/java/com/example/data/firebase/KonvaFirestoreRepository.kt`
7. **Where to obtain the credentials:**
   - Firebase Console (`https://console.firebase.google.com/`) → Project `gen-lang-client-0674779214`:
     - **Project Settings → Your apps → Android app (`com.aistudio.konva.kxmpzq`)** for release SHA-1/SHA-256 and updated `google-services.json`
     - **Project Settings → Service accounts → Generate new private key** for `firebase-admin`
     - **Build → App Check** for Play Integrity enforcement
8. **Where to enter the credentials:**
   - Android config goes ONLY in `app/google-services.json` and `app/src/main/res/values/firebase_applet_config.xml`.
   - Service-account credentials go ONLY in `backend/.env` (local dev) and your hosting provider's encrypted secrets UI.
9. **Credential scope:**
   - **Android:** `app/google-services.json` + `firebase_applet_config.xml` (public client config only)
   - **Backend / Hosting:** Firebase Admin SDK service-account private key & email (NEVER in Android)
10. **Connection-testing instruction:**
    - Local rules verification: run Firebase Firestore Emulator with `firebase.json` and execute `firestore.test.js` (`npm test` / `node --test`).
    - Android Auth & Firestore smoke test: run a signed debug build on a Play Services Android device, tap **Continue with Google**, verify `Firebase.auth.currentUser != null`, and publish a test post to confirm Firestore write/read succeeds.
11. **Save/configuration checklist:**
    - [x] `app/google-services.json` matches `com.aistudio.konva.kxmpzq`
    - [x] `firebase_applet_config.xml` contains `firestore_database_id`
    - [x] `firestore.rules` zero-trust rules tested
    - [ ] Add release keystore SHA-1 & SHA-256 to Firebase Console and re-download `app/google-services.json`
    - [ ] Store Firebase Admin private key exclusively in backend/hosting secrets
    - [ ] Enable `firebase-appcheck` SDK dependencies and initialize App Check for release

---

### Card 2: Supabase Storage

1. **Service name:** Supabase Storage (Signed URL Media & Voice Uploads)
2. **Purpose:** Stores user feed images/videos, Plug 18+ creator media drops, 24h stories, chat attachments, voice notes, and profile assets via short-lived backend-signed upload URLs.
3. **Integration status:** `3. Partially implemented` (Android client `SupabaseSignedUploadClient` ready) + `4. Missing credentials` — **`MISSING CREDENTIAL`**
4. **Required API keys or configuration values:**
   - Supabase Project URL (`https://<project-ref>.supabase.co`)
   - Supabase Publishable / Anon Key (only if public bucket metadata or Web client needs it)
   - Supabase Service Role Key (**backend-only**; mints signed upload URLs via `/api/v1/storage/signed-upload`)
   - Storage buckets: `community-media`, `plug-media`, `stories-media`, `chat-attachments`, `voice-notes`, `profile-assets`
   - Bucket privacy & RLS policies (private signed reads for `plug-media` and `chat-attachments`, authenticated uploads only)
5. **Exact environment variable names:**
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY` (or legacy `SUPABASE_ANON_KEY`)
   - `SUPABASE_SERVICE_ROLE_KEY` (**backend/hosting only**)
   - `SUPABASE_STORAGE_BUCKET_MEDIA` (`community-media`)
   - `SUPABASE_STORAGE_BUCKET_PLUG` (`plug-media`)
   - `SUPABASE_STORAGE_BUCKET_STORIES` (`stories-media`)
   - `SUPABASE_STORAGE_BUCKET_CHAT` (`chat-attachments`)
   - `SUPABASE_STORAGE_BUCKET_VOICE` (`voice-notes`)
   - `SUPABASE_STORAGE_BUCKET_PROFILES` (`profile-assets`)
6. **Exact existing file locations:**
   - `app/src/main/java/com/example/data/network/KonvaNetworkClient.kt` (`SupabaseSignedUploadClient.uploadToSignedUrl`)
   - `app/src/main/java/com/example/data/network/KonvaBackendApiService.kt` (`requestSignedUploadUrl` → `POST /api/v1/storage/signed-upload`)
   - `app/src/main/java/com/example/data/KonvaBackendContracts.kt` (`SUPABASE_SIGNED_UPLOAD`, `SupabaseMediaUploadDescriptor`)
   - `app/src/main/java/com/example/ui/state/KonvaSocialActions.kt` (`publishRichPost`)
   - `.env.example`
7. **Where to obtain the credentials:**
   - Supabase Dashboard (`https://supabase.com/dashboard`) → Select project → **Project Settings → API** (`Project URL`, `Publishable / anon key`, and `service_role` secret key) and **Storage → Buckets**.
8. **Where to enter the credentials:**
   - Enter `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and bucket names in **backend `.env`** (local dev) and **hosting provider secrets** (production).
   - **NEVER** enter `SUPABASE_SERVICE_ROLE_KEY` into Android `.env`, `BuildConfig`, or `app/`.
9. **Credential scope:**
   - **Backend & Hosting ONLY** (`SUPABASE_SERVICE_ROLE_KEY` must remain strictly server-side; Android receives only short-lived `https://...` signed upload URLs from the backend).
10. **Connection-testing instruction:**
    - Once the backend `/api/v1/storage/signed-upload` endpoint is implemented and hosted, send an authenticated `POST` request with a Firebase ID token (`Authorization: Bearer <idToken>`) and payload `{ "bucket": "community-media", "objectPath": "users/test/sample.jpg", "mimeType": "image/jpeg", "requiresCreatorConsentAttestation": false }`, then verify the returned `signedUrl` accepts an HTTPS `PUT` upload from `SupabaseSignedUploadClient`.
11. **Save/configuration checklist:**
    - [x] Android `SupabaseSignedUploadClient` enforces HTTPS and streams `Uri` uploads
    - [ ] Create Supabase project & all 6 storage buckets with RLS policies
    - [ ] Implement `POST /api/v1/storage/signed-upload` in NestJS backend
    - [ ] Add `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` to backend/hosting secrets only
    - [ ] Verify end-to-end photo/video/voice upload from Android `NewPostComposerScreen`

---

### Card 3: KONVA Backend Hosting (NestJS / Node.js API)

1. **Service name:** KONVA Unified Backend Service (NestJS / Node.js)
2. **Purpose:** Handles server-verified authentication/session sync, username resolution, signed Supabase upload URLs, 18+ age-assurance attestation, payment verification webhooks, creator payouts, and isolated Super Admin (`admin.konva.app`) RBAC APIs.
3. **Integration status:** `5. Missing implementation` & `4. Missing credentials` — **`NOT CONFIGURED`** (`backend/` source code is not in this workspace; `https://api.konva.app` in `app/build.gradle.kts` is an unhosted target placeholder).
4. **Required API keys or configuration values:**
   - Production HTTPS Backend Base URL (`YOUR_PRODUCTION_BACKEND_URL` — do NOT invent until deployed)
   - Runtime port (`PORT`, e.g., `3000` or platform-injected)
   - Node environment (`NODE_ENV=production`)
   - Database connection string (`DATABASE_URL` if NestJS uses Postgres/Prisma alongside Firestore)
   - CORS allowed origins (`CORS_ALLOWED_ORIGINS`, strictly listing approved origins such as `https://konva.app` and `https://admin.konva.app`)
   - TLS/HTTPS termination (mandatory; Android `AndroidManifest.xml` blocks cleartext HTTP)
   - Firebase Admin credentials & JWT/webhook secrets
   - **Standard NestJS Hosting Build / Start Commands (for your separate `backend/` repo):**
     - Build: `npm ci && npm run build`
     - Start (Production): `npm run start:prod` (`node dist/main`)
5. **Exact environment variable names:**
   - `KONVA_API_BASE_URL` (Android build/config placeholder `YOUR_PRODUCTION_BACKEND_URL` when hosted)
   - `KONVA_ADMIN_BASE_URL` (`YOUR_ADMIN_PORTAL_URL`)
   - `NODE_ENV`
   - `PORT`
   - `DATABASE_URL`
   - `CORS_ALLOWED_ORIGINS`
   - `JWT_SECRET`
6. **Exact existing file locations:**
   - `app/build.gradle.kts` (`buildConfigField("String", "KONVA_API_BASE_URL", ...)` & `secrets.ignoreList`)
   - `app/src/main/java/com/example/data/KonvaBackendContracts.kt` (`KonvaBackendEndpoints`)
   - `app/src/main/java/com/example/data/network/KonvaBackendApiService.kt`
   - `app/src/main/java/com/example/data/network/KonvaNetworkClient.kt` (`FirebaseAuthBearerInterceptor`)
   - `app/src/main/java/com/example/data/network/KonvaApiDtos.kt`
   - `.env.example`
7. **Where to obtain the credentials:**
   - From your backend cloud hosting provider (e.g., Google Cloud Run, Railway, Render, Fly.io) after deploying the NestJS repository, plus your managed database provider (e.g., Supabase Postgres / Cloud SQL) for `DATABASE_URL`.
8. **Where to enter the credentials:**
   - Hosting provider environment/secrets panel for `PORT`, `NODE_ENV`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, and server secrets.
   - Update Android `KONVA_API_BASE_URL` in `app/build.gradle.kts` (or build-time `.env` wiring) ONLY after your production HTTPS backend URL is live.
9. **Credential scope:**
   - **Android:** Public HTTPS base URL (`KONVA_API_BASE_URL`) only.
   - **Backend / Hosting:** `DATABASE_URL`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `PORT`, and all private keys.
10. **Connection-testing instruction:**
    - After deploying NestJS with HTTPS, run `curl -i https://<your-production-backend-url>/api/v1/posts` (expecting `401 Unauthorized` without a Firebase ID token, proving auth middleware & TLS are active), then test from Android with a signed-in Google account.
11. **Save/configuration checklist:**
    - [x] Android Retrofit interfaces, DTOs, and `FirebaseAuthBearerInterceptor` implemented
    - [ ] Build/deploy NestJS backend outside this Android workspace
    - [ ] Configure HTTPS TLS certificate and strict `CORS_ALLOWED_ORIGINS`
    - [ ] Configure `DATABASE_URL` and Firebase Admin SDK in hosting secrets
    - [ ] Replace unhosted backend URL placeholder with live `https://...` production URL
    - [ ] Run authenticated Android ↔ Backend API smoke tests

---

### Card 4: Real-Time Messaging

1. **Service name:** KONVA Real-Time Private Messaging (Firestore Listeners + Room Offline Outbox)
2. **Purpose:** 12-hour encrypted-lock private messaging, offline-first queuing, deduplication, and real-time conversation/message delivery between authenticated users.
3. **Integration status:** `3. Partially implemented` — **`TESTING REQUIRED`** (Firestore `.snapshots()` real-time listeners + Room outbox work in code; live typing indicators, live presence listeners, and push alerts are not yet implemented).
4. **Required API keys or configuration values:**
   - Uses existing Firebase project (`gen-lang-client-0674779214`) and Firestore database (`ai-studio-android-konvaaa-70c22615-eec0-44f7-8eca-4b2c614f41f6`) — **no extra messaging provider SDK needed**.
   - Media attachments in chat rely on Supabase Storage signed upload URLs (Card 2).
   - Background push notifications rely on FCM (Card 5).
   - **Code additions still needed if desired:** Firestore `typing` / `presence` fields + rule updates in `firestore.rules`, and server-side 12-hour retention scheduler/endpoint (`/api/v1/chats/retention/clear`).
5. **Exact environment variable names:**
   - Inherits Card 1 (`FIREBASE_*`), Card 2 (`SUPABASE_*` for chat media), and Card 3 (`KONVA_API_BASE_URL` for `/api/v1/chats/sync` & `/api/v1/chats/retention/clear`).
   - No separate third-party chat vendor key required.
6. **Exact existing file locations:**
   - `app/src/main/java/com/example/data/firebase/KonvaFirestoreRepository.kt` (`observeThreadsForCurrentUser`, `observeThreadMessages`, `sendChatMessage`)
   - `app/src/main/java/com/example/data/sync/KonvaHybridSyncRepository.kt`
   - `app/src/main/java/com/example/data/network/KonvaCloudSyncGateway.kt`
   - `app/src/main/java/com/example/data/security/ChatLockKeystoreManager.kt`
   - `firestore.rules` (`match /threads/{threadId}` & `match /messages/{messageId}`)
7. **Where to obtain the credentials:**
   - Already covered by your existing Firebase project (`gen-lang-client-0674779214`).
8. **Where to enter the credentials:**
   - No new credentials required beyond Card 1 (Firebase), Card 2 (Supabase for media), and Card 5 (FCM for offline push).
9. **Credential scope:**
   - **Android:** Uses `app/google-services.json` and `firebase_applet_config.xml`.
   - **Backend:** Uses Firebase Admin SDK for `/api/v1/chats/sync`, `/api/v1/chats/extensions/verify-payment`, and `/api/v1/chats/retention/clear`.
10. **Connection-testing instruction:**
    - Sign in on two Android test accounts with mutual follow (or K10 creator unlock), create a thread, send messages while toggling airplane mode off/on, and confirm Firestore `threads/{id}/messages` updates in real time across both devices.
11. **Save/configuration checklist:**
    - [x] Firestore `.snapshots()` listeners implemented in `KonvaFirestoreRepository.kt`
    - [x] Room offline outbox + deduplication implemented in `KonvaHybridSyncRepository.kt`
    - [x] `firestore.rules` enforces mutual follow / K10 unlock & participant-only access
    - [ ] Add live typing indicator & online presence sync (if required for launch)
    - [ ] Wire FCM push delivery for closed-app messages (Card 5)

---

### Card 5: Push Notifications (Firebase Cloud Messaging)

1. **Service name:** Firebase Cloud Messaging (FCM)
2. **Purpose:** Delivers OS push notifications for new private messages, 11-hour chat expiration warnings, creator drops, and live broadcast alerts when the app is backgrounded or closed.
3. **Integration status:** `5. Missing implementation` & `4. Missing credentials` — **`IMPLEMENTATION REQUIRED`**
4. **Required API keys or configuration values:**
   - **Android:**
     - Add `firebase-messaging` to `gradle/libs.versions.toml` and `app/build.gradle.kts`
     - Add `<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />` to `AndroidManifest.xml` + Android 13+ runtime permission launcher
     - Implement a `FirebaseMessagingService` subclass, OS `NotificationChannel`s, FCM device token sync to Firestore/backend, and **locked-chat payload redaction**
   - **Backend:**
     - Firebase Admin SDK (`firebase-admin` Messaging API, HTTP v1 — legacy `FCM_SERVER_KEY` is deprecated by Google)
5. **Exact environment variable names:**
   - `FIREBASE_PROJECT_ID` (backend/hosting)
   - `FIREBASE_CLIENT_EMAIL` (backend/hosting)
   - `FIREBASE_PRIVATE_KEY` (backend/hosting)
   - `GOOGLE_APPLICATION_CREDENTIALS` (local backend dev)
6. **Exact existing file locations:**
   - `app/build.gradle.kts` (`firebase-messaging` currently absent)
   - `gradle/libs.versions.toml` (`firebase-messaging` currently absent)
   - `app/src/main/AndroidManifest.xml` (`POST_NOTIFICATIONS` & service currently absent)
   - `docs/NOTIFICATIONS.md` (documents current in-memory-only notification state)
7. **Where to obtain the credentials:**
   - Firebase Console (`https://console.firebase.google.com/`) → **Project Settings → Service accounts → Generate new private key** (same Firebase Admin credentials as Card 1; ensure Cloud Messaging API v1 is enabled in Google Cloud Console).
8. **Where to enter the credentials:**
   - Android uses `app/google-services.json` automatically once `firebase-messaging` is added.
   - Backend uses Firebase Admin credentials in `backend/.env` / hosting secrets.
9. **Credential scope:**
   - **Android:** `google-services.json` only.
   - **Backend / Hosting:** Firebase Admin service-account credentials.
10. **Connection-testing instruction:**
    - After implementing `FirebaseMessagingService` and registering the FCM token, use Firebase Console → **Engage → Messaging → Send test message** targeting the device's FCM registration token, and verify notification delivery + locked-chat content redaction.
11. **Save/configuration checklist:**
    - [ ] Add `firebase-messaging` dependency to `libs.versions.toml` and `app/build.gradle.kts`
    - [ ] Declare `POST_NOTIFICATIONS` in `AndroidManifest.xml` and request runtime permission on Android 13+
    - [ ] Implement `KonvaMessagingService : FirebaseMessagingService` and notification channels
    - [ ] Configure `firebase-admin` messaging sender on NestJS backend
    - [ ] Verify locked-thread notifications hide sensitive message previews

---

### Card 6: Voice and Video Calls (WebRTC)

1. **Service name:** WebRTC Peer-to-Peer Voice & Video Calling (STUN / TURN / Signaling)
2. **Purpose:** Powers encrypted 1:1 audio/video calls from private chat threads (`MessagingDialogs.kt`).
3. **Integration status:** `5. Missing implementation` & `4. Missing credentials` — **`IMPLEMENTATION REQUIRED`** (UI dialog & `CAMERA`/`RECORD_AUDIO` permissions exist, but zero WebRTC SDK, signaling WebSocket, or STUN/TURN servers are configured).
4. **Required API keys or configuration values:**
   - WebRTC Android SDK (e.g., `io.getstream:stream-webrtc-android` — not yet in `libs.versions.toml`)
   - STUN server URL (`WEBRTC_STUN_URL`)
   - TURN server URL (`WEBRTC_TURN_URL`)
   - TURN username (`WEBRTC_TURN_USERNAME`) — preferably time-limited HMAC TURN REST credentials minted by backend
   - TURN credential (`WEBRTC_TURN_CREDENTIAL`)
   - Authenticated WebSocket signaling server endpoint (`WEBRTC_SIGNALING_URL`, `wss://...`)
5. **Exact environment variable names:**
   - `WEBRTC_SIGNALING_URL`
   - `WEBRTC_STUN_URL`
   - `WEBRTC_TURN_URL`
   - `WEBRTC_TURN_USERNAME`
   - `WEBRTC_TURN_CREDENTIAL`
6. **Exact existing file locations:**
   - `app/src/main/AndroidManifest.xml` (`CAMERA` and `RECORD_AUDIO` declared)
   - `app/src/main/java/com/example/ui/screens/MessagingDialogs.kt` (explanatory placeholder dialog)
   - `app/src/main/java/com/example/data/KonvaBackendContracts.kt` (`NestJsWebRtcSessionDescriptor`, `LIVE_WEBRTC_SIGNALING`)
   - `app/src/main/java/com/example/data/network/KonvaBackendApiService.kt` (`signalWebRtc`)
7. **Where to obtain the credentials:**
   - Choose and provision a TURN/ICE provider (e.g., self-hosted `coturn`, Metered.ca, Cloudflare Calls, or Twilio Network Traversal) and deploy a WebSocket signaling gateway on your NestJS backend.
8. **Where to enter the credentials:**
   - Enter `WEBRTC_TURN_URL`, `WEBRTC_TURN_USERNAME`, `WEBRTC_TURN_CREDENTIAL`, `WEBRTC_STUN_URL`, and `WEBRTC_SIGNALING_URL` in **backend `.env` and hosting provider secrets**.
   - Backend should mint short-lived ICE/TURN credentials per authenticated call session rather than embedding static TURN passwords inside the APK.
9. **Credential scope:**
   - **Backend / Hosting:** TURN secret / credentials and signaling server auth.
   - **Android:** Receives short-lived ICE server config and `wss://` signaling URL only after authenticated session start.
10. **Connection-testing instruction:**
    - Test ICE gathering (`stun:` + `turn:` relay candidates) across two separate cellular/NAT networks (not same Wi-Fi) using Trickle ICE or two signed-in Android devices once the WebRTC SDK and signaling server are wired.
11. **Save/configuration checklist:**
    - [ ] Add WebRTC Android dependency to `libs.versions.toml` and `app/build.gradle.kts`
    - [ ] Implement WebSocket signaling service on NestJS backend & Android client
    - [ ] Provision STUN + TURN server and store TURN credentials in backend/hosting secrets
    - [ ] Mint ephemeral TURN credentials per authenticated user call session
    - [ ] Test relay call connection across symmetric NAT / mobile data

---

### Card 7: Email Service

1. **Service name:** Transactional Email Service (Verification, Recovery, Security & Creator Alerts)
2. **Purpose:** Sends account verification emails, password recovery codes, security notifications, and creator payout notices.
3. **Integration status:** `5. Missing implementation` & `4. Missing credentials` — **`IMPLEMENTATION REQUIRED`** (zero email provider SDK or SMTP code exists in the workspace; `RegistrationScreen.kt` currently uses a manual confirmation checkbox).
4. **Required API keys or configuration values:**
   - Choice of transactional email provider (e.g., Resend, Postmark, SendGrid, AWS SES, or SMTP) **or** Firebase Auth `sendEmailVerification()` / `sendPasswordResetEmail()`
   - Email provider API key (`EMAIL_API_KEY`) or SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`)
   - Verified sender address (`EMAIL_FROM_ADDRESS`) with domain DNS SPF, DKIM, and DMARC records
5. **Exact environment variable names:**
   - `EMAIL_PROVIDER`
   - `EMAIL_API_KEY`
   - `EMAIL_FROM_ADDRESS`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (if using SMTP)
6. **Exact existing file locations:**
   - `app/src/main/java/com/example/ui/screens/RegistrationScreen.kt` (email input + confirmation card UI)
   - `app/src/main/java/com/example/ui/state/KonvaAppViewModel.kt` (`emailVerificationConfirmed` state; no email dispatch call)
7. **Where to obtain the credentials:**
   - From your chosen email provider dashboard (e.g., Resend / SendGrid / Postmark / AWS SES) after verifying your sending domain's DNS records, or via Firebase Console → **Authentication → Templates** if delegating verification/reset emails to Firebase Auth.
8. **Where to enter the credentials:**
   - Enter all email API keys / SMTP passwords in **backend `.env` and hosting provider secrets ONLY** (never in Android).
9. **Credential scope:**
   - **Backend / Hosting ONLY** (zero email keys in Android).
10. **Connection-testing instruction:**
    - Trigger a test verification or recovery email from the backend service to a controlled inbox and verify SPF/DKIM pass headers and non-spam delivery.
11. **Save/configuration checklist:**
    - [ ] Decide between Firebase Auth built-in email flows vs NestJS transactional email provider
    - [ ] Verify sending domain SPF, DKIM, and DMARC DNS records
    - [ ] Add `EMAIL_API_KEY` / SMTP secrets to backend/hosting secret manager
    - [ ] Replace client-side `emailVerificationConfirmed` checkbox check with real server/Firebase `emailVerified` check

---

### Card 8: Payment Gateway (Mobile Money, Bank & Card Payments)

1. **Service name:** Payment Gateway & Zambia Mobile Money / Card Processor
2. **Purpose:** Server-verified settlement for K10 Creator Paid Chat unlocks, K30 monthly Creator Subscriptions, 12-hour chat extensions, donations, live gifts, and 10%/90% creator payouts.
3. **Integration status:** `5. Missing implementation` & `4. Missing credentials` — **`IMPLEMENTATION REQUIRED`** (`KonvaCommissionCalculator.kt` and Retrofit verification endpoints exist, but zero real payment gateway SDK or webhook verification code exists; `firestore.rules` locks `financialLedger`, `subscriptions`, and `creatorPayouts` to backend writes).
4. **Required API keys or configuration values:**
   - Merchant/aggregator public & secret keys for approved rails (`MTN_MOBILE_MONEY`, `AIRTEL_MONEY`, `ZAMTEL_KWACHA`, `ZAMBIA_BANK_TRANSFER`, `CARD_GATEWAY`)
   - Webhook signing secret (`KONVA_PAYMENT_WEBHOOK_SECRET`) to verify server-to-server callbacks before crediting `financialLedger` or unlocking paid threads/subscriptions
   - Sandbox vs Production mode toggle and backend webhook callback URL (`https://<your-production-backend-url>/api/v1/payments/webhook`)
   - Note: Also review **Google Play Billing Library** compliance requirements if selling digital unlocks inside a Google Play-distributed build.
5. **Exact environment variable names:**
   - `KONVA_PAYMENT_WEBHOOK_SECRET`
   - `PAYMENT_GATEWAY_PUBLIC_KEY`
   - `PAYMENT_GATEWAY_SECRET_KEY`
   - `MTN_MOMO_API_USER`, `MTN_MOMO_API_KEY`, `MTN_MOMO_SUBSCRIPTION_KEY` (if integrating MTN MoMo directly)
   - `AIRTEL_MONEY_CLIENT_ID`, `AIRTEL_MONEY_CLIENT_SECRET` (if integrating Airtel Money directly)
   - `ZAMTEL_KWACHA_MERCHANT_ID`, `ZAMTEL_KWACHA_API_KEY` (if integrating Zamtel directly)
6. **Exact existing file locations:**
   - `app/src/main/java/com/example/data/finance/KonvaCommissionCalculator.kt`
   - `app/src/main/java/com/example/data/network/KonvaBackendApiService.kt` (`verifyChatExtension`, `verifyPaidCreatorMessage`, `verifyCreatorSubscription`, `verifyDonationOrGift`, `requestCreatorPayout`)
   - `app/src/main/java/com/example/ui/state/KonvaMessagingMonetizationActions.kt`
   - `firestore.rules` (`subscriptions`, `financialLedger`, `creatorPayouts` write-locked)
7. **Where to obtain the credentials:**
   - From your registered payment aggregator or operator merchant portals (MTN MoMo Developer/Merchant Portal, Airtel Money Africa Developer Portal, Zamtel Merchant Onboarding, or licensed Zambian/international card aggregator).
8. **Where to enter the credentials:**
   - **Backend `.env` and hosting provider secrets ONLY**.
   - **CRITICAL:** Never verify payments on the Android client (`backendConfirmed` must be driven strictly by verified backend responses).
9. **Credential scope:**
   - **Backend / Hosting ONLY** for all secret keys, API credentials, and `KONVA_PAYMENT_WEBHOOK_SECRET`.
   - **Android:** Receives only payment checkout session IDs / status responses from the KONVA backend.
10. **Connection-testing instruction:**
    - Use your payment provider's sandbox environment to execute a K10 test transaction, verify HMAC/signature validation on the backend webhook handler, and confirm Firestore `financialLedger` receives an immutable server-written record before Android unlocks the thread.
11. **Save/configuration checklist:**
    - [ ] Implement payment initiation & signed webhook endpoints in NestJS backend
    - [ ] Store gateway secrets & `KONVA_PAYMENT_WEBHOOK_SECRET` in hosting secret manager
    - [ ] Remove any client-side `backendConfirmed = true` bypass in Android UI callbacks
    - [ ] Verify sandbox transactions end-to-end and audit 10%/90% ngwee ledger entries

---

### Card 9: Live Streaming (Plug 18+ Broadcasts)

1. **Service name:** KONVA Live Streaming (Real-Time Creator Broadcasts)
2. **Purpose:** Powers 18+ verified creator live video broadcasts and viewer playback in Plug & KONVA Live (`LiveDiscoveryScreen.kt`, `PlugCreatorScreen.kt`).
3. **Integration status:** `5. Missing implementation` & `4. Missing credentials` — **`IMPLEMENTATION REQUIRED`** (UI viewport `live_webrtc_viewport` and Retrofit stub `/api/v1/live/webrtc/signal` exist, but zero real-time streaming/SFU SDK is integrated).
4. **Required API keys or configuration values:**
   - Live streaming SFU / WebRTC media server URL & API credentials (e.g., LiveKit, Agora, Cloudflare Stream/Calls, or self-hosted WebRTC SFU + TURN from Card 6)
   - Server-minted room/publisher access tokens so only verified 18+ creators can publish and authorized viewers can subscribe
5. **Exact environment variable names:**
   - `LIVE_STREAM_HOST_URL`
   - `LIVE_STREAM_API_KEY`
   - `LIVE_STREAM_API_SECRET`
   - Plus WebRTC STUN/TURN & signaling variables (`WEBRTC_SIGNALING_URL`, `WEBRTC_STUN_URL`, `WEBRTC_TURN_URL`, `WEBRTC_TURN_USERNAME`, `WEBRTC_TURN_CREDENTIAL`) if using WebRTC SFU
6. **Exact existing file locations:**
   - `app/src/main/java/com/example/ui/screens/LiveDiscoveryScreen.kt`
   - `app/src/main/java/com/example/ui/screens/PlugCreatorScreen.kt`
   - `app/src/main/java/com/example/data/KonvaBackendContracts.kt` (`LIVE_WEBRTC_SIGNALING`, `NestJsWebRtcSessionDescriptor`)
   - `app/src/main/java/com/example/data/network/KonvaBackendApiService.kt` (`signalWebRtc`)
   - `app/src/main/java/com/example/ui/state/KonvaAppViewModel.kt` (`startCreatorLiveBroadcast`)
7. **Where to obtain the credentials:**
   - From your selected live media infrastructure provider dashboard (or self-hosted LiveKit / mediasoup SFU deployment).
8. **Where to enter the credentials:**
   - Store `LIVE_STREAM_API_KEY`, `LIVE_STREAM_API_SECRET`, and `LIVE_STREAM_HOST_URL` in **backend `.env` and hosting provider secrets**.
   - Android requests a short-lived room join token from the KONVA backend after age/session checks.
9. **Credential scope:**
   - **Backend / Hosting:** `LIVE_STREAM_API_SECRET` & token minting.
   - **Android:** Short-lived per-room subscriber/broadcaster token + public stream endpoint only.
10. **Connection-testing instruction:**
    - Start a broadcast from an age-verified 18+ creator test account, confirm the backend issues a scoped publisher token, and verify a second authenticated 18+ viewer account receives live audio/video frames.
11. **Save/configuration checklist:**
    - [ ] Select & add Android live-streaming SDK (WebRTC/LiveKit/etc.) to `app/build.gradle.kts`
    - [ ] Implement backend room creation, 18+ gate verification, and short-lived token issuance
    - [ ] Store streaming API secrets in hosting secret manager
    - [ ] Test live broadcast publish, viewer playback, live chat, and host termination

---

### Card 10: Other Verified Project Integrations

#### 10A. Google Android SMS Retriever API
1. **Service name:** Google Play Services SMS Retriever API (`play-services-auth-api-phone`)
2. **Purpose:** Zero-permission automatic 6-digit OTP extraction during user registration (`RegistrationScreen.kt`).
3. **Integration status:** `3. Partially implemented` — **`TESTING REQUIRED`** (Android `BroadcastReceiver` + `SmsRetriever.getClient(context).startSmsRetriever()` is implemented; requires backend SMS gateway + app signature hash).
4. **Required API keys or configuration values:**
   - No Android API key required.
   - 11-character Android App Signature Hash derived from release/debug signing certificate appended to backend OTP SMS text (`<#> Your KONVA verification code is 123456 <AppHash>`).
   - Backend SMS gateway API key (`SMS_GATEWAY_API_KEY`) or Firebase Phone Auth.
5. **Exact environment variable names:**
   - `SMS_GATEWAY_API_KEY` (backend/hosting only)
   - `SMS_APP_SIGNATURE_HASH` (backend config)
6. **Exact existing file locations:**
   - `app/build.gradle.kts` (`libs.play.services.auth.api.phone`)
   - `app/src/main/java/com/example/ui/screens/RegistrationScreen.kt` (`SMS_RETRIEVED_ACTION` receiver & `extractKonvaOtpFromSms`)
   - `app/src/test/java/com/example/KonvaApiIntegrationTest.kt`
7. **Where to obtain the credentials:** Compute the 11-character hash from your Play App Signing / upload keystore (`AppSignatureHelper`), and obtain `SMS_GATEWAY_API_KEY` from your SMS provider (or use Firebase Phone Auth).
8. **Where to enter the credentials:** Backend `.env` and hosting provider secrets only.
9. **Credential scope:** **Backend / Hosting ONLY** (`SMS_GATEWAY_API_KEY`); Android needs no secret key.
10. **Connection-testing instruction:** Send a formatted `<#>` SMS containing your debug app hash to a test Android device on the registration verification step and verify the 6-digit code auto-populates.
11. **Save/configuration checklist:**
    - [x] Android `SmsRetriever` receiver & parser implemented and unit tested
    - [ ] Configure backend SMS gateway or Firebase Phone Auth OTP sender
    - [ ] Compute release 11-character App Signature Hash and set `SMS_APP_SIGNATURE_HASH` in backend

#### 10B. Gemini API Capability (Preserved AI Studio Template)
1. **Service name:** Gemini API (Preserved Platform Capability)
2. **Purpose:** Preserved `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` capability in `metadata.json` for optional future server-side AI moderation or assistant features. Currently **unused** in runtime code (`evaluateModeration` in `KonvaSocialActions.kt` is a local keyword filter).
3. **Integration status:** `6. Not required by the existing architecture` — **`OPTIONAL`**
4. **Required API keys or configuration values:** `GEMINI_API_KEY` (only if you later enable Gemini calls) or Firebase AI Logic (`libs.firebase.ai`).
5. **Exact environment variable names:** `GEMINI_API_KEY` (remains commented in `.env.example`)
6. **Exact existing file locations:** `metadata.json`, `.env.example`, `app/build.gradle.kts` (`// implementation(libs.firebase.ai)`).
7. **Where to obtain the credentials:** Google AI Studio (`https://aistudio.google.com/apikey`) or Firebase AI Logic.
8. **Where to enter the credentials:** AI Studio Secrets panel (never commit to `.env.example` or Kotlin files).
9. **Credential scope:** Server-side / AI Studio Secrets panel (or Firebase AI Logic + App Check if enabled later).
10. **Connection-testing instruction:** Not applicable unless AI moderation/generation is explicitly enabled later.
11. **Save/configuration checklist:**
    - [x] `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` preserved in `metadata.json`
    - [x] `GEMINI_API_KEY` left commented in `.env.example` (not packaged into APK)

---

## Objective 4 — API Entry Instructions (Missing Credentials Quick Reference)

### SERVICE: Firebase (Release Fingerprint + Backend Admin SDK)
- **Configuration:** Release SHA-1 / SHA-256 fingerprint (`app/google-services.json`); Firebase Admin credentials (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `GOOGLE_APPLICATION_CREDENTIALS`).
- **Status:** `TESTING REQUIRED` (Android Auth/Firestore) · `MISSING CREDENTIAL` (Backend Admin SDK).
- **Where to obtain it:** Firebase Console (`https://console.firebase.google.com/`) → Project `gen-lang-client-0674779214` → **Project Settings → Your apps** & **Service accounts → Generate new private key**.
- **Where to enter it:** Android release config goes into `app/google-services.json`; Admin service-account credentials go into `backend/.env` and your hosting provider's encrypted secrets manager.
- **Security:** Backend-only for Admin private key; never commit real service-account JSON or actual `FIREBASE_PRIVATE_KEY` values inside `app/` or `.env.example` (placeholder keys in `.env.example` are blocked from Android `BuildConfig` via `secrets.ignoreList`).

### SERVICE: Supabase Storage
- **Configuration:** `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and buckets (`community-media`, `plug-media`, `stories-media`, `chat-attachments`, `voice-notes`, `profile-assets`).
- **Status:** `MISSING CREDENTIAL`.
- **Where to obtain it:** Supabase Project Dashboard (`https://supabase.com/dashboard`) → **Project Settings → API** and **Storage → Buckets**.
- **Where to enter it:** Enter `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env` and your hosting provider's secret manager (referenced by `.env.example` Sections 2–4).
- **Security:** `SUPABASE_SERVICE_ROLE_KEY` is strictly backend-only; Android `SupabaseSignedUploadClient` receives only short-lived signed upload URLs from `/api/v1/storage/signed-upload`.

### SERVICE: KONVA Backend Hosting
- **Configuration:** `KONVA_API_BASE_URL`, `KONVA_ADMIN_BASE_URL`, `PORT`, `NODE_ENV`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `JWT_SECRET`.
- **Status:** `NOT CONFIGURED`.
- **Where to obtain it:** Your backend cloud host (e.g., Cloud Run / Railway / Render / Fly.io) + managed Postgres provider after deploying the NestJS repository.
- **Where to enter it:** Hosting secrets panel (`DATABASE_URL`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`); once live, update `KONVA_API_BASE_URL` in `app/build.gradle.kts` (line 23).
- **Security:** Must enforce HTTPS and explicit `CORS_ALLOWED_ORIGINS`.

### SERVICE: WebRTC Voice/Video Calls & Live Streaming
- **Configuration:** `WEBRTC_SIGNALING_URL`, `WEBRTC_STUN_URL`, `WEBRTC_TURN_URL`, `WEBRTC_TURN_USERNAME`, `WEBRTC_TURN_CREDENTIAL`, `LIVE_STREAM_HOST_URL`, `LIVE_STREAM_API_KEY`, `LIVE_STREAM_API_SECRET`.
- **Status:** `IMPLEMENTATION REQUIRED` (`MISSING CREDENTIAL`).
- **Where to obtain it:** Self-hosted `coturn` / Metered / Twilio / Cloudflare / LiveKit / Agora dashboard.
- **Where to enter it:** `backend/.env` and hosting provider secrets only.
- **Security:** Backend must mint ephemeral ICE/TURN and room join tokens per authenticated session.

### SERVICE: Email Service & Payment Gateway & SMS OTP
- **Configuration:** `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM_ADDRESS` (or SMTP vars); `KONVA_PAYMENT_WEBHOOK_SECRET`, `PAYMENT_GATEWAY_PUBLIC_KEY`, `PAYMENT_GATEWAY_SECRET_KEY`, and Mobile Money merchant vars; `SMS_GATEWAY_API_KEY`, `SMS_APP_SIGNATURE_HASH`.
- **Status:** `IMPLEMENTATION REQUIRED` (`MISSING CREDENTIAL`).
- **Where to obtain it:** Chosen Email provider (Resend/Postmark/SES), Zambia payment aggregator / MTN / Airtel / Zamtel merchant portals, and SMS gateway / Play App Signing hash.
- **Where to enter it:** `backend/.env` and hosting provider secrets only.
- **Security:** All payment secrets, webhook secrets, email keys, and SMS API keys remain 100% backend-only.

---

## Objective 6 — Super Admin Portal Architecture Readiness

- **Android App Behavior:** `ProfileSettingsScreens.kt` displays a clearly marked, **non-functional** **`KONVA SUPER ADMIN PORTAL`** card with badge **`COMING SOON`**. Normal users cannot navigate to any admin console or obtain admin privileges inside the Android APK.
- **Isolated Future Browser Portal:** `KonvaBackendContracts.kt` reserves `PRIVATE_ADMIN_ORIGIN = "https://admin.konva.app"` and contract endpoints (`/api/v1/private-admin/security-logs`, `/api/v1/private-admin/analytics`, `/api/v1/private-admin/roles`) with `SuperAdminRoleScope` (`MODERATOR`, `FINANCE_AUDITOR`, `SUPER_ADMIN`).
- **Firestore Enforcement:** `firestore.rules` already enforces `isKonvaAdmin()` via the server-managed `admins/{uid}` collection (`allow write: if false;`), blocking clients from self-assigning admin claims or reading `adminAuditLogs` / `adminSessions`.

---

## Objective 7 — Security Verification Rules

1. **No Secrets in APK / Git:** `app/build.gradle.kts` configures `secrets.ignoreList` so backend/hosting secrets (`SUPABASE_SERVICE_ROLE_KEY`, `FIREBASE_PRIVATE_KEY`, `KONVA_PAYMENT_WEBHOOK_SECRET`, `WEBRTC_TURN_CREDENTIAL`, `EMAIL_API_KEY`, `SMTP_PASS`, `DATABASE_URL`, `JWT_SECRET`) are **never** compiled into `BuildConfig`, even if defined in a root `.env`. `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), and service-account JSONs.
2. **Auth & Bearer Tokens:** Android `KonvaNetworkClient` injects Firebase Auth ID tokens (`Authorization: Bearer <idToken>`) and redacts `Authorization` & `Cookie` headers in OkHttp logging.
3. **Zero-Trust Firestore:** `firestore.rules` enforces authenticated ownership, 18+ attestation constraints, and server-only financial/admin writes.
