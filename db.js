import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://mcyqufxftgdezewicpkq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_cTy2_-ywn06WmSST1_xlPA_98Sn9qWO';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function registerPlayer(username, password) {
  const passwordHash = await hashPassword(password);
  const { error } = await supabase
    .from('players')
    .insert([{ username, password_hash: passwordHash }]);

  return { error };
}

export async function findPlayerByUsername(username) {
  const { data, error } = await supabase
    .from('players')
    .select('username, password_hash')
    .eq('username', username)
    .maybeSingle();

  return { data, error };
}
