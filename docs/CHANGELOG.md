# KONVA — Changelog

This changelog documents **verified codebase milestones observable in the workspace**. Because the project was imported from `brightonpresley/konva` without a multi-commit history archive in the workspace context, entries reflect verified current state on disk.

---

## [Audit Baseline — Prestech Innovation Blueprint] — 2026-11-25
### Added
- Created complete project audit and architectural documentation suite under `docs/` (22 Markdown files covering architecture, databases, auth, API register, feature inventory, security, UI/UX design system, QA, known issues, and 10-phase roadmap).

### Verified Preserved
- Zero modifications made to Kotlin source files, Gradle configurations, `.env.example`, `AndroidManifest.xml`, `firebase-blueprint.json`, or `firestore.rules`.

---

## [Verified Client Baseline on Disk (`brightonpresley/konva` Import)]
### Architecture & UI
- Single-activity Jetpack Compose M3 client (`MainActivity.kt`) with custom dark obsidian/neon theme (`KonvaTheme`, `Space Grotesk` + `Inter` fonts, `bg_konva_auth_portrait`, `ic_konva_logo`, adaptive launcher icons).
- Adaptive `KonvaAppShell` switching between `NavigationBar` (`< 600.dp`) and `NavigationRail` (`>= 600.dp`), plus complete `BackHandler` support across secondary flows.
- Unified Auth screens: 4-slide `KonvaOnboardingScreen`, `KonvaLandingScreen`, `LoginRoute` (Email / `@username` / E.164 phone resolver + complexity meter), 2-step `KonvaRegistrationScreen` (DOB `>= 13`, 240+ country E.164 picker, SMS Retriever listener, email confirm), and 4-stage `KonvaPasswordRecoveryScreen`.
- Core Dashboard & Creator modules: Community Feed + Anonymous Posting + 24h Stories, Ephemeral Messaging (12h TTL + Keystore PIN Lock + `.m4a` Voice Notes + Context Media Dropdown), Live Discovery UI, Plug `18+` DOB Gate + Creator Studio, and Profile/Settings sub-screens.

### Data & Persistence
- Room SQLite schema upgraded from v1 to v2 (`MIGRATION_1_2` adding `chat_wallpapers` and `cached_profiles` to `konva_hybrid.db`).
- Deterministic integer-ngwee ZMW commission engine (`KonvaCommissionCalculator`: `10%` KONVA / `90%` Creator across 5 Zambian/Card rails).
- Declarative `firebase-blueprint.json` & `firestore.rules` authored (not yet deployed or linked to Android SDK).

### Verification & Tests
- Local JVM unit + Robolectric suite (`ExampleUnitTest`, `ExampleRobolectricTest`, `KonvaAuthRedesignTest`, `KonvaMasterUpgradeTest`, `KonvaUpgradesRobolectricTest`) stabilized (32 tests passing via `gradle :app:testDebugUnitTest`).
