# Site de la Calandreta del Pastèl

Copie de test, hors Wix, du site de l'école (le site officiel reste https://cominfocompastel.wixsite.com/calandretadelpastel).
Site statique **Astro 5** + interface d'édition **Sveltia CMS** (`/admin`), publié par GitHub Actions sur GitHub Pages :
https://calandreta-del-pastel.fr/ (domaine chez OVH : 4 enregistrements A vers GitHub Pages, CNAME www vers calandreta-del-pastel.github.io ; domaine déclaré dans Settings → Pages du dépôt)

## Où est quoi
- `src/content/pages/<nom>/index.md` : une page = un dossier (texte Markdown + ses images). `archive: true` → publiée sous `/archives/<nom>/`.
- `src/content/evenements/<date>-<titre>/index.md` : un événement = un dossier (frontmatter + `affiche`).
- `src/data/infos.json` : adresse, téléphone, e-mails, horaires, liens (pied de page, contact).
- `src/data/menu.json` : entrées du menu du haut (modifiables dans /admin), chacune `{texte, page}` où `page` = dossier de la page (choisi dans une liste via la collection cachée `toutes_pages`) ; Archives et « Faire un don » sont ajoutés par `Base.astro`.
- `src/data/reunions.json` : dates des CA et AG (modifiables dans /admin), affichées avec les événements à venir sur la page `/calendrier/` (`PageCalendrier.astro`) : vert pour un événement, corail pour une réunion. La page renvoie aussi à l'agenda Google des parents (`agenda_google`, `agenda_ics` dans `infos.json`), qui n'est pas relié au site : une date changée se corrige aux deux endroits.
- Pages créées depuis /admin (« Nouvelles pages ») : `ajoutee: true` dans leur frontmatter, publiées sous `/<nom>/`.
- `src/content.config.ts` : schéma des contenus. **Tout champ ajouté ici doit l'être aussi dans `public/admin/config.yml`** (et inversement), sinon l'interface d'édition et le site divergent.
- Site bilingue : français à la racine, occitan languedocien sous `/oc/` (routes `src/pages/oc/`, gabarits communs dans `src/components/Page*.astro` avec une prop `langue`). Traduction d'une page ou d'un événement = `index.oc.md` à côté de `index.md` (collections `pages_oc` / `evenements_oc`, seulement les champs traduits ; images, dates, liens restent ceux du français). Sans `index.oc.md`, `/oc/` montre le français avec l'avertissement `pas-traduit`. Textes fixes de l'interface : `TEXTES` dans `src/lib/langue.js` ; menu : `texte_oc` ; infos : `role_oc`, `horaires_oc`. Dans /admin, i18n Sveltia (`multiple_files`, onglet « oc »). Traduction = premier jet de Claude, à faire relire (enseignant ou Revirada), en suivant la skill utilisateur `traduction-occitan` (formes imposées, pièges catalan/français, pas d'abréviation pour la voix votz.eu, adresses postales jamais traduites ; `tests/occitan.test.js` bloque les formes fautives) ; en occitan, la Charte garde son introduction traduite et renvoie au texte officiel de la Confédération (https://calandreta.org/oc/carta-de-las-calandretas/), choix de Charles : pas de traduction maison de la Carta.
- Fréquentation : GoatCounter (sans cookie, pas de bandeau), script dans `Base.astro`, statistiques sur https://calandreta-del-pastel.goatcounter.com (compte créé par Charles). Au passage au vrai domaine, changer le domaine dans les réglages GoatCounter.
- Référencement (`tests/referencement.test.js`) : plan du site par `@astrojs/sitemap` (`sitemap-index.xml`, versions fr/oc), `public/robots.txt` (écarte `/admin/`), adresse canonique et liens `hreflang` dans `Base.astro`, fiche `School` en données structurées sur l'accueil (tirée de `infos.json`).
- `public/sons/` : sons repris de Wix (prononciation « Calandreta del Pastèl » à côté du logo, « Nòstra escòla » à côté du titre de l'accueil), joués par le bouton `Son.astro`.
- `src/lib/` : logique testée (tri des événements, préfixe des liens internes, langues : `enLangue`, `dateLongue`, `liensEnLangue`).
- `scripts/recuperer-wix.py` : extraction unique du contenu Wix (migration), n'est plus nécessaire au site.

## Règles
- Node 22.14 en local : rester sur Astro 5 (Astro 6 demande Node ≥ 22.23).
- Liens internes écrits `/page/` dans le Markdown : le plugin `rehypeLiensSite` ajoute le sous-chemin `base`. Dans les composants, passer par `lienSite()` (et `enLangue()` pour rester dans la langue affichée) ; le texte Markdown passe par `TexteEnLangue.astro`, qui mène ses liens vers `/oc/` sur les pages occitanes.
- Images : dans le dossier de la page/de l'événement, chemin relatif (`./photo.jpg`) ; Astro les redimensionne.
- `npm test` = build + Vitest sur `dist/` (pages présentes, aucun lien ni image cassé, `/admin` publié). Le workflow le lance avant chaque publication.
- Le site est reconstruit chaque nuit (cron) pour que les événements passés changent de rubrique.

## Publications Facebook / Instagram
- Textes rédigés à partir des événements et des pages du site, sans rien inventer (l'école n'est ni « gratuite » ni « bilingue » : immersive en occitan, associative, sous contrat).
- Ton d'un parent bénévole, pas d'IA : peu d'emojis (pas un par ligne), pas de listes à puces décoratives, pas de tirets cadratins, pas de formules creuses (« venez comme vous êtes », « ne manquez pas »…), pas de « ✨ ». Passer le texte par la skill `stop-slop`.
- Ne pas répéter dans le texte ce qui est déjà écrit sur l'image (demande de Charles) : seulement ce qui manque (date limite, lien…).

## Passage en version définitive
Fait : dépôt dans l'organisation GitHub `calandreta-del-pastel` (un test vérifie que `site`/`base` d'`astro.config.mjs` et `repo`/`site_url` de `public/admin/config.yml` concordent).
Reste à faire : connexion OAuth (sveltia-cms-auth sur Cloudflare Workers, retirer `auth_methods: [token]`).
