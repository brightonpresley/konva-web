# KONVA — Authentication & Account Management Documentation

## 1. Overview

KONVA's authentication UI and validation logic are polished on the client side, supporting unified identifiers, international phone numbers, password complexity enforcement, and SMS Retriever auto-fill. **However, no backend authentication service, password store, or token issuer is connected.** Authentication currently constructs local sessions directly in memory and `SharedPreferences`.

---

## 2. Entry Points & Authentication Flows

### 2.1 Splash & First-Time Onboarding
- **Files:** `SplashAndLandingScreens.kt`, `OnboardingScreen.kt`, `KonvaAppViewModel.kt`
- `KonvaSplashScreen` waits `1350ms` and triggers `completeSplash()`.
- `KonvaAppViewModel` checks `SharedPreferences("konva_app_prefs")`:
  - If `session_uid` is non-blank -> restores `KonvaUser` and routes directly to `AppScreen.DASHBOARD`.
  - Else if `onboarding_completed == true` -> routes to `AppScreen.LANDING`.
  - Else -> routes to `AppScreen.ONBOARDING` (4 slides; Skip or Get Started persists `onboarding_completed = true` and opens `LANDING`).

### 2.2 Registration Flow (`RegistrationScreen.kt` + `KonvaAppViewModel`)
Two-step registration inside `RegistrationScreen`:

**Step 1 — Account Details (`RegistrationFormStep.DETAILS`):**
1. **Full Name:** Must be non-blank (`fullName`).
2. **Username (`@handle`):** Normalized via `normalizeHandle` -> lowercase, prefixed with `@`, minimum 3 chars after `@`.
3. **Email:** Checked against `Patterns.EMAIL_ADDRESS` (or `.contains("@") && .contains(".")` fallback for Robolectric).
4. **Phone Number:** Country picker (`240+` countries in `KonvaCountryCatalog`) or manual dial code entry; validated & formatted to strict **E.164** using `PhoneNumberUtil` (`libphonenumber`).
5. **Password:** Validated via `PasswordComplexityValidator`:
   - Minimum 8 characters
   - At least 1 uppercase letter, 1 lowercase letter, 1 digit, 1 special character
   - No whitespace
   - Live strength meter (`WEAK`, `MEDIUM`, `STRONG`).
6. **Date of Birth (`MM/DD/YY`):**
   - Parsed by `parseDobAndCheckMinAge` (two-digit year cutoff: `yy <= currentTwoDigitYear -> 2000 + yy`, else `1900 + yy`; strict `Calendar.isLenient = false`).
   - Enforces **minimum age >= 13 years** (`validateRegistrationInputs`).
   - **Important:** `isAgeVerified18Plus` on `KonvaUser` is ALWAYS initialized to `false` during registration—even if the entered DOB is `18+`. Adult `18+` access requires a second explicit verification in `PlugAgeVerificationCard`.
7. **Terms & Privacy Agreement Checkbox:** Must be checked (`acceptedTerms = true`).

**Step 2 — Verification (`RegistrationFormStep.VERIFICATION`):**
- **Phone SMS OTP:**
  - `RegistrationScreen` dynamically registers an Android `BroadcastReceiver` listening for `com.google.android.gms.auth.api.phone.SMS_RETRIEVED` (`RECEIVER_NOT_EXPORTED` on Android 13+ / API 33+), extracting `\b(\d{6})\b`.
  - Includes a `45s` resend cooldown timer (`otpCooldownSeconds`).
  - **Gap:** No SMS gateway actually sends an OTP. `completeRegistration()` only verifies `phoneOtpCode.length == 6`—**any 6 digits are accepted**.
- **Email Verification:**
  - Requires tapping a checkbox (`emailVerifiedConfirmed = true`) confirming receipt of a verification link.
  - **Gap:** No verification email is ever sent; it is pure user self-attestation.
- **Session Creation:** Calls `saveSession(newUser)` to `konva_app_prefs` and navigates to `AppScreen.DASHBOARD`. **The user's password is discarded and never stored or hashed anywhere.**

### 2.3 Unified Login Flow (`ui/login/LoginScreen.kt` + `LoginIdentifierResolver.kt`)
- `LoginScreen.kt` owns a dedicated `LoginViewModel` separate from `KonvaAppViewModel`.
- **Identifier Classification (`KonvaLoginIdentifierResolver.resolve`):**
  1. Contains `@` (not at index `0`) or matches `EMAIL_REGEX` -> `LoginIdentifierType.EMAIL`.
  2. Starts with `@` or contains letters/underscores matching `^[a-zA-Z0-9._]{3,30}$` -> `LoginIdentifierType.USERNAME` (normalized to `@lowercase`).
  3. Starts with `+` or digits (`[0-9\s\-().]{6,20}`) -> `LoginIdentifierType.PHONE` (parsed via `libphonenumber` into E.164).
- **Password Check:** Uses `PasswordComplexityValidator` **only for syntax/complexity** (`>= 8 chars`, etc.).
- **Critical Finding — Passwordless Authentication Bypass:**
  - `KonvaAppViewModel.validateSignInAttempt(identifier)` only checks if the resolved `userId` is in `bannedUserIds`.
  - `KonvaAppViewModel.signInUser(...)` constructs a brand new `KonvaUser` directly from the identifier string (`displayName = "Alex"`, `username = normalized`, `authMethod = resolvedType`) and signs the user in **without validating any password against any database or server**.

### 2.4 Password Recovery (`PasswordRecoveryScreen.kt`)
- 4-stage local wizard: `REQUEST_IDENTIFIER` -> `VERIFY_OTP` -> `RESET_PASSWORD` -> `COMPLETED`.
- Uses `KonvaLoginIdentifierResolver` and `PasswordComplexityValidator` + confirm-password match.
- **Limitation:** Purely UI-only. Accepts any 6-digit code and does not update any stored password or backend credential.

### 2.5 Google Sign-In (`SplashAndLandingScreens.kt` & `LoginScreen.kt`)
- Both Landing and Login screens render `KonvaGoogleAuthButton` (`Continue with Google`).
- Tapping calls `onGoogleSignInUnavailable()`, displaying snackbar string `R.string.google_signin_requires_firebase` (`"Google Sign-In requires Firebase setup. Accept the Firebase setup prompt to enable it."`).
- `androidx.credentials` and `googleid` dependencies remain commented out in `app/build.gradle.kts`.

### 2.6 Session Persistence & Sign-Out
- `KonvaAppViewModel.saveSession` writes 9 primitive strings into `SharedPreferences("konva_app_prefs")`.
- `signOut()` wipes `konva_app_prefs` (preserving `onboarding_completed = true`), resets `KonvaAppUiState` back to initial default data, and navigates to `AppScreen.LANDING`.

---

## 3. Summary Matrix of Auth Capabilities & Gaps

| Auth Feature | Status | Verified Behavior | Key Limitation / Gap |
| :--- | :--- | :--- | :--- |
| **Identifier Resolution** | Implemented (Local) | Distinguishes Email, `@username`, E.164 Phone | No backend account lookup |
| **Password Complexity UI** | Implemented (Local) | Strict 8+ char policy + strength meter | Enforced syntactically; never verified against stored credential |
| **DOB >= 13 Registration Gate** | Implemented (Local) | Rejects invalid calendar dates & age `< 13` | `yy` century heuristic breaks for ages > 100 |
| **SMS OTP Auto-Fill Receiver** | Implemented (Android) | `RECEIVER_NOT_EXPORTED` SMS broadcast hook | No SMS sent; any 6 digits pass |
| **Email Verification** | Partial / Self-Attested | Checkbox gating step 2 completion | No email dispatched or token checked |
| **Credential Verification on Login** | **Broken / Missing** | Any non-banned identifier logs in | **Zero password matching; spoofing risk** |
| **Password Recovery** | Partial (UI Only) | Multi-step OTP + complexity UI | Never resets any credential |
| **Google Sign-In** | Not Implemented | Shows Firebase setup required message | Credential Manager + Firebase Auth absent |
| **Account Roles / Claims** | Declarative Only | Defined in `firestore.rules` | Client assigns `isCreatorAccount` locally without backend verification |
