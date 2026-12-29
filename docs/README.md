# KONVA Engineering & Audit Documentation

**Operator:** Prestech Innovation  
**Product:** KONVA (Android Client + Declarative Backend Blueprints)  
**Repository Origin:** `brightonpresley/konva`  
**Audit Baseline Status:** Documentation-only audit. Zero source code, configuration, schema, or authentication files were modified.

---

## Quick Facts (Verified from Workspace)

| Attribute | Verified Value |
| :--- | :--- |
| **Application Name (`strings.xml` / `metadata.json`)** | `Konva` |
| **Root Gradle Project (`settings.gradle.kts`)** | `Konva` |
| **Android `applicationId`** | `com.aistudio.kenzo.kzmwqt` |
| **Android `namespace`** | `com.example` |
| **Platform Present on Disk** | Android (`app/`, Kotlin + Jetpack Compose + Material 3) + Declarative Schemas (`firebase-blueprint.json`, `firestore.rules`, `API_CONFIGURATION_GUIDE.md`) |
| **External Components Referenced in Docs/Contracts** | Web client (`web/src/konva-web-client.ts`), NestJS Backend (`backend/`), Dedicated Admin Portal (`https://admin.konva.app`), Supabase Storage — **none present in this workspace** |
| **SDK Targets** | `compileSdk = 36` (minor 1), `minSdk = 24`, `targetSdk = 36`, Java 11 |
| **Local Persistence** | Room SQLite (`konva_hybrid.db`, schema v2) + `SharedPreferences` (`konva_app_prefs`, `konva_chat_locks`) |
| **Cloud Backend Connected** | None active (`app/google-services.json` absent; Firebase SDK dependencies commented out; zero HTTP clients wired) |

---

## Documentation Index

### Architecture & Setup
1. [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) — Product scope, Prestech Innovation positioning, workspace reality check, and technical summary.
2. [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) — Layered architecture, offline-first sync design, and Mermaid diagrams separating implemented client paths from planned cloud services.
3. [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) — Full directory tree and package-level inventory across `app/`, `gradle/`, and root schemas.
4. [DEPENDENCIES.md](./DEPENDENCIES.md) — Active, unused-but-declared, and commented-out Gradle dependencies and plugin versions.
5. [ENVIRONMENT_CONFIGURATION.md](./ENVIRONMENT_CONFIGURATION.md) — Build configuration, `.env.example`, Secrets Gradle Plugin, `google-services` passthrough flags, and documented server env vars.

### Core Domain, Data & Security
6. [DATABASE_DOCUMENTATION.md](./DATABASE_DOCUMENTATION.md) — Room v2 tables, SharedPreferences keys, in-memory `StateFlow` stores, and the `firebase-blueprint.json` + `firestore.rules` audit.
7. [AUTHENTICATION_DOCUMENTATION.md](./AUTHENTICATION_DOCUMENTATION.md) — Registration, unified login resolver, OTP/email verification flows, password recovery, Google Sign-In stub, and credential/session gaps.
8. [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Complete external & platform API register split into connected, partially configured, credential-required, and unimplemented integrations.
9. [FEATURES_DOCUMENTATION.md](./FEATURES_DOCUMENTATION.md) — Complete feature inventory using the 5-level implementation status rubric.
10. [USER_ROLES_AND_PERMISSIONS.md](./USER_ROLES_AND_PERMISSIONS.md) — Account tiers, minor vs. 18+ gates, creator/admin claims, Android permissions, and Google Play policy notes.
11. [SECURITY_AND_PRIVACY.md](./SECURITY_AND_PRIVACY.md) — Anonymous alias model, 12-hour chat retention, Keystore chat lock analysis, Firestore rules audit, backup risks, and payment bypass findings.

### Product Experience & Subsystems
12. [NAVIGATION_AND_USER_FLOWS.md](./NAVIGATION_AND_USER_FLOWS.md) — State-driven screen routing (`AppScreen`), adaptive `NavigationBar`/`NavigationRail`, `BackHandler` behavior, and user journey diagrams.
13. [UI_UX_DESIGN_SYSTEM.md](./UI_UX_DESIGN_SYSTEM.md) — Color palette, typography (`Space Grotesk` + `Inter`), spacing/motion tokens, component catalog, and responsive layouts.
14. [STORAGE_AND_MEDIA.md](./STORAGE_AND_MEDIA.md) — Photo Picker, `FileProvider`, `VoiceNoteManager`, media context dropdown, local `recent_media`, and unimplemented Supabase uploads.
15. [NOTIFICATIONS.md](./NOTIFICATIONS.md) — In-app notification center, unread badges, 11h chat expiry warning, and absent FCM/system notification integration.
16. [PAYMENT_SYSTEM.md](./PAYMENT_SYSTEM.md) — Integer-ngwee (`ZMW`) commission calculator (`10%`/`90%`), mobile money/bank rails, K10/K30/Donation/Live Gift flows, and verification bypass audit.
17. [ADMIN_DASHBOARD.md](./ADMIN_DASHBOARD.md) — Isolated `https://admin.konva.app` architecture, `AdminAndProfileScreens.kt` reality check, and in-memory moderation hooks.

### Quality, Risk & Forward Plan
18. [TESTING_AND_QUALITY_ASSURANCE.md](./TESTING_AND_QUALITY_ASSURANCE.md) — Inventory of Robolectric, unit, and instrumentation tests, execution commands, and coverage gaps.
19. [KNOWN_ISSUES.md](./KNOWN_ISSUES.md) — Verified technical debt, broken rules, missing persistence hydration, and security flaws ranked `Critical` to `Low`.
20. [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) — 10-phase structured production blueprint with dependencies, risks, testing gates, and completion criteria.
21. [CHANGELOG.md](./CHANGELOG.md) — Evidence-based baseline ledger of repository state, migrations, and this audit.

---

## Audit Methodology & Preservation Guarantee

- Every claim in this `docs/` directory was verified directly by reading source code, Gradle files, manifests, resource XML, schemas, and tests on disk.
- Where `README.md`, `API_CONFIGURATION_GUIDE.md`, `firebase-blueprint.json`, or UI labels describe external systems (`backend/`, `web/`, `admin-portal/`, Supabase Storage, WebRTC servers, MoMo aggregators) whose source code does not exist in this workspace, those systems are explicitly marked **Not present in workspace / Unable to verify**.
- Existing application code, configuration files, environment files, and database schemas remain completely untouched.
