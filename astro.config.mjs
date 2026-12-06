// @ts-check
import { defineConfig } from 'astro/config';
import { rehypeLiensSite } from './src/lib/url.js';

// Copie de test publiée sur GitHub Pages (sous-chemin /calandreta-del-pastel/).
// Pour le domaine définitif : site 'https://calandreta-del-pastel.fr' et retirer base.
const base = '/calandreta-del-pastel';

export default defineConfig({
  site: 'https://calandreta-del-pastel.github.io',
  base,
  trailingSlash: 'always',
  markdown: { rehypePlugins: [rehypeLiensSite({ base })] },
});
