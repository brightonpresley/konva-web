import {
  CommissionLedgerBreakdown,
  CommissionVerificationStatus,
  HidieDeliveryPreference,
  HidieSessionRole,
  MonetizationCategory,
  PaymentRail,
  PayoutStatus,
  WhatsAppDispatchSourceType,
} from '../types/konva';

export const PLUG_DISCOVERY_CATEGORIES = [
  'After Hours',
  'Visual Studio',
  'Music & DJ',
  'Entertainment',
  'Education',
  'Gaming',
  'Lifestyle',
];

export const PLUG_CATEGORY_FILTER_OPTIONS = ['All', ...PLUG_DISCOVERY_CATEGORIES];

export const PLATFORM_COMMISSION_BPS = 1000; // 10%
export const CREATOR_PAID_MESSAGE_ZMW = 10;
export const CREATOR_SUBSCRIPTION_MONTHLY_ZMW = 30;
export const SUPPORT_LIVE_FIXED_ZMW = 20;

export const PAYMENT_RAIL_META: Record<PaymentRail, { label: string; feeRate: number }> = {
  [PaymentRail.MTN_MOBILE_MONEY]: { label: 'MTN Mobile Money (Zambia)', feeRate: 0.015 },
  [PaymentRail.AIRTEL_MONEY]: { label: 'Airtel Money (Zambia)', feeRate: 0.015 },
  [PaymentRail.ZAMTEL_KWACHA]: { label: 'Zamtel Kwacha', feeRate: 0.015 },
  [PaymentRail.ZAMBIA_BANK_TRANSFER]: { label: 'Zambia Bank Transfer (DDACC/RTGS)', feeRate: 0.01 },
  [PaymentRail.CARD_GATEWAY]: { label: 'Card Payment Gateway', feeRate: 0.029 },
};

export function formatKwacha(ngwee: number): string {
  const whole = Math.floor(ngwee / 100);
  const rem = Math.abs(ngwee % 100);
  return rem === 0 ? `K${whole}` : `K${whole}.${String(rem).padStart(2, '0')}`;
}

export function calculateCommission(
  transactionReference: string,
  category: MonetizationCategory,
  grossAmountZmw: number,
  rail: PaymentRail,
  verificationStatus: CommissionVerificationStatus = CommissionVerificationStatus.VERIFIED,
): CommissionLedgerBreakdown {
  const grossNgwee = Math.round(grossAmountZmw * 100);
  const platformCommissionNgwee = Math.floor((grossNgwee * PLATFORM_COMMISSION_BPS) / 10000);
  const creatorNetNgwee = Math.max(0, grossNgwee - platformCommissionNgwee);
  const processingFeeNgwee = Math.round(grossNgwee * PAYMENT_RAIL_META[rail].feeRate);

  return {
    transactionReference,
    category,
    rail,
    grossNgwee,
    platformCommissionNgwee,
    creatorNetNgwee,
    processingFeeNgwee,
    commissionAlreadyDeducted: true,
    verificationStatus,
    payoutStatus:
      verificationStatus === CommissionVerificationStatus.VERIFIED
        ? PayoutStatus.PENDING_PAYOUT
        : PayoutStatus.HELD_IN_ESCROW,
  };
}

export function normalizeHandle(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export function parseHashtags(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,]+/)
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => (t.startsWith('#') ? t : `#${t}`)),
    ),
  ).slice(0, 8);
}

export function generateAnonymousAlias(seedId: string): string {
  let hash = 0;
  for (let i = 0; i < seedId.length; i++) {
    hash = (hash * 31 + seedId.charCodeAt(i)) | 0;
  }
  const suffix = (Math.abs(hash) % 9000) + 1000;
  return `Anon #${suffix}`;
}

export function formatTimeLabel(epochMs: number): string {
  const d = new Date(epochMs);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDurationHhMmSs(remainingMs: number): string {
  const safeMs = Math.max(0, remainingMs);
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if ([1, 3, 5, 7, 8, 10, 12].includes(month)) return 31;
  if ([4, 6, 9, 11].includes(month)) return 30;
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return 0;
}

export function computeExactAgeYears(
  birthYear: number,
  birthMonth: number,
  birthDay: number,
  nowEpochMs: number = Date.now(),
): number | null {
  if (birthYear < 1900 || birthYear > 2100 || birthMonth < 1 || birthMonth > 12) return null;
  const maxDay = daysInMonth(birthYear, birthMonth);
  if (birthDay < 1 || birthDay > maxDay) return null;
  const now = new Date(nowEpochMs);
  let age = now.getFullYear() - birthYear;
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if (m < birthMonth || (m === birthMonth && d < birthDay)) {
    age--;
  }
  return age;
}

export interface PasswordStrengthEvaluation {
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasDigit: boolean;
  hasSpecialChar: boolean;
  hasNoWhitespace: boolean;
  score: number;
  label: string;
  isValid: boolean;
  errorMessage: string | null;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthEvaluation {
  const hasNoWhitespace = !/\s/.test(password);
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9\s]/.test(password);

  const checks = [hasMinLength, hasUppercase, hasLowercase, hasDigit, hasSpecialChar];
  const score = checks.filter(Boolean).length;

  let errorMessage: string | null = null;
  if (!password) errorMessage = 'Please enter your password.';
  else if (!hasNoWhitespace) errorMessage = 'Password cannot contain spaces.';
  else if (!hasMinLength) errorMessage = 'Password must be at least 8 characters.';
  else if (!hasUppercase) errorMessage = 'Include at least one uppercase letter (A-Z).';
  else if (!hasLowercase) errorMessage = 'Include at least one lowercase letter (a-z).';
  else if (!hasDigit) errorMessage = 'Include at least one number (0-9).';
  else if (!hasSpecialChar) errorMessage = 'Include at least one special character (e.g. !@#$%).';

  const label = !password
    ? 'Enter a password to evaluate complexity'
    : score <= 2
      ? 'Weak · Add complexity'
      : score <= 4
        ? 'Fair · Keep going'
        : hasNoWhitespace
          ? 'Strong · Complexity requirements met'
          : 'Remove whitespace';

  return {
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasDigit,
    hasSpecialChar,
    hasNoWhitespace,
    score,
    label,
    isValid: Boolean(password) && hasNoWhitespace && score === 5,
    errorMessage,
  };
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.includes(' ')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidE164PhoneNumber(raw: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(raw.trim());
}

export enum DetectedLoginIdentifierType {
  EMPTY = 'EMPTY',
  EMAIL = 'EMAIL',
  PHONE = 'PHONE',
  USERNAME = 'USERNAME',
  INVALID = 'INVALID',
}

export function analyzeLoginIdentifier(rawInput: string, defaultDialCode = '+260') {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { type: DetectedLoginIdentifierType.EMPTY, normalizedValue: '', isValid: false };
  }
  const atIndex = trimmed.indexOf('@');
  if (atIndex > 0) {
    const valid = isValidEmailAddress(trimmed);
    return {
      type: valid ? DetectedLoginIdentifierType.EMAIL : DetectedLoginIdentifierType.INVALID,
      normalizedValue: trimmed.toLowerCase(),
      isValid: valid,
    };
  }
  const digits = trimmed.replace(/\D/g, '');
  const phoneCharsOnly = /^[\d+\s\-()]+$/.test(trimmed);
  if (trimmed.startsWith('+') || (phoneCharsOnly && digits.length > 0 && !trimmed.startsWith('@'))) {
    const candidate = trimmed.startsWith('+') ? `+${digits}` : `${defaultDialCode}${digits.replace(/^0+/, '')}`;
    const valid = isValidE164PhoneNumber(candidate);
    return {
      type: valid ? DetectedLoginIdentifierType.PHONE : DetectedLoginIdentifierType.INVALID,
      normalizedValue: candidate,
      isValid: valid,
    };
  }
  const cleanHandle = trimmed.replace(/^@/, '');
  const validHandle = cleanHandle.length >= 3 && /^[A-Za-z0-9_.]+$/.test(cleanHandle);
  return {
    type: validHandle ? DetectedLoginIdentifierType.USERNAME : DetectedLoginIdentifierType.INVALID,
    normalizedValue: validHandle ? `@${cleanHandle}` : trimmed,
    isValid: validHandle,
  };
}

export function validateViewerNickname(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length >= 2 && trimmed.length <= 28 && !trimmed.includes('\n')) return trimmed;
  return null;
}

export interface HidieAccessCapabilities {
  canSubmitHidieMessages: boolean;
  canReceiveAuthorizedWhatsAppResponses: boolean;
  canReadPublicFeedPosts: boolean;
  canAccessSecureTrackingPage: boolean;
  canViewComments: boolean;
  canSubmitComments: boolean;
  canAccessHidieInbox: boolean;
  canViewRegisteredConversations: boolean;
  canAccessPrivateProfiles: boolean;
  canReceivePushNotifications: boolean;
}

export function getHidieAccessCapabilities(role: HidieSessionRole): HidieAccessCapabilities {
  if (role === HidieSessionRole.HIDIE_WHATSAPP_GUEST) {
    return {
      canSubmitHidieMessages: true,
      canReceiveAuthorizedWhatsAppResponses: true,
      canReadPublicFeedPosts: true,
      canAccessSecureTrackingPage: true,
      canViewComments: false,
      canSubmitComments: false,
      canAccessHidieInbox: false,
      canViewRegisteredConversations: false,
      canAccessPrivateProfiles: false,
      canReceivePushNotifications: false,
    };
  }
  return {
    canSubmitHidieMessages: true,
    canReceiveAuthorizedWhatsAppResponses: true,
    canReadPublicFeedPosts: true,
    canAccessSecureTrackingPage: true,
    canViewComments: true,
    canSubmitComments: true,
    canAccessHidieInbox: true,
    canViewRegisteredConversations: true,
    canAccessPrivateProfiles: true,
    canReceivePushNotifications: true,
  };
}

export const SEND_WHATSAPP_LABEL = 'Send Message Through WhatsApp';

export function buildWhatsAppDedupKey(conversationId: string, selectedMessageId: string): string {
  return `${conversationId.trim()}::${selectedMessageId.trim()}`;
}

export function validateExplicitWhatsAppDispatch(params: {
  actorUserId: string;
  actorRole: HidieSessionRole;
  sourceType: WhatsAppDispatchSourceType;
  selectedMessageId: string;
  selectedMessageText: string;
  conversationId: string;
  recipientPhoneE164: string;
  recipientWhatsappVerified: boolean;
  explicitUserInitiated: boolean;
  previewConfirmed: boolean;
  existingSentDedupKeys: string[];
}): { allowed: boolean; errorMessage?: string; dedupKey: string } {
  const dedupKey = buildWhatsAppDedupKey(params.conversationId, params.selectedMessageId);
  if (params.actorRole !== HidieSessionRole.REGISTERED_USER) {
    return {
      allowed: false,
      errorMessage: 'Only registered KONVA users can initiate WhatsApp deliveries.',
      dedupKey,
    };
  }
  if (
    params.sourceType !== WhatsAppDispatchSourceType.HIDIE_RESPONSE &&
    params.sourceType !== WhatsAppDispatchSourceType.DIRECT_REPLY_SINGLE
  ) {
    return {
      allowed: false,
      errorMessage:
        'Comments, replies, full conversations, other users messages, and private notifications cannot be forwarded to WhatsApp.',
      dedupKey,
    };
  }
  if (!params.explicitUserInitiated || !params.previewConfirmed) {
    return {
      allowed: false,
      errorMessage: 'Explicit confirmation preview is required before sending through WhatsApp.',
      dedupKey,
    };
  }
  if (!params.recipientWhatsappVerified || !isValidE164PhoneNumber(params.recipientPhoneE164)) {
    return {
      allowed: false,
      errorMessage: 'A verified E.164 recipient WhatsApp number is required before sending.',
      dedupKey,
    };
  }
  if (params.existingSentDedupKeys.includes(dedupKey)) {
    return {
      allowed: false,
      errorMessage: 'Duplicate WhatsApp delivery prevented for this response.',
      dedupKey,
    };
  }
  if (!params.selectedMessageText.trim()) {
    return {
      allowed: false,
      errorMessage: 'A selected response text is required.',
      dedupKey,
    };
  }
  return { allowed: true, dedupKey };
}

export function resolveHidieSubmissionAuth(preference: HidieDeliveryPreference) {
  return {
    deliveryPreference: preference,
    autoSendAuthorized: false,
    requiresExplicitSendConfirmation: preference === HidieDeliveryPreference.WHATSAPP,
  };
}

export function nextId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
