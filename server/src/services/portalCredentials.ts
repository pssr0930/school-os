import { dbStore, supabaseAdmin } from '../config/supabase';
import { localOnly } from '../config/env';

function storageUnavailable() {
  return Object.assign(new Error('Account storage is temporarily unavailable.'), { statusCode: 503 });
}

// Keep hashes out of shared profiles, client responses and the disk sync queue.
export async function readPortalHash(profileId: string): Promise<string | undefined> {
  if (localOnly) return undefined;
  const { data, error } = await supabaseAdmin.from('portal_credentials')
    .select('password_hash').eq('profile_id', profileId).maybeSingle();
  if (error) throw storageUnavailable();
  return data?.password_hash;
}

export async function accountCredential(profile: { id: string; password?: string }, role: string): Promise<string | undefined> {
  const saved = await readPortalHash(profile.id);
  if (saved || (!localOnly && role !== 'staff' && role !== 'teacher')) return saved;
  const detail = dbStore.staffProfiles.find(s => (s.user_id || s.userId) === profile.id);
  return profile.password || detail?.password;
}

export async function savePortalHash(profileId: string, hash: string, mode: 'create' | 'reset') {
  if (localOnly) return;
  const row = { profile_id: profileId, password_hash: hash };
  const table = supabaseAdmin.from('portal_credentials');
  const { error } = mode === 'create'
    ? await table.insert(row)
    : await table.upsert(row, { onConflict: 'profile_id' });
  if (error) throw storageUnavailable();
}
