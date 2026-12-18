import { CALCULATORS, LIBRARY_SUBJECTS, SIMULATIONS } from './catalog';
import { CHALLENGES } from './challenges/catalog';
import { DIFFICULTY_LABELS } from './challenges/types';
import { ARTICLE_INDEX } from './library/registry';
import { MODULES } from './modules';

/**
 * Global search over real, existing content: calculators, simulations, library articles and
 * subjects, challenges and app pages.
 */

export type SearchEntryType =
  'page' | 'calculator' | 'simulation' | 'article' | 'challenge' | 'subject';

export interface SearchEntry {
  id: string;
  type: SearchEntryType;
  title: string;
  description: string;
  path: string;
  keywords: string[];
}

export const SEARCH_TYPE_LABELS: Record<SearchEntryType, string> = {
  page: 'Pages',
  calculator: 'Calculators',
  simulation: 'Simulations',
  article: 'Articles',
  challenge: 'Challenges',
  subject: 'Library subjects',
};

export const SEARCH_TYPE_ORDER: SearchEntryType[] = [
  'calculator',
  'simulation',
  'article',
  'challenge',
  'subject',
  'page',
];

export function buildSearchIndex(): SearchEntry[] {
  return [
    ...CALCULATORS.map((c) => ({
      id: `calculator:${c.slug}`,
      type: 'calculator' as const,
      title: c.name,
      description: c.summary,
      path: `/calculators/${c.slug}`,
      keywords: c.keywords,
    })),
    ...SIMULATIONS.map((s) => ({
      id: `simulation:${s.slug}`,
      type: 'simulation' as const,
      title: s.name,
      description: s.summary,
      path: `/simulations/${s.slug}`,
      keywords: [...s.keywords, s.controls],
    })),
    ...ARTICLE_INDEX.map((a) => ({
      id: `article:${a.slug}`,
      type: 'article' as const,
      title: a.title,
      description: a.summary,
      path: `/learn/${a.slug}`,
      keywords: [...a.keywords, LIBRARY_SUBJECTS.find((l) => l.slug === a.subject)?.name ?? ''],
    })),
    ...CHALLENGES.map((c) => ({
      id: `challenge:${c.id}`,
      type: 'challenge' as const,
      title: c.title,
      description: `${DIFFICULTY_LABELS[c.difficulty]} · ${LIBRARY_SUBJECTS.find((l) => l.slug === c.subject)?.name ?? ''}`,
      path: `/challenges/${c.id}`,
      keywords: [c.subject.replace(/-/g, ' '), c.difficulty],
    })),
    ...LIBRARY_SUBJECTS.map((l) => ({
      id: `subject:${l.slug}`,
      type: 'subject' as const,
      title: l.name,
      description: l.summary,
      path: `/learn?category=${l.slug}`,
      keywords: l.topics,
    })),
    ...MODULES.map((m) => ({
      id: `page:${m.id}`,
      type: 'page' as const,
      title: m.label,
      description: m.description,
      path: m.path,
      keywords: [],
    })),
  ];
}

export const normalize = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const words = (text: string) => normalize(text).split(' ').filter(Boolean);

function scoreToken(token: string, entry: SearchEntry): number {
  const titleWords = words(entry.title);
  if (titleWords.some((w) => w === token)) return 8;
  if (titleWords.some((w) => w.startsWith(token))) return 6;
  if (normalize(entry.title).includes(token)) return 4;
  const keywordWords = entry.keywords.flatMap(words);
  if (keywordWords.some((w) => w.startsWith(token))) return 3;
  if (normalize(entry.description).includes(token)) return 1;
  return 0;
}

export interface SearchOptions {
  types?: SearchEntryType[];
  limit?: number;
}

/** Ranked results; every query token must match the entry somewhere. */
export function searchContent(
  query: string,
  index: SearchEntry[],
  { types, limit = 20 }: SearchOptions = {},
): SearchEntry[] {
  const tokens = words(query);
  if (tokens.length === 0) return [];

  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of index) {
    if (types && !types.includes(entry.type)) continue;
    let total = 0;
    let matchedAll = true;
    for (const token of tokens) {
      const s = scoreToken(token, entry);
      if (s === 0) {
        matchedAll = false;
        break;
      }
      total += s;
    }
    if (matchedAll) scored.push({ entry, score: total });
  }

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        SEARCH_TYPE_ORDER.indexOf(a.entry.type) - SEARCH_TYPE_ORDER.indexOf(b.entry.type) ||
        a.entry.title.localeCompare(b.entry.title),
    )
    .slice(0, limit)
    .map((s) => s.entry);
}
