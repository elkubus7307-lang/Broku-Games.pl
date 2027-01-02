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
  const cleanUsername = String(username || '').trim();
  const passwordHash = await hashPassword(password);

  const { error } = await supabase.rpc('register_player', {
    p_username: cleanUsername,
    p_password_hash: passwordHash,
  });

  if (error) {
    console.error('Błąd rejestracji gracza (RPC):', error);
  }

  return { error };
}

export async function findPlayerByUsername(username) {
  const cleanUsername = String(username || '').trim();
  if (!cleanUsername) {
    return { data: null, error: null };
  }

  const { data, error } = await supabase.rpc('find_player_auth', {
    p_username: cleanUsername,
  });

  if (error) {
    console.error('Błąd wyszukiwania gracza (RPC):', error);
    return { data: null, error };
  }

  const row = Array.isArray(data) ? data[0] || null : data || null;
  return { data: row, error: null };
}

export async function getSnakeBestScore(username) {
  if (!username) return { bestScore: 0, error: null };

  const { data, error } = await supabase.rpc('get_snake_best_score', {
    p_username: username,
  });

  if (error) {
    console.error('Błąd pobierania rekordu Snake (RPC):', error);
    return { bestScore: 0, error };
  }

  return { bestScore: Number(data ?? 0), error: null };
}

export async function saveSnakeBestScore(username, score) {
  const cleanScore = Math.max(0, Number(score) || 0);
  if (!username) {
    return { bestScore: cleanScore, updated: false, error: null };
  }

  const { bestScore: currentBest } = await getSnakeBestScore(username);

  const { data, error } = await supabase.rpc('update_snake_best_score', {
    p_username: username,
    p_score: cleanScore,
  });

  if (error) {
    console.error('Błąd zapisywania rekordu Snake (RPC):', error);
    return { bestScore: currentBest, updated: false, error };
  }

  const newBest = Number(data ?? currentBest);
  return {
    bestScore: newBest,
    updated: newBest > currentBest,
    error: null,
  };
}

export async function getSnakeLeaderboard(limit = 15) {
  const { data, error } = await supabase.rpc('get_snake_leaderboard', {
    p_limit: limit,
  });

  if (error) {
    console.error('Błąd pobierania rankingu Snake (RPC):', error);
    return { leaderboard: [], error };
  }

  return {
    leaderboard: (data || []).map((row) => ({
      username: row.username,
      bestScore: Number(row.best_score ?? 0),
    })),
    error: null,
  };
}
