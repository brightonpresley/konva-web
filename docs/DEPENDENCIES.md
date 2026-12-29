# KONVA — Dependencies & Build Toolchain

All dependency versions and plugins are managed via `gradle/libs.versions.toml`, `build.gradle.kts`, and `app/build.gradle.kts`.

---

## 1. Gradle Plugins & Core Toolchain

| Component | Version | Declared In | Status |
| :--- | :--- | :--- | :--- |
| **Android Gradle Plugin (AGP)** | `9.1.1` | `libs.versions.toml` | Active (`apply`) |
| **Kotlin Compose Compiler Plugin** | `2.4.21` | `libs.versions.toml` | Active (`apply`) |
| **KSP (`com.google.devtools.ksp`)** | `2.3.5` | `libs.versions.toml` | Active (`apply`) |
| **Secrets Gradle Plugin** | `2.0.1` | `libs.versions.toml` | Active (`apply` — reads `.env` / `.env.example`) |
| **Google Services Gradle Plugin** | `4.4.4` | `libs.versions.toml` | Active (`apply`, configured with `MissingGoogleServicesStrategy.WARN` & passthrough flag) |

### SDK Compatibility Targets (`app/build.gradle.kts`)
- `compileSdk`: `36` (`minorApiLevel = 1`)
- `minSdk`: `24` (Android 7.0 Nougat)
- `targetSdk`: `36`
- `JavaVersion.VERSION_11` (`sourceCompatibility` & `targetCompatibility`)

---

## 2. Active Android Dependencies (`app/build.gradle.kts`)

| Library | Coordinates / Catalog Key | Version | Actual Usage in Codebase |
| :--- | :--- | :--- | :--- |
| **AndroidX Core KTX** | `androidx.core:core-ktx` (`libs.androidx.core.ktx`) | `1.18.0` | `ContextCompat`, compatibility helpers |
| **Lifecycle Runtime / ViewModel Compose** | `androidx.lifecycle:*` (`libs.androidx.lifecycle.*`) | `2.8.7` | `KonvaAppViewModel`, `LoginViewModel`, `collectAsStateWithLifecycle()` |
| **Activity Compose** | `androidx.activity:activity-compose` | `1.10.1` | `enableEdgeToEdge()`, `BackHandler`, `rememberLauncherForActivityResult` |
| **Compose BOM + UI/Graphics/Material 3** | `androidx.compose:compose-bom` | `2024.09.00` | Full Compose UI & M3 (`MaterialTheme`, `Scaffold`, `NavigationBar`, `NavigationRail`, `HorizontalPager`, etc.) |
| **Material Icons (Core & Extended)** | `androidx.compose.material:material-icons-extended` | BOM | Heavy usage of `Icons.Outlined.*`, `Icons.Filled.*`, `Icons.AutoMirrored.*` |
| **Room (Runtime, KTX, Compiler KSP)** | `androidx.room:room-*` | `2.7.0` | `KonvaRoomDatabase` (`konva_hybrid.db`, 7 entities, KSP codegen) |
| **Coil Compose** | `io.coil-kt:coil-compose` | `2.7.0` | `AsyncImage` in avatars, covers, post carousels, stories |
| **DataStore Preferences** | `androidx.datastore:datastore-preferences` | `1.1.7` | **DECLARED BUT UNUSED** in Kotlin source (`SharedPreferences` is used instead) |
| **Kotlinx Coroutines Android** | `org.jetbrains.kotlinx:kotlinx-coroutines-android` | `1.10.2` | `StateFlow`, `viewModelScope`, `Dispatchers.IO`, `delay()` |
| **Google libphonenumber** | `com.googlecode.libphonenumber:libphonenumber` | `8.13.52` | Active in `KonvaCountryData.kt` & `LoginIdentifierResolver.kt` for E.164 phone parsing/validation |
| **OkHttp** | `com.squareup.okhttp3:okhttp` | `4.10.0` | **DECLARED BUT UNUSED** in Kotlin source (zero HTTP calls exist) |

---

## 3. Test Dependencies

| Library | Version | Scope |
| :--- | :--- | :--- |
| **JUnit 4** | `4.13.2` | `testImplementation` & `androidTestImplementation` |
| **AndroidX Test Core** | `1.6.1` | `testImplementation` (`ApplicationProvider`) |
| **AndroidX JUnit Ext** | `1.3.0` | `testImplementation` & `androidTestImplementation` |
| **Espresso Core** | `3.7.0` | `androidTestImplementation` |
| **Robolectric** | `4.16.1` | `testImplementation` (local JVM Compose + Room UI tests) |
| **Compose UI Test JUnit4 & Manifest** | BOM | `testImplementation`, `androidTestImplementation`, `debugImplementation` |
| **Kotlinx Coroutines Test** | `1.10.2` | `testImplementation` |

---

## 4. Commented-Out (Inactive) Dependencies in `app/build.gradle.kts` & `libs.versions.toml`

The following libraries are pre-cataloged in `gradle/libs.versions.toml` and present as commented lines in `app/build.gradle.kts`, meaning **they are NOT compiled into the APK**:

| Category | Commented Dependencies | Notes |
| :--- | :--- | :--- |
| **Navigation** | `androidx.navigation:navigation-compose` (`2.9.7`) | Client currently uses manual enum `AppScreen` state switching instead |
| **Permissions** | `com.google.accompanist:accompanist-permissions` (`0.37.0`) | Client uses standard `ActivityResultContracts.RequestPermission` |
| **CameraX** | `camera-core`, `camera-camera2`, `camera-lifecycle`, `camera-view` (`1.4.2`) | Client uses `ActivityResultContracts.TakePicture` system camera intent |
| **Networking** | `retrofit` (`2.11.0`), `converter-moshi`, `moshi-kotlin` (`1.15.2`), `okhttp-logging` (`4.12.0`) | Note version skew: active `okhttp` is `4.10.0`, commented `okhttp-logging` is `4.12.0` |
| **Location** | `play-services-location` (`21.3.0`) | Not used anywhere in code |
| **Firebase BOM** | `firebase-bom` (`34.10.0`), `firebase-ai`, `firebase-firestore`, `firebase-auth`, `firebase-appcheck-*` | **No Firebase SDKs are linked in code** |
| **Google Identity** | `androidx-credentials`, `androidx-credentials-play-services`, `googleid` (`1.1.1`) | Commented out; Google Sign-In shows an unavailable snackbar |

---

## 5. Dependency Observations & Debt

1. **Unused Compiled Libraries (`okhttp:4.10.0`, `datastore-preferences:1.1.7`):** Both increase APK size without any caller in `src/`.
2. **Version Mismatch Alert:** If `okhttp-logging` (`4.12.0` in TOML) or `retrofit` is enabled later without aligning `okhttp` (`4.10.0`), Gradle dependency resolution will bump OkHttp transitively.
3. **Missing Libraries for Documented Features:**
   - No **Firebase Cloud Messaging (`firebase-messaging`)** entry exists even in the commented catalog.
   - No **WebRTC SDK** (`stream-webrtc-android` or `io.getstream` / `org.webrtc`) exists for Live Video or Video Calls.
   - No **Supabase Kotlin SDK** exists (though signed-URL upload via Retrofit/OkHttp would suffice).
   - No **Kotlinx Serialization** plugin/dependency exists for type-safe navigation or JSON DTO serialization.
