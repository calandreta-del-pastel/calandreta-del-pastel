import { describe, expect, it } from 'vitest';
import { calendrier, separerEvenements } from '../src/lib/evenements.js';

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

describe('calendrier', () => {
  it('mêle événements et réunions à venir, triés et regroupés par mois', () => {
    const evenements = [ev('bal', '2027-01-22'), ev('carnaval', '2027-03-20'), ev('passe', '2026-10-18')];
    const reunions = [{ titre: 'CA', date: '2027-03-30' }, { titre: 'AG', date: '2027-01-23' }, { titre: 'vieux', date: '2026-12-08' }];
    const mois = calendrier(evenements, reunions, new Date('2027-01-01T10:00:00'));
    expect(mois.map((m) => m.map((l) => l.evenement?.id ?? l.reunion.titre))).toEqual([['bal', 'AG'], ['carnaval', 'CA']]);
  });
});
