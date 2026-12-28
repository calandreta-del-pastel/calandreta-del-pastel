import { describe, expect, it } from 'vitest';
import { dateLongue, enLangue, jourCourt, liensEnLangue, moisAnnee, traduire } from '../src/lib/langue.js';

describe('enLangue', () => {
  it("ajoute /oc devant les liens internes pour l'occitan", () => {
    expect(enLangue('/pedagogie/', 'oc')).toBe('/oc/pedagogie/');
    expect(enLangue('/', 'oc')).toBe('/oc/');
    expect(enLangue('/archives/loto-2026/', 'oc')).toBe('/oc/archives/loto-2026/');
  });
  it('ne double pas /oc et le retire pour le français', () => {
    expect(enLangue('/oc/pedagogie/', 'oc')).toBe('/oc/pedagogie/');
    expect(enLangue('/oc/pedagogie/', 'fr')).toBe('/pedagogie/');
    expect(enLangue('/oc/', 'fr')).toBe('/');
    expect(enLangue('/pedagogie/', 'fr')).toBe('/pedagogie/');
  });
  it('laisse les liens externes, mailto et ancres', () => {
    expect(enLangue('https://www.helloasso.com/x', 'oc')).toBe('https://www.helloasso.com/x');
    expect(enLangue('mailto:a@b.fr', 'oc')).toBe('mailto:a@b.fr');
    expect(enLangue('#contenu', 'oc')).toBe('#contenu');
  });
  it("ne touche pas /octobre/ (seul le dossier /oc/ compte)", () => {
    expect(enLangue('/octobre/', 'fr')).toBe('/octobre/');
  });
});

describe('dateLongue', () => {
  const d = new Date('2027-01-16T00:00:00Z');
  it('en français', () => expect(dateLongue(d, 'fr')).toBe('samedi 16 janvier 2027'));
  it('en occitan languedocien', () => expect(dateLongue(d, 'oc')).toBe('dissabte 16 de genièr de 2027'));
  it('en occitan, 1er du mois et mois commençant par une voyelle', () => {
    expect(dateLongue(new Date('2027-04-01T00:00:00Z'), 'oc')).toBe("dijòus 1èr d'abril de 2027");
    expect(dateLongue(new Date('2026-10-18T00:00:00Z'), 'oc')).toBe("dimenge 18 d'octòbre de 2026");
  });
});

describe('traduire', () => {
  const fr = { titre: 'Pédagogie', description: 'Texte fr', image: 'img', archive: false };
  it("remplace les champs traduits et garde les autres (images, réglages)", () => {
    expect(traduire(fr, { titre: 'Pedagogia', description: undefined })).toEqual({
      donnees: { titre: 'Pedagogia', description: 'Texte fr', image: 'img', archive: false },
      traduit: true,
    });
  });
  it('sans traduction, renvoie le français et le signale', () => {
    expect(traduire(fr, undefined)).toEqual({ donnees: fr, traduit: false });
  });
});

describe('liensEnLangue', () => {
  const base = '/site/';
  const html = '<a href="/site/pedagogie/">P</a> <a href="/site/oc/charte/">C</a> <a href="/site/doc.pdf">D</a> <a href="https://x.fr/">X</a> <img src="/site/_astro/a.webp">';
  it("en occitan, mène les liens internes vers /oc/ (pas les fichiers ni l'extérieur)", () => {
    expect(liensEnLangue(html, 'oc', base)).toBe(
      '<a href="/site/oc/pedagogie/">P</a> <a href="/site/oc/charte/">C</a> <a href="/site/doc.pdf">D</a> <a href="https://x.fr/">X</a> <img src="/site/_astro/a.webp">',
    );
  });
  it('en français, ne change rien', () => expect(liensEnLangue(html, 'fr', base)).toBe(html));
});

describe('dates du calendrier', () => {
  const date = new Date('2027-01-22');
  it('donne le jour et le mois en français', () => {
    expect(jourCourt(date, 'fr')).toBe('ven. 22');
    expect(moisAnnee(date, 'fr')).toBe('janvier 2027');
  });
  it('donne le jour et le mois en occitan, sans abréviation', () => {
    expect(jourCourt(date, 'oc')).toBe('divendres 22');
    expect(moisAnnee(date, 'oc')).toBe('genièr de 2027');
  });
});
