# KONVA — Environment & Build Configuration

## 1. Gradle & Platform Configuration Files

| File | Key Settings | Verified Behavior |
| :--- | :--- | :--- |
| **`app/build.gradle.kts`** | `namespace = "com.example"`<br>`applicationId = "com.aistudio.kenzo.kzmwqt"`<br>`buildFeatures { compose = true; buildConfig = true }` | `BuildConfig` generation is enabled; `Secrets` plugin injects `.env` keys into `BuildConfig` at compile time. |
| **`secrets { ... }`** (`app/build.gradle.kts`) | `propertiesFileName = ".env"`<br>`defaultPropertiesFileName = ".env.example"`<br>`ignoreList.addAll(listOf("sdk.*", "keytool.*", "android.*"))` | Falls back cleanly to `.env.example` when `.env` is absent. |
| **`googleServices`** (`app/build.gradle.kts`) | `missingGoogleServicesStrategy = MissingGoogleServicesStrategy.WARN` | Allows APK compilation without `app/google-services.json`. |
| **`gradle.properties`** | `googleServices.missing.passthrough=true`<br>`android.useAndroidX=true`<br>`org.gradle.jvmargs=-Xmx4096m -Dfile.encoding=UTF-8` | Prevents missing `google-services.json` from blocking debug/CI builds. |
| **`metadata.json`** | `name: "Konva"`, `majorCapabilities: ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]` | AI Studio platform sidebar metadata synced with `strings.xml`. |
| **`AndroidManifest.xml`** | `allowBackup="true"`, `usesCleartextTraffic="false"` (not overridden), `FileProvider` authority `${applicationId}.fileprovider` | Blocks cleartext HTTP by default on Android 9+ (API 28+); `FileProvider` adapts dynamically to `applicationId`. |

---

## 2. `.env.example` Inspection

Verified keys in `/.env.example` (all empty or default placeholders, **no secrets stored**):

| Variable | Value in `.env.example` | Consumed in Android Kotlin Code? |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | `""` | **No** (`BuildConfig.GEMINI_API_KEY` is never referenced) |
| `SUPABASE_URL` | `""` | **No** |
| `SUPABASE_ANON_KEY` | `""` | **No** |
| `KONVA_API_BASE_URL` | `https://api.konva.app` | **No** (`KonvaBackendContracts.kt` hardcodes `"https://api.konva.app"` directly instead of reading `BuildConfig`) |
| `KONVA_ADMIN_BASE_URL` | `https://admin.konva.app` | **No** (`KonvaBackendContracts.kt` hardcodes `"https://admin.konva.app"`) |
| `KONVA_APP_ID` | `com.aistudio.kenzo.kzmwqt` | **No** |
| `ENABLE_AGE_ASSURANCE_WEBHOOK` | `false` | **No** |

> **Note:** No `.env` file exists on disk in the workspace root (`/`).

---

## 3. Hardcoded Runtime Endpoint & Mode Config (`data/KonvaBackendContracts.kt`)

Because no `.env` or `BuildConfig` injection is wired into `KonvaBackendContracts.kt`, the client defines static defaults:
- `KonvaAppMode.CURRENT = KonvaAppMode.DEMO_OFFLINE` (note: documented in `KonvaBackendContracts.kt`; `PUBLIC_ORIGIN = "https://konva.app"`, `API_ORIGIN = "https://api.konva.app"`, `PRIVATE_ADMIN_ORIGIN = "https://admin.konva.app"`).
- `PUBLIC_WEB_DEEP_LINK_BASE = "https://konva.app"`

---

## 4. Documented Server-Side & External Variables (`API_CONFIGURATION_GUIDE.md`)

`API_CONFIGURATION_GUIDE.md` documents the following **non-Android / backend-only** environment variables required by the external platform architecture (none of these files exist on disk in this workspace):

- **Firebase:** `app/google-services.json` (Android), `FIREBASE_SERVICE_ACCOUNT_JSON` (Backend), `FIREBASE_PROJECT_ID`, `FIREBASE_WEB_API_KEY`, `VITE_FIREBASE_*` (Web), `VITE_ADMIN_FIREBASE_*` (Admin Portal).
- **Supabase:** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET_MEDIA`, `SUPABASE_STORAGE_BUCKET_VOICE`, `SUPABASE_STORAGE_BUCKET_PLUG`.
- **Payments:** `MTN_MOMO_*`, `AIRTEL_MONEY_*`, `ZAMTEL_KWACHA_*`, `BANK_TRANSFER_*`, `CARD_GATEWAY_*`, `KONVA_FINANCE_COMMISSION_BPS` (`1000`), `KONVA_MIN_PAYOUT_NGWEE` (`10000`).
- **WebRTC & Media:** `WEBRTC_SIGNALING_URL`, `WEBRTC_STUN_URL`, `WEBRTC_TURN_URL`, `WEBRTC_TURN_USERNAME`, `WEBRTC_TURN_CREDENTIAL`.
- **Moderation & Age Assurance:** `AGE_ASSURANCE_PROVIDER`, `AGE_ASSURANCE_API_KEY`, `MODERATION_PROVIDER`, `MODERATION_API_KEY`, `FCM_SERVER_KEY`.

---

## 5. Signing & Packaging Configuration (`app/build.gradle.kts`)

- `signingConfigs` defines `debugConfig` and `release` pointing to `../debug.keystore` (`debug.keystore.base64` exists at root).
- `buildTypes.release` has `isMinifyEnabled = false` and `isShrinkResources = false` — R8/ProGuard shrinking and obfuscation are currently disabled.
- `buildTypes.debug` uses `debugConfig` signing.
