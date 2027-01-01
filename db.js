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
    .insert([{ username, password_hash: passwordHash, snake_best_score: 0 }]);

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

export async function getSnakeBestScore(username) {
  if (!username) return { bestScore: 0, error: null };

  const { data, error } = await supabase
    .from('players')
    .select('snake_best_score')
    .eq('username', username)
    .maybeSingle();

  if (error) return { bestScore: 0, error };
  return { bestScore: Number(data?.snake_best_score ?? 0), error: null };
}

export async function saveSnakeBestScore(username, score) {
  if (!username) return { bestScore: 0, updated: false, error: null };

  const cleanScore = Math.max(0, Number(score) || 0);
  const { bestScore: currentBest, error: readError } = await getSnakeBestScore(username);
  if (readError) {
    return { bestScore: 0, updated: false, error: readError };
  }

  if (cleanScore <= currentBest) {
    return { bestScore: currentBest, updated: false, error: null };
  }

  const { error } = await supabase
    .from('players')
    .update({ snake_best_score: cleanScore })
    .eq('username', username);

  if (error) {
    return { bestScore: currentBest, updated: false, error };
  }

  return { bestScore: cleanScore, updated: true, error: null };
}

export async function getSnakeLeaderboard(limit = 10) {
  const { data, error } = await supabase
    .from('players')
    .select('username, snake_best_score')
    .order('snake_best_score', { ascending: false })
    .limit(limit);

  if (error) {
    return { leaderboard: [], error };
  }

  return {
    leaderboard: (data || []).map((row) => ({
      username: row.username,
      bestScore: Number(row.snake_best_score ?? 0),
    })),
    error: null,
  };
}
