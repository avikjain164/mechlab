import { describe, expect, it } from 'vitest';
import { relativeTime } from './time';

const now = new Date('2026-12-17T12:00:00Z');

describe('relativeTime', () => {
  it('formats recent and older times', () => {
    expect(relativeTime('2026-12-17T11:59:50Z', now)).toBe('just now');
    expect(relativeTime('2026-12-17T11:55:00Z', now)).toBe('5 minutes ago');
    expect(relativeTime('2026-12-17T09:00:00Z', now)).toBe('3 hours ago');
    expect(relativeTime('2026-12-16T12:00:00Z', now)).toBe('yesterday');
    expect(relativeTime('not a date', now)).toBe('');
  });
});
