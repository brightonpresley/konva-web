export type KonvaLegalDocType =
  | 'TERMS'
  | 'PRIVACY'
  | 'REFUND'
  | 'COOKIE_STORAGE'
  | 'BUSINESS_DETAILS'
  | 'MINOR_DATA'
  | 'DATA_DELETION'
  | 'LICENSES';

export const LEGAL_DOCUMENTS: Record<KonvaLegalDocType, { title: string; body: string }> = {
  TERMS: {
    title: 'KONVA Terms of Service',
    body: 'Operated by Prestech Innovation Ltd. (konva.app). By creating or accessing a KONVA account, you agree to follow community safety standards, respect copyright and creator IP, comply with the 13+ minimum age and 18+ Plug adult-content gates, maintain accurate transaction references for paid features, and refrain from abuse, harassment, or automated scraping. Accounts violating safety policies may be suspended or removed.',
  },
  PRIVACY: {
    title: 'KONVA Privacy Policy',
    body: 'Prestech Innovation Ltd. minimizes stored metadata and never sells your personal information. Data in transit uses TLS/HTTPS, and private local caches keep session data securely on your device. Phone numbers are stored in E.164 format for account security. Optional profile fields (bio, location, website) are never required. Private threads clear automatically after 12 hours of inactivity, except reported abuse or verified financial records retained for legal compliance. You can export, unsubscribe, or request full account and data deletion at any time in Settings or by emailing privacy@konva.app.',
  },
  REFUND: {
    title: 'Refund & Dispute Policy',
    body: 'All KONVA paid creator features clearly disclose pricing before checkout: K10 Creator Chat Unlock, K10 12-Hour Chat Extension, K30/month Plug Creator Subscriptions (manual monthly renewal, not auto-renewed by default), and voluntary Live Gifts (10% KONVA platform fee, 90% creator net; payment rail fees vary by mobile-money/bank provider and are disclosed at payment).\n\nRefund Eligibility: Verified duplicate charges, failed unlocks/extensions where access was not delivered, or unauthorized transactions reported within 14 days qualify for a full refund or reversal. Completed voluntary tips/gifts or unlocked creator content already delivered are non-refundable except where required by law. Submit transaction references to support@konva.app or billing@konva.app for review within 5 business days.',
  },
  COOKIE_STORAGE: {
    title: 'Cookie & Local Storage Policy',
    body: 'KONVA does not run third-party advertising cookies or cross-site ad trackers.\n\n1. Essential Local Storage (Always Active): Session tokens, offline message/draft cache, chat lock preferences, and theme/accessibility settings required to keep you signed in and deliver core features.\n\n2. Optional Diagnostics & Analytics (Consent Required): Performance diagnostics are disabled by default and activate only if you select Accept Optional. You can withdraw consent anytime in Settings.',
  },
  BUSINESS_DETAILS: {
    title: 'Business & Operator Details',
    body: 'Legal Operator: Prestech Innovation Ltd.\nPlatform: KONVA Social, Messaging & Creator Network\nHeadquarters: Lusaka, Zambia\nWebsite: https://konva.app\nGeneral Support: support@konva.app\nPrivacy & Data Protection Officer: privacy@konva.app\nLegal & Compliance: legal@konva.app\nBilling & Refunds: billing@konva.app\nMarketing Unsubscribe Desk: unsubscribe@konva.app',
  },
  MINOR_DATA: {
    title: 'Minimum Age & Minor Data Policy',
    body: 'KONVA does not permit accounts for children under 13 years old.\n\nFor Teens Aged 13–17:\n• Verified parent or legal guardian consent is mandatory before registration.\n• Optional analytics, telemetry, and promotional/marketing emails are strictly disabled by default and locked off.\n• 18+ Plug creator spaces and adult-only drops are permanently blocked based on verified date of birth.',
  },
  DATA_DELETION: {
    title: 'Account & Data Deletion Policy',
    body: 'You have the right to delete your KONVA account and associated personal data at any time.\n\nWhat Is Deleted Immediately:\n• Local browser storage (chats, messages, wallpapers, contacts, cached profiles, media metadata).\n• Session tokens and preferences.\n• Your user profile, posts, stories, and active live sessions.\n\nLegal Retention Exceptions:\n• Verified financial commission/tax ledger records and resolved safety/abuse audit reports are retained in pseudonymized compliance logs as required by law.\n• Questions or manual verification requests: privacy@konva.app.',
  },
  LICENSES: {
    title: 'Third-Party Audit & Licenses',
    body: 'Zero advertising networks, social tracking pixels, or behavioral data brokers.\n\n• React, TypeScript, Vite & Tailwind CSS (MIT License).\n• Lucide Icons (ISC License).\n• Inter & Space Grotesk fonts (SIL Open Font License 1.1).\n• KONVA logo, Prestech emblem, and bundled hero photography: Licensed proprietary assets of Prestech Innovation Ltd.',
  },
};
