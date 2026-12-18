import { CHALLENGES } from './catalog';
import type { Challenge } from './types';

/** FNV-1a: a stable hash so the daily order is a fixed shuffle, the same for everyone. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

const ORDER = [...CHALLENGES].sort((a, b) => hash(a.id) - hash(b.id) || a.id.localeCompare(b.id));

/** UTC day number, so everyone sees the same challenge on the same calendar day (UTC). */
export const utcDay = (date: Date) =>
  Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000);

/** The challenge of the day: deterministic by date; cycles through every challenge before repeating. */
export function dailyChallenge(date = new Date()): Challenge {
  return ORDER[utcDay(date) % ORDER.length]!;
}
