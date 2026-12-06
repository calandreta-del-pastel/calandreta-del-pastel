// Version d'une page ou d'un événement dans la langue demandée (traduction occitane si elle existe).
import { getEntry, type CollectionEntry } from 'astro:content';
import { traduire } from './langue.js';

type Langue = 'fr' | 'oc';

export async function enVersion<C extends 'pages' | 'evenements'>(collection: C, entree: CollectionEntry<C>, langue: Langue) {
  const oc = langue === 'oc' ? await getEntry(`${collection}_oc` as 'pages_oc' | 'evenements_oc', entree.id) : undefined;
  const { donnees, traduit } = traduire(entree.data, oc?.data);
  return {
    donnees: donnees as CollectionEntry<C>['data'],
    traduit: langue === 'fr' || traduit,
    // Texte : celui de la traduction s'il y en a un, sinon le français.
    texte: oc?.body?.trim() ? oc : entree,
  };
}
