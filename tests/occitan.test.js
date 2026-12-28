// Textes occitans du site : formes fautives relevées par Charles (voir la skill traduction-occitan).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TEXTES } from '../src/lib/langue.js';
import infos from '../src/data/infos.json';
import { reunions } from '../src/data/reunions.json';
import menu from '../src/data/menu.json';

const CONTENU = new URL('../src/content/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

// Les adresses postales ne se traduisent pas (demande de Charles) : on les retire avant de chercher les fautes.
const ADRESSE = /(\d+ av\.|Allées) [^",\n]*, Lavaur/g;

const fichiersOc = readdirSync(CONTENU, { recursive: true })
  .filter((f) => String(f).endsWith('index.oc.md'))
  .map((f) => [String(f), readFileSync(join(CONTENU, String(f)), 'utf8').replace(ADRESSE, '')]);

const textesOc = [
  ...fichiersOc,
  ['TEXTES.oc', JSON.stringify(Object.values(TEXTES.oc))],
  ['menu.json texte_oc', JSON.stringify(menu.entrees.map((e) => e.texte_oc))],
  ['reunions.json titre_oc / lieu_oc', JSON.stringify(reunions.map((r) => [r.titre_oc, r.lieu_oc]))],
  ['infos.json role_oc / horaires_oc', JSON.stringify([infos.emails.map((e) => e.role_oc), infos.horaires_oc])],
];

const FAUTES = [
  [/Men[ùú]|Menu\b/i, 'menut'],
  [/Lavaur/, 'La Vaur'],
  [/\blaic/i, 'laïc'],
  [/\betc\b/i, "rien (votz.eu ne lit pas « etc. »)"],
  [/Técou/, 'Tecon'],
];

describe('textes occitans', () => {
  it('il y a bien des textes occitans à vérifier', () => {
    expect(fichiersOc.length).toBeGreaterThan(20);
  });
  for (const [motif, bonneForme] of FAUTES) {
    it(`n'écrivent pas ${motif} (écrire : ${bonneForme})`, () => {
      const fautifs = textesOc.filter(([, texte]) => motif.test(texte)).map(([nom]) => nom);
      expect(fautifs).toEqual([]);
    });
  }
});
