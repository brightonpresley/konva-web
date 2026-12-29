import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_BUCKETS = {
  MEDIA: 'community-media',
  PLUG: 'plug-media',
  STORIES: 'stories-media',
  CHAT: 'chat-attachments',
  VOICE: 'voice-notes',
  PROFILES: 'profile-assets',
} as const;

export type KonvaStorageBucket = (typeof SUPABASE_BUCKETS)[keyof typeof SUPABASE_BUCKETS];

const ALLOWED_UPLOAD_MIME_PREFIXES = ['image/', 'video/', 'audio/'];
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

function validateSupabaseUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol === 'https:' || isLocalHttp) {
      return parsed.origin + parsed.pathname.replace(/\/+$/, '');
    }
    return null;
  } catch {
    return null;
  }
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const validSupabaseUrl = validateSupabaseUrl(rawSupabaseUrl);

export const isSupabaseConfigured = Boolean(validSupabaseUrl && rawSupabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(validSupabaseUrl!, rawSupabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.',
    );
  }
  return supabase;
}

export function sanitizeMediaUrl(uri?: string | null): string | undefined {
  if (!uri) return undefined;
  const trimmed = uri.trim();
  if (!trimmed) return undefined;
  // Allow bundled relative assets
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'blob:') {
      return trimmed;
    }
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return trimmed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export async function uploadMediaToSupabase(
  bucket: KonvaStorageBucket,
  file: File,
  ownerUserId: string,
): Promise<{ publicUrl?: string; objectPath: string }> {
  const client = getSupabaseClient();
  const mime = (file.type || '').toLowerCase();
  if (!ALLOWED_UPLOAD_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix))) {
    throw new Error('Unsupported file type. Upload an image, video, or audio file.');
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File must be smaller than 25 MB.');
  }

  const rawExt = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  const safeOwner = ownerUserId.replace(/[^a-zA-Z0-9_-]/g, '');
  const objectPath = `${safeOwner}/${crypto.randomUUID()}.${rawExt}`;

  const { error } = await client.storage.from(bucket).upload(objectPath, file, {
    contentType: mime,
    upsert: false,
  });
  if (error) {
    throw new Error('Media upload failed. Please check your connection and try again.');
  }

  // Private buckets (plug-media, chat-attachments) use short-lived signed URLs
  if (bucket === SUPABASE_BUCKETS.PLUG || bucket === SUPABASE_BUCKETS.CHAT) {
    const { data: signed, error: signErr } = await client.storage
      .from(bucket)
      .createSignedUrl(objectPath, 60 * 60);
    if (signErr || !signed?.signedUrl) {
      return { objectPath };
    }
    return { publicUrl: signed.signedUrl, objectPath };
  }

  const { data } = client.storage.from(bucket).getPublicUrl(objectPath);
  return { publicUrl: data.publicUrl, objectPath };
}
