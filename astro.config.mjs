// @ts-check
import { defineConfig } from 'astro/config';
import { rehypeLiensSite } from './src/lib/url.js';

// Publié sur GitHub Pages sous le domaine calandreta-del-pastel.fr (à la racine).
const base = '/';

export default defineConfig({
  site: 'https://calandreta-del-pastel.fr',
  base,
  trailingSlash: 'always',
  markdown: { rehypePlugins: [rehypeLiensSite({ base })] },
});
