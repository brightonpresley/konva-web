# KONVA (Web)

KONVA by Prestech Innovation is a dark-first futuristic social networking, 12-hour private messaging, community feed, live streaming, HIDIE anonymous Q&A, and 18+ creator Plug studio web application built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Prestech Intro, Splash, Onboarding & Authentication**: Animated opening sequence, interactive onboarding slides, unified login (email, `@username`, or international phone), E.164 phone registration with password strength meter, minor guardian consent (13–17), password recovery, and restricted HIDIE WhatsApp Guest mode.
- **Community Feed & 24h Stories**: Public and anonymous posting, hashtags, reactions, comments, bookmarks, reposts, reporting/blocking, and interactive 24-hour stories with privacy scopes.
- **Reels & Discover**: Vertical short-form Reels viewer and Explore grid for media posts, verified creators, people, hashtags, and friend requests.
- **12-Hour Private Messaging**: Mutual-follow or K10 creator-unlocked threads with live 12-hour auto-clear countdown, K10 extension verification, PIN chat lock, custom wallpapers, voice notes, and explicit single-message WhatsApp confirmation preview.
- **HIDIE Hub**: Anonymous submission links, approval/rejection inbox, secure tracking records, and strict single-message explicit WhatsApp delivery safeguards.
- **18+ Plug Creator Studio & Live Rooms**: Age-assurance verification gate, dual-mode Viewer/Creator interface, creator drops with access tiers, K30/month manual-renewal subscriptions, live rooms with chat/reactions, scheduled broadcasts, ZMW/ngwee 10% platform / 90% creator commission tracking, and K20 ZMW prototype Support Live test transactions.
- **Profile, Settings & Compliance**: Profile editing, saved posts, favorite creators, friend requests, Dark/Light mode switch, storage consent, legal/compliance dialogs, marketing unsubscribe, and account data deletion receipt.

## Backend (Supabase Only)

KONVA uses **Supabase exclusively** for Authentication, PostgreSQL (with Row Level Security), Storage, and Realtime sync — with zero Firebase or `localStorage` database dependencies.

### Setup

1. Create a project in [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor** and execute `supabase/schema.sql` to create all tables, triggers, RLS policies, Realtime publications, and the 6 storage buckets (`community-media`, `plug-media`, `stories-media`, `chat-attachments`, `voice-notes`, `profile-assets`).
3. Set these client environment variables (never put `SUPABASE_SERVICE_ROLE_KEY` in client env vars):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. (Optional) Enable Google OAuth under **Authentication → Providers → Google** and add your app origin to **Redirect URLs**.

## Development

```bash
npm install
npm run dev
npm run build
```

