// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { rehypeLiensSite } from './src/lib/url.js';

// Publié sur GitHub Pages sous le domaine calandreta-del-pastel.fr (à la racine).
const base = '/';

export default defineConfig({
  site: 'https://calandreta-del-pastel.fr',
  base,
  trailingSlash: 'always',
  markdown: { rehypePlugins: [rehypeLiensSite({ base })] },
  // Plan du site pour les moteurs de recherche (sitemap-index.xml), avec les versions fr / oc de chaque page.
  integrations: [sitemap({ i18n: { defaultLocale: 'fr', locales: { fr: 'fr', oc: 'oc' } } })],
});
