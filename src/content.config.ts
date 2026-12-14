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
      annule: z.boolean().optional(), // croix sur l'affiche, date barrée
      nouvelle_date: z.string().optional(), // ex. « 22 janvier ? » : affichée sous la date d'origine
      ancienne_date: z.coerce.date().optional(), // date changée : ancienne date barrée sous la nouvelle
    }),
});

// Traductions en occitan : index.oc.md à côté de index.md (seulement les champs traduits ;
// images, dates et réglages restent ceux du français). Sans ce fichier, /oc/ montre le français.
const pages_oc = defineCollection({
  loader: glob({ pattern: '*/index.oc.md', base: './src/content/pages', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    titre: z.string().optional(),
    description: z.string().optional(),
    image_alt: z.string().optional(),
    points: z.array(z.object({ texte: z.string(), lien: z.string().optional() })).optional(),
  }),
});

const evenements_oc = defineCollection({
  loader: glob({ pattern: '*/index.oc.md', base: './src/content/evenements', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    titre: z.string().optional(),
    date_affichee: z.string().optional(),
    nouvelle_date: z.string().optional(),
    horaire: z.string().optional(),
    lieu: z.string().optional(),
  }),
});

export const collections = { pages, evenements, pages_oc, evenements_oc };
