-- =============================================================================
-- KONVA (Web) — Supabase PostgreSQL Schema, RLS Policies & Storage Buckets
-- Run this entire file in your Supabase Dashboard -> SQL Editor.
-- Zero Firebase dependencies. 100% Supabase Auth + Postgres + Storage + Realtime.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES (linked to auth.users — non-PII public fields)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'KONVA Member',
  username text not null unique,
  country_iso text not null default 'ZM',
  country_dial_code text not null default '+260',
  bio text not null default '',
  location text not null default '',
  website_url text not null default '',
  avatar_url text,
  cover_photo_url text,
  profile_mode text not null default 'OPEN' check (profile_mode in ('OPEN', 'PRIVATE', 'SUBSCRIBER_CONTENT')),
  profile_theme_id text not null default 'KONVA_NEON',
  subscriber_price_zmw integer not null default 30 check (subscriber_price_zmw >= 0),
  is_online boolean not null default false,
  is_age_verified_18_plus boolean not null default false,
  age_verification_record jsonb,
  is_suspended_or_banned boolean not null default false,
  auth_method text not null default 'Password',
  dob_formatted text not null default '',
  is_creator_account boolean not null default false,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_username on public.profiles (lower(username));

-- Auto-create profile when a new Supabase Auth user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_handle text;
  safe_handle text;
begin
  raw_handle := coalesce(
    new.raw_user_meta_data ->> 'username',
    '@' || regexp_replace(split_part(coalesce(new.email, 'member'), '@', 1), '[^a-zA-Z0-9_.]', '', 'g')
  );
  if left(raw_handle, 1) <> '@' then
    raw_handle := '@' || raw_handle;
  end if;
  safe_handle := lower(raw_handle);
  if exists (select 1 from public.profiles where lower(username) = safe_handle) then
    safe_handle := safe_handle || '_' || left(replace(new.id::text, '-', ''), 4);
  end if;

  insert into public.profiles (
    id, display_name, username, country_iso, country_dial_code,
    avatar_url, auth_method, dob_formatted, is_age_verified_18_plus
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', 'KONVA Member'),
    safe_handle,
    coalesce(new.raw_user_meta_data ->> 'country_iso', 'ZM'),
    coalesce(new.raw_user_meta_data ->> 'country_dial_code', '+260'),
    new.raw_user_meta_data ->> 'avatar_url',
    coalesce(new.raw_app_meta_data ->> 'provider', 'Password'),
    coalesce(new.raw_user_meta_data ->> 'dob_formatted', ''),
    coalesce((new.raw_user_meta_data ->> 'is_age_verified_18_plus')::boolean, false)
  )
  on conflict (id) do nothing;

  insert into public.profile_private_contacts (user_id, email, phone_e164)
  values (
    new.id,
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone_e164'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Separate table to keep email/phone PII protected from public profile queries
create table if not exists public.profile_private_contacts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  phone_e164 text,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. SOCIAL GRAPH (follows, friend requests, favorites, blocks)
-- -----------------------------------------------------------------------------
create table if not exists public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_handle text not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_handle)
);

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  requester_handle text not null,
  requester_display_name text not null,
  target_handle text not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'ACCEPTED', 'DECLINED')),
  created_at timestamptz not null default now()
);

create table if not exists public.favorite_creators (
  user_id uuid not null references auth.users(id) on delete cascade,
  creator_user_id text not null,
  creator_handle text not null,
  creator_title text not null,
  category text not null default 'General',
  notify_new_posts boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, creator_user_id)
);

create table if not exists public.blocked_users (
  user_id uuid not null references auth.users(id) on delete cascade,
  blocked_user_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked_user_id)
);

-- -----------------------------------------------------------------------------
-- 3. POSTS, COMMENTS, LIKES & SAVES
-- -----------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  author_handle text not null,
  author_display_name text not null,
  author_avatar_url text,
  is_anonymous boolean not null default false,
  anonymous_alias text not null default '',
  content text not null default '' check (char_length(content) <= 4000),
  caption text not null default '' check (char_length(caption) <= 500),
  hashtags text[] not null default '{}',
  media_label text,
  media_urls text[] not null default '{}',
  media_type text not null default 'NONE' check (media_type in ('NONE', 'IMAGE', 'VIDEO', 'AUDIO', 'DOCUMENT', 'VOICE_NOTE')),
  location_label text,
  music_track_label text,
  feeling_label text,
  audience text not null default 'PUBLIC' check (audience in ('PUBLIC', 'FOLLOWERS', 'ONLY_ME', 'SUBSCRIBERS_K30')),
  comment_permission text not null default 'EVERYONE' check (comment_permission in ('EVERYONE', 'FOLLOWERS', 'DISABLED')),
  post_kind text not null default 'STANDARD' check (post_kind in ('STANDARD', 'REEL', 'PLUG_DROP', 'SHARED')),
  is_creator_author boolean not null default false,
  is_edited boolean not null default false,
  moderation_status text not null default 'VERIFIED' check (moderation_status in ('VERIFIED', 'FLAGGED', 'REMOVED')),
  tagged_handles text[] not null default '{}',
  shared_from_post_id text,
  shared_from_handle text,
  shared_from_excerpt text,
  pulse_count integer not null default 0 check (pulse_count >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_created_at on public.posts (created_at desc);

create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  is_anonymous boolean not null default false,
  anonymous_alias text not null default '',
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.saved_posts (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- -----------------------------------------------------------------------------
-- 4. 24-HOUR STORIES
-- -----------------------------------------------------------------------------
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  author_handle text not null,
  author_display_name text not null,
  author_avatar_url text,
  is_creator_story boolean not null default false,
  media_url text,
  media_label text,
  media_type text not null default 'IMAGE',
  caption text not null default '' check (char_length(caption) <= 600),
  sticker_text text not null default '',
  privacy text not null default 'PUBLIC' check (privacy in ('PUBLIC', 'FOLLOWERS', 'FAVORITES', 'PRIVATE')),
  viewer_handles text[] not null default '{}',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table if not exists public.story_reactions (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (char_length(emoji) <= 16),
  created_at timestamptz not null default now()
);

create table if not exists public.story_replies (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_handle text not null,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. 12-HOUR PRIVATE MESSAGING
-- -----------------------------------------------------------------------------
create table if not exists public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  participant_ids uuid[] not null,
  peer_handle text not null,
  is_creator_thread boolean not null default false,
  creator_paid_unlocked boolean not null default false,
  paid_message_fee_display text not null default 'K10',
  paid_message_payment_status text not null default 'NONE',
  is_anonymous_thread boolean not null default false,
  anonymous_peer_alias text not null default '',
  local_anonymous_alias text not null default '',
  last_activity_at timestamptz not null default now(),
  warning_notified_at_11h boolean not null default false,
  is_cleared_by_retention boolean not null default false,
  extension_price_display text not null default 'K10',
  payment_status text not null default 'NONE',
  verified_transaction_ids text[] not null default '{}',
  wallpaper_preset text not null default 'DEFAULT_MIDNIGHT',
  is_password_protected boolean not null default false,
  is_message_request boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_threads_participants on public.chat_threads using gin (participant_ids);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.chat_threads(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_handle text not null,
  is_anonymous boolean not null default false,
  anonymous_alias text not null default '',
  body text not null default '' check (char_length(body) <= 4000),
  attachment_label text,
  attachment_url text,
  attachment_type text not null default 'NONE',
  is_voice_note boolean not null default false,
  voice_duration_sec integer not null default 0,
  delivery_status text not null default 'SENT',
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_thread on public.chat_messages (thread_id, created_at asc);

-- -----------------------------------------------------------------------------
-- 6. PLUG 18+ CREATOR STUDIO & SUBSCRIPTIONS
-- -----------------------------------------------------------------------------
create table if not exists public.creator_profiles (
  creator_user_id uuid primary key references auth.users(id) on delete cascade,
  creator_handle text not null unique,
  title text not null,
  category text not null default 'Entertainment',
  bio text not null default '',
  verification_status text not null default 'VERIFIED',
  is_approved boolean not null default true,
  broadcasting_permitted boolean not null default true,
  account_standing_permitted boolean not null default true,
  follower_count integer not null default 0,
  subscriber_count integer not null default 0,
  monthly_subscription_zmw integer not null default 30,
  paid_message_fee_zmw integer not null default 10,
  subscription_enabled boolean not null default true,
  payout_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.creator_drops (
  id uuid primary key default gen_random_uuid(),
  creator_user_id uuid not null references public.creator_profiles(creator_user_id) on delete cascade,
  creator_handle text not null,
  caption text not null default '',
  hashtags text[] not null default '{}',
  media_label text,
  media_url text,
  media_type text not null default 'IMAGE',
  access_tier text not null default 'PUBLIC_FREE' check (access_tier in ('PUBLIC_FREE', 'FOLLOWER_ONLY', 'SUBSCRIBER_K30')),
  allow_public_non_followers boolean not null default true,
  like_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  subscriber_id uuid not null references auth.users(id) on delete cascade,
  creator_user_id text not null,
  creator_handle text not null,
  creator_title text not null,
  monthly_price_zmw integer not null default 30,
  status text not null default 'VERIFIED',
  transaction_ref text not null unique,
  auto_renew_enabled boolean not null default false,
  expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. LIVE BROADCASTS & SUPPORT LIVE
-- -----------------------------------------------------------------------------
create table if not exists public.live_broadcasts (
  id uuid primary key default gen_random_uuid(),
  creator_user_id uuid not null references auth.users(id) on delete cascade,
  creator_handle text not null,
  creator_display_name text not null,
  creator_verified boolean not null default true,
  title text not null,
  caption text not null default '',
  category text not null default 'General',
  cover_image_url text,
  creator_avatar_url text,
  audience_mode text not null default 'Public',
  is_chat_enabled boolean not null default true,
  viewer_count integer not null default 1,
  webrtc_room_id text not null,
  signaling_state text not null default 'LIVE_ACTIVE',
  gifts_total_zmw integer not null default 0,
  reaction_counts jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now()
);

create table if not exists public.scheduled_broadcasts (
  id uuid primary key default gen_random_uuid(),
  creator_user_id uuid not null references auth.users(id) on delete cascade,
  creator_handle text not null,
  creator_display_name text not null,
  title text not null,
  category text not null default 'General',
  scheduled_at_label text not null,
  scheduled_at timestamptz not null default (now() + interval '24 hours'),
  status text not null default 'SCHEDULED' check (status in ('SCHEDULED', 'CANCELLED', 'COMPLETED')),
  created_at timestamptz not null default now()
);

create table if not exists public.live_chat_messages (
  id uuid primary key default gen_random_uuid(),
  broadcast_id uuid not null references public.live_broadcasts(id) on delete cascade,
  sender_user_id uuid references auth.users(id) on delete set null,
  display_label text not null,
  is_anonymous boolean not null default false,
  body text not null check (char_length(body) between 1 and 1000),
  is_gift_or_donation boolean not null default false,
  gift_amount_display text,
  created_at timestamptz not null default now()
);

create table if not exists public.support_live_activities (
  id uuid primary key default gen_random_uuid(),
  receipt_id text not null unique,
  broadcast_id text not null,
  broadcast_title text not null,
  creator_user_id text not null,
  creator_handle text not null,
  supporter_user_id uuid references auth.users(id) on delete set null,
  supporter_label text not null,
  amount_zmw integer not null default 20,
  payment_method_label text not null,
  is_test_transaction boolean not null default true,
  withdrawable boolean not null default false,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. HIDIE ANONYMOUS Q&A & WHATSAPP AUDIT LOGS
-- -----------------------------------------------------------------------------
create table if not exists public.hidie_share_links (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  owner_handle text not null,
  title text not null,
  share_url text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.hidie_messages (
  id uuid primary key default gen_random_uuid(),
  share_link_id uuid references public.hidie_share_links(id) on delete set null,
  conversation_id text not null,
  recipient_user_id text not null,
  recipient_handle text not null,
  sender_user_id uuid references auth.users(id) on delete set null,
  sender_role text not null default 'HIDIE_WHATSAPP_GUEST',
  sender_alias text not null default 'Anonymous Whisper',
  body text not null check (char_length(body) between 1 and 2000),
  delivery_preference text not null default 'IN_APP' check (delivery_preference in ('IN_APP', 'WHATSAPP')),
  auto_send_authorized boolean not null default false,
  verified_whatsapp_e164 text,
  whatsapp_number_verified boolean not null default false,
  tracking_token text not null unique,
  moderation_status text not null default 'CLEAN',
  approval_status text not null default 'PENDING' check (approval_status in ('PENDING', 'APPROVED', 'REJECTED', 'FLAGGED')),
  selected_response_id text,
  selected_response_text text,
  authorized_response_for_tracking boolean not null default false,
  whatsapp_delivery_status text,
  created_at timestamptz not null default now()
);

create table if not exists public.whatsapp_delivery_audit_logs (
  delivery_id uuid primary key default gen_random_uuid(),
  sender_user_id uuid not null references auth.users(id) on delete cascade,
  recipient_user_id text,
  recipient_whatsapp_e164 text not null,
  conversation_id text not null,
  selected_message_id text not null,
  selected_message_text text not null,
  source_type text not null,
  delivery_status text not null default 'SENT',
  dedup_key text not null unique,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 9. MODERATION, FINANCIAL LEDGER, NOTIFICATIONS & DELETION RECEIPTS
-- -----------------------------------------------------------------------------
create table if not exists public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null default 'POST',
  post_id text not null,
  reported_user_id text not null,
  post_excerpt text not null default '',
  reason text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.financial_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  title text not null,
  counterparty_handle text not null,
  transaction_reference text not null unique,
  category text not null,
  rail text not null,
  gross_ngwee integer not null check (gross_ngwee >= 0),
  platform_commission_ngwee integer not null check (platform_commission_ngwee >= 0),
  creator_net_ngwee integer not null check (creator_net_ngwee >= 0),
  processing_fee_ngwee integer not null default 0,
  verification_status text not null default 'PENDING_BACKEND',
  payout_status text not null default 'HELD_IN_ESCROW',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  detail text not null,
  unread boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.data_deletion_receipts (
  receipt_id text primary key,
  deleted_user_handle text not null,
  reason text not null,
  deleted_items_summary text not null,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.profile_private_contacts enable row level security;
alter table public.follows enable row level security;
alter table public.friend_requests enable row level security;
alter table public.favorite_creators enable row level security;
alter table public.blocked_users enable row level security;
alter table public.posts enable row level security;
alter table public.post_comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.saved_posts enable row level security;
alter table public.stories enable row level security;
alter table public.story_reactions enable row level security;
alter table public.story_replies enable row level security;
alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.creator_drops enable row level security;
alter table public.subscriptions enable row level security;
alter table public.live_broadcasts enable row level security;
alter table public.scheduled_broadcasts enable row level security;
alter table public.live_chat_messages enable row level security;
alter table public.support_live_activities enable row level security;
alter table public.hidie_share_links enable row level security;
alter table public.hidie_messages enable row level security;
alter table public.whatsapp_delivery_audit_logs enable row level security;
alter table public.moderation_reports enable row level security;
alter table public.financial_ledger enable row level security;
alter table public.notifications enable row level security;
alter table public.data_deletion_receipts enable row level security;

-- Profiles: public read (avoid exposing email/phone in app queries), owner write
create policy "profiles_select_all" on public.profiles for select using (true);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "private_contacts_own" on public.profile_private_contacts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Social graph
create policy "follows_select_own" on public.follows for select using (auth.uid() = follower_id);
create policy "follows_insert_own" on public.follows for insert with check (auth.uid() = follower_id);
create policy "follows_delete_own" on public.follows for delete using (auth.uid() = follower_id);

create policy "friend_requests_select" on public.friend_requests for select using (
  auth.uid() = requester_id
  or lower(target_handle) = (select lower(username) from public.profiles where id = auth.uid())
);
create policy "friend_requests_insert_own" on public.friend_requests for insert with check (auth.uid() = requester_id);
create policy "friend_requests_update_target" on public.friend_requests for update using (
  lower(target_handle) = (select lower(username) from public.profiles where id = auth.uid())
);

create policy "favorites_own" on public.favorite_creators for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "blocks_own" on public.blocked_users for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Posts, comments, likes, saves
create policy "posts_select_public_or_own" on public.posts for select using (
  audience = 'PUBLIC'
  or auth.uid() = author_id
  or (audience = 'FOLLOWERS' and auth.role() = 'authenticated' and exists (
    select 1 from public.follows f where f.follower_id = auth.uid() and lower(f.following_handle) = lower(posts.author_handle)
  ))
);
create policy "posts_insert_own" on public.posts for insert with check (auth.uid() = author_id);
create policy "posts_update_own" on public.posts for update using (auth.uid() = author_id);
create policy "posts_delete_own" on public.posts for delete using (auth.uid() = author_id);

create policy "post_comments_select_all" on public.post_comments for select using (true);
create policy "post_comments_insert_own" on public.post_comments for insert with check (auth.uid() = author_id);
create policy "post_comments_delete_own" on public.post_comments for delete using (auth.uid() = author_id);

create policy "post_likes_select_all" on public.post_likes for select using (true);
create policy "post_likes_own" on public.post_likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "saved_posts_own" on public.saved_posts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Stories
create policy "stories_select_active" on public.stories for select using (expires_at > now() and (privacy = 'PUBLIC' or auth.uid() = author_id or auth.role() = 'authenticated'));
create policy "stories_insert_own" on public.stories for insert with check (auth.uid() = author_id);
create policy "stories_delete_own" on public.stories for delete using (auth.uid() = author_id);

create policy "story_reactions_select" on public.story_reactions for select using (auth.role() = 'authenticated');
create policy "story_reactions_insert_own" on public.story_reactions for insert with check (auth.uid() = user_id);

create policy "story_replies_select" on public.story_replies for select using (
  auth.uid() = sender_id
  or exists (select 1 from public.stories s where s.id = story_replies.story_id and s.author_id = auth.uid())
);
create policy "story_replies_insert_own" on public.story_replies for insert with check (auth.uid() = sender_id);

-- Messaging (participants ONLY)
create policy "threads_participant_select" on public.chat_threads for select using (auth.uid() = any(participant_ids));
create policy "threads_participant_insert" on public.chat_threads for insert with check (auth.uid() = any(participant_ids));
create policy "threads_participant_update" on public.chat_threads for update using (auth.uid() = any(participant_ids));

create policy "messages_participant_select" on public.chat_messages for select using (
  exists (select 1 from public.chat_threads t where t.id = chat_messages.thread_id and auth.uid() = any(t.participant_ids))
);
create policy "messages_participant_insert" on public.chat_messages for insert with check (
  auth.uid() = sender_id
  and exists (select 1 from public.chat_threads t where t.id = chat_messages.thread_id and auth.uid() = any(t.participant_ids))
);
create policy "messages_participant_delete" on public.chat_messages for delete using (
  exists (select 1 from public.chat_threads t where t.id = chat_messages.thread_id and auth.uid() = any(t.participant_ids))
);

-- Plug 18+ creator profiles, drops & subscriptions
create policy "creator_profiles_select_all" on public.creator_profiles for select using (true);
create policy "creator_profiles_insert_own" on public.creator_profiles for insert with check (
  auth.uid() = creator_user_id
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_age_verified_18_plus = true)
);
create policy "creator_profiles_update_own" on public.creator_profiles for update using (auth.uid() = creator_user_id);

create policy "creator_drops_select_18plus" on public.creator_drops for select using (
  access_tier = 'PUBLIC_FREE'
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_age_verified_18_plus = true)
);
create policy "creator_drops_insert_own" on public.creator_drops for insert with check (auth.uid() = creator_user_id);
create policy "creator_drops_delete_own" on public.creator_drops for delete using (auth.uid() = creator_user_id);

-- Subscriptions & financial ledger: read own; production mutations should go through Edge Functions/service_role
create policy "subscriptions_select_own" on public.subscriptions for select using (auth.uid() = subscriber_id);
create policy "ledger_select_own" on public.financial_ledger for select using (auth.uid() = user_id);

-- Live broadcasts
create policy "live_broadcasts_select_all" on public.live_broadcasts for select using (true);
create policy "live_broadcasts_insert_own" on public.live_broadcasts for insert with check (auth.uid() = creator_user_id);
create policy "live_broadcasts_update_own" on public.live_broadcasts for update using (auth.uid() = creator_user_id);

create policy "scheduled_broadcasts_select_all" on public.scheduled_broadcasts for select using (true);
create policy "scheduled_broadcasts_insert_own" on public.scheduled_broadcasts for insert with check (auth.uid() = creator_user_id);

create policy "live_chat_select_all" on public.live_chat_messages for select using (true);
create policy "live_chat_insert_auth" on public.live_chat_messages for insert with check (auth.role() = 'authenticated' and auth.uid() = sender_user_id);

create policy "support_live_select_own" on public.support_live_activities for select using (auth.uid() = supporter_user_id or auth.uid()::text = creator_user_id);
create policy "support_live_insert_test" on public.support_live_activities for insert with check (auth.uid() = supporter_user_id and is_test_transaction = true and withdrawable = false);

-- HIDIE
create policy "hidie_links_select_active" on public.hidie_share_links for select using (active = true or auth.uid() = owner_user_id);
create policy "hidie_links_insert_own" on public.hidie_share_links for insert with check (auth.uid() = owner_user_id);
create policy "hidie_links_update_own" on public.hidie_share_links for update using (auth.uid() = owner_user_id);

create policy "hidie_messages_insert_any" on public.hidie_messages for insert with check (char_length(body) between 1 and 2000);
create policy "hidie_messages_select_owner_or_sender" on public.hidie_messages for select using (
  auth.uid()::text = recipient_user_id
  or auth.uid() = sender_user_id
);
create policy "hidie_messages_update_recipient" on public.hidie_messages for update using (auth.uid()::text = recipient_user_id);

create policy "wa_audit_select_own" on public.whatsapp_delivery_audit_logs for select using (auth.uid() = sender_user_id);
create policy "wa_audit_insert_own" on public.whatsapp_delivery_audit_logs for insert with check (auth.uid() = sender_user_id);

-- Reports, notifications & deletion receipts
create policy "reports_insert_own" on public.moderation_reports for insert with check (auth.uid() = reporter_user_id);
create policy "reports_select_own" on public.moderation_reports for select using (auth.uid() = reporter_user_id);

create policy "notifications_own" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "deletion_receipts_insert_auth" on public.data_deletion_receipts for insert with check (auth.role() = 'authenticated');

-- =============================================================================
-- STORAGE BUCKETS (6 KONVA Buckets)
-- =============================================================================
insert into storage.buckets (id, name, public) values
  ('community-media', 'community-media', true),
  ('plug-media', 'plug-media', false),
  ('stories-media', 'stories-media', true),
  ('chat-attachments', 'chat-attachments', false),
  ('voice-notes', 'voice-notes', false),
  ('profile-assets', 'profile-assets', true)
on conflict (id) do nothing;

-- Authenticated users upload strictly inside their own <uid>/ prefix
create policy "konva_storage_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('community-media', 'plug-media', 'stories-media', 'chat-attachments', 'voice-notes', 'profile-assets')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "konva_storage_select_public_buckets" on storage.objects
  for select using (
    bucket_id in ('community-media', 'stories-media', 'profile-assets')
    or (auth.role() = 'authenticated' and (storage.foldername(name))[1] = auth.uid()::text)
  );

create policy "konva_storage_delete_own" on storage.objects
  for delete to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);

-- =============================================================================
-- REALTIME PUBLICATION
-- =============================================================================
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.stories;
alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.live_chat_messages;
alter publication supabase_realtime add table public.hidie_messages;
