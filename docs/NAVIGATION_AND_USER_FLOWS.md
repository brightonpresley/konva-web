# KONVA — Navigation & User Flows

## 1. Navigation Architecture

KONVA does **not** use Jetpack `navigation-compose` (it is commented out in `app/build.gradle.kts`). Instead, `MainActivity.kt` implements **ViewModel state-driven navigation**:

- **Top-Level Screen Enum (`AppScreen`):** `SPLASH`, `ONBOARDING`, `LANDING`, `REGISTRATION`, `LOGIN`, `DASHBOARD` — rendered via `AnimatedContent` with fade/slide transitions controlled by `KonvaTheme.tokens.motion`.
- **Dashboard Tab Enum (`DashboardTab`):** `FEED`, `LIVE`, `MESSAGES`, `PLUG`, `PROFILE` (defined in `DashboardDestinations` in `KonvaNavigation.kt`).
- **Secondary State Views:** Password Recovery (`KonvaLoginScreen` toggle inside `LOGIN`), Active Live Room (`LiveDiscoveryScreen`), Active Chat Thread (`MessagingScreen`), Settings & Account Settings (`ProfileSettingsSubScreen` enum inside `KonvaProfileScreen`).
- **System Back Handling:** `BackHandler` is explicitly wired in:
  - `OnboardingScreen.kt` (steps backward through slides `3 -> 0`)
  - `RegistrationScreen.kt` (returns from `VERIFICATION` to `DETAILS` or back to `LANDING`)
  - `LoginScreen.kt` (exits Password Recovery sub-mode back to Login or back to `LANDING`)
  - `MessagingScreen.kt` (closes active thread back to thread list)
  - `LiveDiscoveryScreen.kt` (leaves active live broadcast room back to discovery list)
  - `ProfileSettingsScreens.kt` (`KonvaSettingsSubScreen` & `KonvaAccountSettingsSubScreen` navigate back up hierarchy)

---

## 2. Adaptive Navigation Chrome (`KonvaAppShell`)

In `ui/components/KonvaNavigation.kt`:
- Uses `BoxWithConstraints` (`tokens.breakpoints.compactMaxWidth = 600.dp`):
  - **Compact (`< 600.dp`):** Renders a bottom `NavigationBar` with 5 destinations + unread message dot badge on `Messages`.
  - **Medium / Expanded (`>= 600.dp`):** Replaces bottom bar with a left-side `NavigationRail`.
- **Top App Bar:** Brand lockup (`KonvaLogoMark` + `KONVA`), quick status pills (`Plug 18+` and `Live`), and Notifications bell with unread counter badge.

---

## 3. User Flow Diagrams

### 3.1 App Entry & Authentication Flow
```mermaid
flowchart TD
    START([Cold Start / MainActivity]) --> SPLASH[SPLASH: 1350ms Animated Brand Card]
    SPLASH -->|session_uid in konva_app_prefs| DASH[DASHBOARD: FEED Tab]
    SPLASH -->|No session & onboarding_completed == false| ONB[ONBOARDING: 4 Slides]
    SPLASH -->|No session & onboarding_completed == true| LAND[LANDING]
    ONB -->|Skip / Get Started| LAND
    LAND -->|Create Account| REG1[REGISTRATION Step 1: Details + DOB >= 13 + Password + Terms]
    REG1 -->|Next| REG2[REGISTRATION Step 2: 6-digit OTP + Email Checkbox]
    REG2 -->|Complete| DASH
    LAND -->|Sign In| LOGIN[LOGIN: Email / @username / Phone]
    LOGIN -->|Forgot Password?| REC[PASSWORD RECOVERY: 4-Stage Local Wizard]
    REC -->|Back / Complete| LOGIN
    LOGIN -->|Sign In Non-Banned| DASH
    LAND -.->|Continue with Google| G_ERR[Snackbar: Requires Firebase Setup]
    LOGIN -.->|Continue with Google| G_ERR
```

### 3.2 Dashboard, Messaging, Live & Plug `18+` Flow
```mermaid
flowchart LR
    subgraph DASH["KonvaAppShell (5 Primary Tabs)"]
        FEED["FEED\nPosts + 24h Stories + Anon Composer"]
        LIVE["LIVE\nBroadcast List <-> Live Room + Gifts"]
        MSG["MESSAGES\nThread List <-> Chat Detail (12h TTL)"]
        PLUG["PLUG 18+\nDOB Age Gate -> Drops & Creator Studio"]
        PROF["PROFILE\nProfile Card <-> Settings <-> Account Settings"]
    end

    MSG -->|Locked Thread| LOCK[PIN Unlock / Keystore / Recovery Dialog]
    MSG -->|Expiry Banner| EXT[12h Paid Chat Extension A/B Dialog]
    MSG -->|Paid Creator DM| K10[K10 Unlock Dialog]
    PLUG -->|Subscribe CTA| K30[K30/mo Subscription Dialog]
    PLUG -->|Tip Creator| DON[Donation ZMW Dialog]
    LIVE -->|Send Gift| GIFT[Live Gift ZMW Dialog]
    PROF -->|Sign Out| LAND([Back to LANDING])
```
