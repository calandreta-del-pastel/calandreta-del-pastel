import { describe, expect, it } from 'vitest';
import { lienSite } from '../src/lib/url.js';

describe('lienSite', () => {
  it('préfixe les liens internes', () => expect(lienSite('/contact/', '/calandreta-del-pastel/')).toBe('/calandreta-del-pastel/contact/'));
  it('ne double pas le préfixe', () => expect(lienSite('/calandreta-del-pastel/contact/', '/calandreta-del-pastel/')).toBe('/calandreta-del-pastel/contact/'));
  it('laisse les liens externes et mailto', () => {
    expect(lienSite('https://helloasso.com/x', '/b/')).toBe('https://helloasso.com/x');
    expect(lienSite('mailto:a@b.fr', '/b/')).toBe('mailto:a@b.fr');
  });
  it('fonctionne sans sous-chemin', () => expect(lienSite('/contact/', '/')).toBe('/contact/'));
});
