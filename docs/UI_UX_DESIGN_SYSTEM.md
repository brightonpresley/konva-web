# KONVA — UI/UX Design System

KONVA implements a dark-first, high-contrast "obsidian + neon" Material 3 design system anchored by centralized tokens in `app/src/main/java/com/example/ui/theme/`.

---

## 1. Color System (`ui/theme/Color.kt` & `KonvaTokens.kt`)

KONVA forces a unified dark color scheme (`KonvaDarkColorScheme`) across the app—dynamic Android 12+ wallpaper colors are intentionally disabled to preserve brand identity.

### Core Brand & Surface Tokens
| Token Name | Hex Code | Usage |
| :--- | :--- | :--- |
| `MidnightBlack` | `#050612` | Primary app background & auth backdrop base |
| `DeepNavy` | `#0B1026` | Card containers, input surfaces, dialogs |
| `DeepNavyElevated` | `#121836` | Elevated surfaces, dropdowns, selected chips |
| `DeepNavySoft` | `#181F42` | Secondary highlights & pills |
| `NeonMagenta` | `#F000D8` | Primary brand accent (`colorScheme.primary`), gradient start |
| `ElectricPurple` | `#8500FF` | Secondary brand gradient mid-stop & focused outlines |
| `ElectricCyan` | `#00CFFF` | Interactive links, verified accents, online badges, focused cursor |
| `PureWhite` | `#FFFFFF` | Primary text & high-contrast foregrounds |

### Neutral, Semantic & Creator Tokens
| Token Name | Hex Code | Usage |
| :--- | :--- | :--- |
| `NeutralTextSecondary` | `#B3B8CC` | Subtitles, descriptions, unselected nav items |
| `NeutralTextMuted` | `#7D859E` | Timestamps, metadata hints |
| `NeutralDisabledContainer` / `Content` | `#14182D` / `#5C637A` | Disabled button/input states |
| `SubtleBorder` / `SubtleDivider` | `#232A4A` / `#1B213D` | `1.dp` card & field hairlines |
| `SuccessMint` / `SuccessContainer` | `#00E5A3` / `#082E2B` | Success banners & strong password indicators |
| `WarningAmber` / `WarningContainer` | `#FFB800` / `#2F230A` | AI flagged status, 11h expiry warning, medium strength |
| `ErrorCrimson` / `ErrorContainer` | `#FF3B6B` / `#380C1C` | Validation errors, destructive delete/ban states |
| `CreatorGold` / `CreatorGoldBright` / `Container` | `#D4AF37` / `#F3C65F` / `#2A210B` | KONVA Plug `18+` creator badges, subscriptions, live gifts |

### Signature Gradients (`KonvaGradients`)
- `primaryAction`: Linear horizontal `NeonMagenta (#F000D8)` -> `ElectricPurple (#8500FF)` -> `ElectricCyan (#00CFFF)`.
- `heroGlow`: `MidnightBlack` -> `DeepNavy` -> `ElectricPurple (35%)`.
- `orbitalAccent`: `ElectricCyan` -> `NeonMagenta`.
- `disabledAction`: `NeutralDisabledContainer` -> `DeepNavyElevated`.

---

## 2. Typography (`ui/theme/Type.kt`)

Bundled locally in `app/src/main/res/font/`:
- **Display & Headings (`SpaceGroteskFontFamily` — `res/font/space_grotesk.ttf`):**
  - `displayLarge` (`40sp`, Bold), `displaySmall` (`32sp`, Bold), `headlineMedium` (`26sp`, SemiBold), `headlineSmall` (`22sp`, SemiBold), `titleLarge` (`19sp`, SemiBold).
- **Body, Inputs & Labels (`InterFontFamily` — `res/font/inter.ttf`):**
  - `titleMedium` (`16sp`, SemiBold), `titleSmall` (`14sp`, SemiBold), `bodyLarge` (`16sp`, Normal), `bodyMedium` (`14sp`, Normal), `bodySmall` (`12sp`, Normal), `labelLarge` (`14sp`, SemiBold), `labelMedium` (`12sp`, Medium), `labelSmall` (`11sp`, Medium).

> **Note:** Both `FontFamily` definitions map `Normal`, `Medium`, `SemiBold`, and `Bold` weights to the same single `.ttf` file (`space_grotesk.ttf` / `inter.ttf`). Weight differentiation depends on whether the bundled `.ttf` supports variable font weight axes on the target Android API level.

---

## 3. Layout, Spacing, Radii & Motion Tokens (`KonvaTokens.kt`)

- **Spacing (`dp`):** `xxs=4`, `xs=8`, `sm=12`, `md=16`, `lg=24`, `xl=32`, `xxl=48`.
- **Corner Radii (`dp`):** `sm=10`, `md=14`, `lg=20`, `xl=28`, `pill=999`.
- **Borders & Shadows:** `hairline=1.dp`, `focused=1.5.dp`, `thick=2.dp`; shadows `card=4.dp`, `elevated=10.dp`.
- **Dimensions (`dp`):** `minTouchTarget=48`, `buttonHeight=52`, `inputMinHeight=56`, `avatarSmall=36`, `avatarMedium=44`, `avatarLarge=56`, `maxAuthFormWidth=480`, `maxFeedContentWidth=760`.
- **Motion (`KonvaMotion`):** `quickMs=150`, `standardMs=240`, `slowMs=360`. Reads system `Settings.Global.ANIMATOR_DURATION_SCALE == 0f` to respect system reduced motion *(though the in-app `UserSettingsState.reducedMotionPreferred` toggle is not yet connected to `KonvaTheme`)*.

---

## 4. Component Catalog

| Category | Components | Key Visual & UX Characteristics |
| :--- | :--- | :--- |
| **Buttons (`KonvaButtons.kt`)** | `KonvaPrimaryButton`, `KonvaSecondaryButton`, `KonvaGoogleAuthButton`, `KonvaSocialAuthChip`, `KonvaStatusChip`, `KonvaPillTab` | `52.dp` height, rounded `pill` (`999.dp`), gradient fills, orbital spinner loading indicator, `minimumInteractiveComponentSize()` (>= `48.dp`). |
| **Inputs (`KonvaInputs.kt`)** | `KonvaTextField`, `KonvaPasswordField`, `KonvaPhoneField`, `KonvaOtpField`, `KonvaCheckbox`, `KonvaDropdownSelector` | Optional translucent glass sheen (`konvaGlossySheen`), clear-text `IconButton`, password mask toggle, searchable 240+ country dialog, 6-box segmented OTP field. |
| **Auth Glass & Backdrop (`KonvaAuthBackdrop.kt`)** | `KonvaAuthBackdrop`, `KonvaAuthGlassCard`, `GoogleBadgeIcon`, `KonvaLegalDocumentDialog` | Full-bleed portrait (`bg_konva_auth_portrait.png`) top-anchored to preserve all 4 faces; `BoxWithConstraints` reserves top face clearance (`168–280.dp`) on portrait or switches to split left-hero / right-form on wide tablets (`>= 600.dp` & landscape). |
| **Cards (`KonvaCards.kt`)** | `KonvaSurfaceCard`, `KonvaUserAvatar`, `KonvaProfileCard`, `KonvaPostCard`, `KonvaChatBubble`, `KonvaUploadDropzone` | `KonvaPostCard` uses `HorizontalPager` for multi-image carousels; `KonvaChatBubble` adapts asymmetric corner tails + gradient background for outgoing messages. |
| **Feedback (`KonvaFeedback.kt`)** | `KonvaOrbitalSpinner`, `KonvaLoadingIndicator`, `KonvaLoadingOverlay`, `KonvaInlineLoadingBar`, `KonvaEmptyState`, `KonvaErrorState`, `KonvaSuccessBanner`, `KonvaDialog` | Custom Canvas sweep-gradient orbital spinner matching KONVA cyan/magenta/purple brand palette. |
| **Media & Audio (`KonvaMediaControls.kt`)** | `KonvaMediaAttachmentDropdown`, `KonvaVoiceRecorderBar`, `KonvaVoiceNotePlayer` | Context-filtered attach menu (`POST_FEED`, `CHAT_MESSAGE`, `STORY`), pulsing recording indicator + live 14-bar waveform. |

---

## 5. Responsive Breakpoints & Adaptive Behavior

- `compactMaxWidth = 600.dp` / `mediumMaxWidth = 840.dp` (`KonvaBreakpoints`):
  - **Auth Screens (Onboarding, Landing, Login, Registration):** Anchor glass card at bottom in portrait (preserving portrait faces in top ~52%), or move portrait to left `62%` pane and anchor form bottom-right on wide landscape screens (`>= 600.dp` & `maxWidth > maxHeight`).
  - **Main Dashboard (`KonvaAppShell`):** Bottom `NavigationBar` below `600.dp`, side `NavigationRail` at `600.dp+`, feed & content constrained cleanly (`maxFeedContentWidth = 760.dp`).
