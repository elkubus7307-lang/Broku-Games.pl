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

async function resolvePlayerRow(username) {
  if (!username) return { row: null, error: null };

  const exact = await supabase
    .from('players')
    .select('id, username, snake_best_score')
    .eq('username', username)
    .maybeSingle();

  if (exact.error) {
    return { row: null, error: exact.error };
  }
  if (exact.data) {
    return { row: exact.data, error: null };
  }

  const caseInsensitive = await supabase
    .from('players')
    .select('id, username, snake_best_score')
    .ilike('username', username)
    .limit(1)
    .maybeSingle();

  if (caseInsensitive.error) {
    return { row: null, error: caseInsensitive.error };
  }

  return { row: caseInsensitive.data || null, error: null };
}

export async function getSnakeBestScore(username) {
  if (!username) return { bestScore: 0, error: null };

  const { row, error } = await resolvePlayerRow(username);
  if (error) {
    console.error('Błąd pobierania rekordu Snake:', error);
    return { bestScore: 0, error };
  }

  return { bestScore: Number(row?.snake_best_score ?? 0), error: null };
}

export async function saveSnakeBestScore(username, score) {
  const cleanScore = Math.max(0, Number(score) || 0);
  if (!username) {
    return { bestScore: cleanScore, updated: false, error: null };
  }

  const { row, error: readError } = await resolvePlayerRow(username);
  if (readError) {
    console.error('Błąd odczytu gracza przy zapisie rekordu:', readError);
    return { bestScore: 0, updated: false, error: readError };
  }

  if (!row) {
    return { bestScore: 0, updated: false, error: { message: 'Nie znaleziono gracza w tabeli players' } };
  }

  const currentBest = Number(row.snake_best_score ?? 0);
  if (cleanScore <= currentBest) {
    return { bestScore: currentBest, updated: false, error: null };
  }

  const matchCol = row.id !== undefined && row.id !== null ? 'id' : 'username';
  const matchVal = row.id !== undefined && row.id !== null ? row.id : row.username;

  const { error } = await supabase
    .from('players')
    .update({ snake_best_score: cleanScore })
    .eq(matchCol, matchVal);

  if (error) {
    console.error('Błąd zapisywania rekordu Snake:', error);
    return { bestScore: currentBest, updated: false, error };
  }

  return { bestScore: cleanScore, updated: true, error: null };
}

export async function getSnakeLeaderboard(limit = 15) {
  const { data, error } = await supabase
    .from('players')
    .select('username, snake_best_score')
    .order('snake_best_score', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Błąd pobierania rankingu Snake:', error);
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
