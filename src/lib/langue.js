// Site bilingue : français (par défaut, à la racine) et occitan languedocien (sous /oc/).
export const LANGUES = ['fr', 'oc'];

// Chemin interne (« /pedagogie/ ») vers sa version dans la langue voulue ; le reste est rendu tel quel.
export function enLangue(chemin, langue) {
  if (!chemin || !chemin.startsWith('/') || chemin.startsWith('//')) return chemin;
  const sansOc = chemin === '/oc' || chemin.startsWith('/oc/') ? chemin.slice(3) || '/' : chemin;
  return langue === 'oc' ? '/oc' + sansOc : sansOc;
}

// Dans du HTML déjà rendu (texte d'une page), mène les liens internes vers la langue voulue.
// base : préfixe du site (« /calandreta-del-pastel/ »). Les fichiers (.pdf, .jpg…) ne changent pas.
export function liensEnLangue(html, langue, base) {
  if (langue !== 'oc') return html;
  return html.replace(/(<a\s[^>]*?href=")([^"]+)"/g, (tout, debut, url) => {
    if (!url.startsWith(base) || /\.\w+$/.test(url)) return tout;
    return `${debut}${base.slice(0, -1)}${enLangue(url.slice(base.length - 1), langue)}"`;
  });
}

const JOURS_OC = ['dimenge', 'diluns', 'dimars', 'dimècres', 'dijòus', 'divendres', 'dissabte'];
const MESES_OC = ['genièr', 'febrièr', 'març', 'abril', 'mai', 'junh', 'julhet', 'agost', 'setembre', 'octòbre', 'novembre', 'decembre'];

// « samedi 16 janvier 2027 » / « dissabte 16 de genièr de 2027 » (dates des contenus : en UTC).
export function dateLongue(date, langue) {
  if (langue !== 'oc') {
    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }
  const jorn = date.getUTCDate();
  const mes = MESES_OC[date.getUTCMonth()];
  const de = /^[aeiouàèéòó]/.test(mes) ? "d'" : 'de ';
  return `${JOURS_OC[date.getUTCDay()]} ${jorn === 1 ? '1èr' : jorn} ${de}${mes} de ${date.getUTCFullYear()}`;
}

// Page Calendrier : « ven. 22 » / « divendres 22 », et « janvier 2027 » / « genièr de 2027 ».
export function jourCourt(date, langue) {
  if (langue === 'oc') return `${JOURS_OC[date.getUTCDay()]} ${date.getUTCDate()}`;
  return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
}
export function moisAnnee(date, langue) {
  if (langue === 'oc') return `${MESES_OC[date.getUTCMonth()]} de ${date.getUTCFullYear()}`;
  return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// Données d'une page ou d'un événement dans la langue : les champs traduits remplacent le français,
// les autres (images, dates, réglages) restent ceux du français.
export function traduire(fr, oc) {
  if (!oc) return { donnees: fr, traduit: false };
  const donnees = { ...fr };
  for (const [cle, valeur] of Object.entries(oc)) if (valeur !== undefined) donnees[cle] = valeur;
  return { donnees, traduit: true };
}

// Textes fixes de l'interface.
export const TEXTES = {
  fr: {
    accueil: 'Accueil',
    titreAccueil: 'Calandreta del Pastèl – école occitane à Lavaur',
    descriptionSite: 'Calandreta del Pastèl, école immersive en occitan à Lavaur.',
    allerAuContenu: 'Aller au contenu',
    menu: 'Menu',
    menuPrincipal: 'Menu principal',
    archives: 'Archives',
    faireUnDon: 'Faire un don',
    soutenir: "Soutenir l'école",
    nousSuivre: 'Nous suivre',
    langues: 'Langue du site',
    notreEcole: 'Notre école',
    actualites: 'Actualités',
    nousContacter: 'Nous contacter',
    contactPhrase: 'Une question, une visite, une inscription ? Écrivez-nous',
    contactTelephone: 'ou appelez le',
    toutesCoordonnees: 'Toutes nos coordonnées',
    aVenir: 'À venir',
    dejaPasses: 'Déjà passés',
    aucunEvenement: 'Les prochains événements seront bientôt annoncés. Suivez-nous sur Instagram et Facebook !',
    affiche: 'Affiche',
    logo: 'Logo',
    adresse: 'Adresse',
    voirCarte: 'Voir sur la carte',
    contact: 'Contact',
    horaires: 'Horaires',
    pasTraduit: '',
    ecouter: 'Écouter',
    annule: 'Annulé',
    nouvelleDate: 'Nouvelle date',
    auLieuDu: 'au lieu du ',
    plus: 'En savoir plus',
    evenement: 'Événement',
    reunion: 'Réunion',
    reunionLegende: 'Réunion (CA / AG)',
    abonnement: "S'abonner à l'agenda :",
    autresAgendas: 'iPhone et autres agendas',
  },
  oc: {
    accueil: 'Acuèlh',
    titreAccueil: 'Calandreta del Pastèl – escòla occitana de La Vaur',
    descriptionSite: 'Calandreta del Pastèl, escòla immersiva en occitan a La Vaur.',
    allerAuContenu: 'Anar al contengut',
    menu: 'Menut',
    menuPrincipal: 'Menut principal',
    archives: 'Archius',
    faireUnDon: 'Far un don',
    soutenir: "Sosténer l'escòla",
    nousSuivre: 'Nos seguir',
    langues: 'Lenga del site',
    notreEcole: 'Nòstra escòla',
    actualites: 'Actualitats',
    nousContacter: 'Nos contactar',
    contactPhrase: 'Una question, una visita, una inscripcion ? Escrivètz-nos',
    contactTelephone: 'o sonatz al',
    toutesCoordonnees: 'Totas nòstras coordenadas',
    aVenir: 'De venir',
    dejaPasses: 'Ja passats',
    aucunEvenement: 'Los venents eveniments seràn lèu anonciats. Seguissètz-nos sus Instagram e Facebook !',
    affiche: 'Afica',
    logo: 'Lògo',
    adresse: 'Adreça',
    voirCarte: 'Veire sus la mapa',
    contact: 'Contacte',
    horaires: 'Oraris',
    ecouter: 'Escotar',
    annule: 'Anullat',
    nouvelleDate: 'Data novèla',
    auLieuDu: '',
    plus: 'Ne saber mai',
    evenement: 'Eveniment',
    reunion: 'Amassada',
    reunionLegende: "Amassada (conselh d'administracion, assemblada generala)",
    abonnement: "S'abonar a l'agenda :",
    autresAgendas: 'iPhone e autres agendas',
    pasTraduit: 'Aqueste tèxte es pas encara traduch en occitan : vaquí la version francesa.',
  },
};
