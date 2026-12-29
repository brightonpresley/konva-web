# KONVA — Payment System & Monetization Architecture

## 1. Deterministic Financial Engine (`data/finance/KonvaCommissionCalculator.kt`)

KONVA implements an exact, integer-arithmetic financial calculator operating in **ngwee** (`1 ZMW = 100 ngwee`) to eliminate floating-point rounding drift.

### 1.1 Commission Split & Floor Rules
- **Platform Share:** `10%` (`1,000 bps` / `KONVA_COMMISSION_BPS`)
- **Creator Net Share:** `90%` (`9,000 bps` / `CREATOR_SHARE_BPS`)
- **Minimum Payout Settlement Threshold:** `K100.00` (`10,000 ngwee`)
- **Anti-Double-Deduction Safeguard (`reverifyLedgerProtection`):** Validates `grossNgwee == konvaFeeNgwee + creatorNetNgwee` and enforces strict `10% / 90%` math before marking a record verified.

### 1.2 Modeled Payment Rails (`PaymentRail` Enum)
| Enum | Display Name | Modeled Gateway Fee (`bps`) |
| :--- | :--- | :--- |
| `MTN_MOBILE_MONEY` | MTN Mobile Money (Zambia) | `150 bps` (`1.5%`) |
| `AIRTEL_MONEY` | Airtel Money (Zambia) | `150 bps` (`1.5%`) |
| `ZAMTEL_KWACHA` | Zamtel Kwacha | `150 bps` (`1.5%`) |
| `ZAMBIA_BANK_TRANSFER` | Bank Transfer (Zambia) | `100 bps` (`1.0%`) |
| `CARD_GATEWAY` | Card Gateway (Visa / Mastercard) | `290 bps` (`2.9%`) |

---

## 2. Monetization Categories & Flows

All monetization categories are defined in `MonetizationCategory` (`KonvaModels.kt`):

| Category | Price (ZMW / Ngwee) | Flow in UI (`MessagingDialogs.kt`, `PlugCreatorScreen.kt`, `LiveDiscoveryScreen.kt`, `MainActivity.kt`) |
| :--- | :--- | :--- |
| **K10 Creator Paid Chat Unlock** (`CREATOR_PAID_CHAT`) | `K10.00` (`1,000 ngwee` -> `K1.00` KONVA / `K9.00` Creator) | Unlocks a creator DM thread (`isUnlocked = true`) from Messaging or Plug Creator profile. |
| **K30 Monthly Subscription** (`MONTHLY_SUBSCRIPTION`) | `K30.00` (`3,000 ngwee` -> `K3.00` KONVA / `K27.00` Creator) | Unlocks subscriber-only `18+` Plug Drops (`isSubscribed = true`). |
| **12h Chat Extension** (`CHAT_EXTENSION`) | Configurable (default `K5.00` / `500 ngwee`) | A/B two-step flow: `submitChatExtensionPayment` (creates `PENDING_VERIFICATION` record) -> `verifyChatExtensionPayment` (extends `expiresAtEpochMs` by `+12h`). |
| **Creator Tip / Donation** (`DONATION`) | Custom ZMW (`>= K1.00`) | Triggered from Plug Creator card. |
| **Live Broadcast Gift** (`LIVE_GIFT`) | Custom ZMW (`>= K1.00`) | Triggered from active Live Room (`LiveDiscoveryScreen`). |

---

## 3. Critical Payment Findings & Integration Gaps

1. **CRITICAL — Client-Side Payment Confirmation Bypass (`MainActivity.kt`):**
   - While `KonvaMessagingMonetizationCoordinator` includes a two-step verification gate (`backendConfirmed: Boolean`), **`MainActivity.kt` (lines `206`, `227`, `276`) hardcodes `backendConfirmed = true`** inside the UI callbacks for Live Gifts, K10 Creator Chat Unlock, K30 Subscriptions, and Donations.
   - Any user typing any 6+ character string (e.g., `"123456"`) immediately unlocks paid content and credits `financialLedger` without network verification.
2. **HIGH — Global Ledger Revenue Aggregation Bug (`KonvaUiState.kt`):**
   - `creatorGrossNgwee` / `creatorNetNgwee` / `konvaCommissionNgwee` computed helpers sum **all** `VERIFIED` `FinancialLedgerRecord` items in `financialLedger` regardless of `creatorId`, rather than filtering for the active creator's `userId`.
3. **Zero Live Payment Gateway Connectivity:**
   - Endpoints `SUBMIT_PAYMENT`, `VERIFY_PAYMENT`, `SUBSCRIPTIONS`, and `CREATOR_PAYOUTS` exist only as string constants in `KonvaBackendContracts.kt`.
   - Zero MTN MoMo, Airtel Money, Zamtel, Bank, or Card SDK/webhook code exists in the workspace.
   - `financialLedger` exists only in volatile in-memory `StateFlow` (cannot survive app restart; `firestore.rules` correctly blocks client writes to `/financialLedger` and `/creatorPayouts`).
4. **Google Play Billing Policy Risk:**
   - Digital unlocks (K10 paid chat, K30 drops subscription, live gifts) distributed via Google Play require compliance review against Google Play's Payments policy before production launch.
