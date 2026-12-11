// Référencement : plan du site, robots.txt, adresse canonique, versions de langue, fiche de l'école pour les moteurs.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const SITE = 'https://calandreta-del-pastel.fr';
const lire = (fichier) => readFileSync(join(DIST, fichier), 'utf8');

describe('référencement', () => {
  it('robots.txt autorise le site, écarte /admin et indique le plan du site', () => {
    const robots = lire('robots.txt');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Disallow: \/admin\/$/m);
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  });

  it('le plan du site liste les pages dans les deux langues, sans /admin', () => {
    expect(existsSync(join(DIST, 'sitemap-index.xml'))).toBe(true);
    const plan = lire('sitemap-0.xml');
    for (const page of ['/', '/pedagogie/', '/evenements/', '/contact/', '/oc/', '/oc/pedagogie/']) expect(plan).toContain(`<loc>${SITE}${page}</loc>`);
    expect(plan).toContain('hreflang="oc"');
    expect(plan).not.toContain('/admin');
  });

  it('chaque page donne son adresse canonique et ses versions française et occitane', () => {
    for (const [fichier, chemin] of [['pedagogie/index.html', '/pedagogie/'], ['oc/pedagogie/index.html', '/oc/pedagogie/'], ['index.html', '/']]) {
      const html = lire(fichier);
      const fr = chemin.replace(/^\/oc\//, '/');
      expect(html, fichier).toContain(`<link rel="canonical" href="${SITE}${chemin}">`);
      expect(html, fichier).toContain(`<link rel="alternate" hreflang="fr" href="${SITE}${fr}">`);
      expect(html, fichier).toContain(`<link rel="alternate" hreflang="oc" href="${SITE}${fr === '/' ? '/oc/' : '/oc' + fr}">`);
      expect(html, fichier).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE}${fr}">`);
    }
  });

  it("l'accueil décrit l'école pour les moteurs de recherche (données structurées)", () => {
    const json = lire('index.html').match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
    expect(json).toBeTruthy();
    const ecole = JSON.parse(json);
    expect(ecole['@type']).toBe('School');
    expect(ecole.name).toBe('Calandreta del Pastèl');
    expect(ecole.url).toBe(`${SITE}/`);
    expect(ecole.address.addressLocality).toBe('Lavaur');
    expect(ecole.address.postalCode).toBe('81500');
    expect(ecole.sameAs.length).toBeGreaterThan(0);
    expect(lire('pedagogie/index.html')).not.toContain('application/ld+json');
  });
});
