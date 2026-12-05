import { describe, expect, it } from 'vitest';
import { separerEvenements } from '../src/lib/evenements.js';

const ev = (id, date) => ({ id, data: { date: new Date(date) } });

describe('separerEvenements', () => {
  const liste = [ev('b', '2026-03-28'), ev('a', '2026-01-10'), ev('c', '2026-06-06'), ev('d', '2025-12-12')];

  it('met à venir les événements du jour même et suivants, triés du plus proche au plus lointain', () => {
    const { aVenir } = separerEvenements(liste, new Date('2026-03-28T15:00:00'));
    expect(aVenir.map((e) => e.id)).toEqual(['b', 'c']);
  });

  it('met les événements passés du plus récent au plus ancien', () => {
    const { passes } = separerEvenements(liste, new Date('2026-03-28T15:00:00'));
    expect(passes.map((e) => e.id)).toEqual(['a', 'd']);
  });
});
