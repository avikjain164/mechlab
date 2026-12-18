import { getSupabase, friendlyError } from './client';

export interface LeaderboardRow {
  rank: number;
  username: string;
  displayName: string;
  points: number;
  challengesCompleted: number;
}

export interface PublicProfile {
  username: string;
  displayName: string;
  memberSince: string;
  points: number;
  challengesCompleted: number;
  achievements: { id: string; unlockedAt: string }[];
}

/** Public leaderboard: opted-in users only, approved fields only (database function). */
export async function fetchLeaderboard(limit = 50): Promise<LeaderboardRow[]> {
  const { data, error } = await getSupabase().rpc('get_leaderboard', { p_limit: limit });
  if (error) throw new Error(friendlyError(error));
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    rank: Number(r.rank),
    username: String(r.username),
    displayName: String(r.display_name),
    points: Number(r.points),
    challengesCompleted: Number(r.challenges_completed),
  }));
}

export async function fetchPublicProfile(username: string): Promise<PublicProfile | null> {
  const { data, error } = await getSupabase().rpc('get_public_profile', { p_username: username });
  if (error) throw new Error(friendlyError(error));
  if (!data) return null;
  const r = data as Record<string, unknown>;
  return {
    username: String(r.username),
    displayName: String(r.display_name),
    memberSince: String(r.member_since),
    points: Number(r.points),
    challengesCompleted: Number(r.challenges_completed),
    achievements: ((r.achievements ?? []) as { id: string; unlocked_at: string }[]).map((a) => ({
      id: a.id,
      unlockedAt: a.unlocked_at,
    })),
  };
}
