import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Pages du site : un dossier par page (index.md + ses images), modifiables dans /admin.
const pages = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/pages', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) =>
    z.object({
      titre: z.string(),
      description: z.string().optional(),
      image: image().optional(),
      image_alt: z.string().optional(),
      archive: z.boolean().default(false), // publiée sous /archives/<nom>/
      ajoutee: z.boolean().default(false), // page créée depuis /admin (« Nouvelles pages »)
      partenaires: z
        .array(z.object({ nom: z.string(), info: z.string().optional(), logo: image().optional(), lien: z.string().url().optional() }))
        .optional(),
      // Accueil uniquement
      points: z.array(z.object({ texte: z.string(), lien: z.string().optional() })).optional(),
      a_la_une: z.array(z.string()).optional(), // dossiers des événements montrés dans l'encart Actualités
    }),
});

// Événements : un dossier par événement (index.md + affiche).
const evenements = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/evenements', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) =>
    z.object({
      titre: z.string(),
      date: z.coerce.date(),
      date_affichee: z.string().optional(), // ex. « Fin mars 2027 » : remplace le jour exact à l'affichage
      horaire: z.string().optional(),
      lieu: z.string(),
      affiche: image().optional(),
      lien: z.string().optional(), // adresse complète (HelloAsso…) ou page du site (/archives/…/)
    }),
});

export const collections = { pages, evenements };
