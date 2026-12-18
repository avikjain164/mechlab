import { describe, expect, it } from 'vitest';
import { CALCULATORS, LIBRARY_SUBJECTS, SIMULATIONS } from './catalog';
import { CHALLENGES } from './challenges/catalog';
import { ARTICLE_INDEX } from './library/registry';
import { MODULES } from './modules';
import { buildSearchIndex, normalize, searchContent } from './search';

const index = buildSearchIndex();
const titles = (query: string, options?: Parameters<typeof searchContent>[2]) =>
  searchContent(query, index, options).map((r) => r.title);

describe('buildSearchIndex', () => {
  it('indexes every calculator, simulation, article, subject and module exactly once', () => {
    expect(index).toHaveLength(
      CALCULATORS.length +
        SIMULATIONS.length +
        ARTICLE_INDEX.length +
        CHALLENGES.length +
        LIBRARY_SUBJECTS.length +
        MODULES.length,
    );
    expect(new Set(index.map((e) => e.id)).size).toBe(index.length);
  });

  it('points every entry at an app path', () => {
    for (const entry of index) expect(entry.path).toMatch(/^\/[a-z]/);
  });
});

describe('searchContent', () => {
  it('finds by title prefix and ranks title matches first', () => {
    expect(titles('torq')[0]).toBe('Torque');
    expect(titles('gear').slice(0, 2)).toEqual(['Gear Ratio', 'Gear Train']);
  });

  it('finds by keyword', () => {
    // Title word match (8) outranks keyword matches (3).
    expect(titles('hooke')).toEqual([
      "Stress, Strain and Hooke's Law",
      'Spring Force',
      'Spring and Mass',
    ]);
    expect(titles('friction')).toContain('Inclined Plane');
  });

  it('requires every token to match', () => {
    expect(titles('spring calculator force')).toEqual([]);
    // The exact title match ranks first; the simulation also matches ("applied force").
    expect(titles('spring force')).toEqual(['Spring Force', 'Spring and Mass']);
  });

  it('is case- and accent-insensitive', () => {
    expect(titles('PROJECTILE')).toEqual(titles('projectile'));
    expect(normalize('Hooké’s Law')).toBe('hooke s law');
  });

  it('filters by type', () => {
    expect(titles('projectile', { types: ['simulation'] })).toEqual(['Projectile Motion']);
    expect(searchContent('projectile', index, { types: ['simulation'] })[0]?.path).toBe(
      '/simulations/projectile',
    );
  });

  it('finds library articles by title and keyword', () => {
    expect(searchContent('buoyancy', index)[0]?.path).toBe('/learn/pressure-and-buoyancy');
    expect(titles('entropy', { types: ['article'] })).toEqual(['The Laws of Thermodynamics']);
    // Articles are also findable by their subject name.
    expect(titles('robotics', { types: ['article'] })).toEqual([
      'Actuators, Sensors and Feedback Control',
      'Degrees of Freedom and Robot Arms',
    ]);
  });

  it('returns nothing for empty or unmatched queries', () => {
    expect(titles('')).toEqual([]);
    expect(titles('   ')).toEqual([]);
    expect(titles('quantum chromodynamics')).toEqual([]);
  });

  it('finds navigation pages', () => {
    expect(titles('dash')).toEqual(['Dashboard']);
    // Settings also matches ("leaderboard preferences") but ranks below the title match.
    expect(titles('leader')).toEqual(['Leaderboard', 'Settings']);
  });
});
