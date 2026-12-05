// Vérifie le site construit (dist/) : à lancer après `astro build` (npm test le fait).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import config from '../astro.config.mjs';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const BASE = (config.base ?? '/').replace(/\/?$/, '/');

const PAGES = [
  '',
  'pedagogie/',
  'charte/',
  'asso-et-prix/',
  'evenements/',
  'contact/',
  'archives/vide-grenier-2025/',
  'archives/total-festum-2025/',
  'archives/loto-2026/',
];

function fichiersHtml(dossier) {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return nom === 'admin' ? [] : fichiersHtml(chemin);
    return nom.endsWith('.html') ? [chemin] : [];
  });
}

// Chemin local dans dist/ d'une URL interne au site (ou null si externe).
function cible(url) {
  if (/^(https?:|mailto:|tel:|#|data:)/.test(url) || url.startsWith('//')) return null;
  if (!url.startsWith(BASE)) return { erreur: `lien sans le préfixe ${BASE}` };
  let chemin = decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]);
  if (chemin === '' || chemin.endsWith('/')) chemin += 'index.html';
  return { chemin: join(DIST, chemin) };
}

describe('site construit', () => {
  it.each(PAGES)('la page /%s existe et a un titre', (page) => {
    const fichier = join(DIST, page, 'index.html');
    expect(existsSync(fichier), fichier).toBe(true);
    expect(readFileSync(fichier, 'utf8')).toMatch(/<title>[^<]+<\/title>/);
  });

  it('aucun lien interne ni image cassé', () => {
    const casses = [];
    for (const fichier of fichiersHtml(DIST)) {
      const html = readFileSync(fichier, 'utf8');
      for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const c = cible(url.replaceAll('&amp;', '&'));
        if (!c) continue;
        if (c.erreur || !existsSync(c.chemin)) casses.push(`${fichier} -> ${url} ${c.erreur ?? ''}`);
      }
    }
    expect(casses).toEqual([]);
  });

  it("l'interface d'édition /admin est publiée", () => {
    expect(existsSync(join(DIST, 'admin/index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'admin/config.yml'))).toBe(true);
  });

  it('la page Événements liste les événements de la saison', () => {
    const html = readFileSync(join(DIST, 'evenements/index.html'), 'utf8');
    for (const titre of ['Concert Nadau', 'Carnaval', 'Total Festum', 'Loto']) expect(html).toContain(titre);
  });
});
