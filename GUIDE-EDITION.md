# Modifier le site de la Calandreta – guide pour les parents

Pas besoin de savoir coder : tout se fait depuis un navigateur (Chrome, Edge ou Firefox, sur ordinateur de préférence).

## 1. Se connecter (la première fois)

1. Avoir un compte GitHub (gratuit) et avoir été ajouté au projet par un parent déjà éditeur.
2. Ouvrir https://calandreta-del-pastel.github.io/calandreta-del-pastel/admin/
3. Cliquer **« Se connecter avec un jeton d'accès »**, suivre le lien proposé vers GitHub, cliquer **Generate token** en bas de page, copier le jeton et le coller dans la fenêtre.
   Le navigateur s'en souvient : on ne le fait qu'une fois par ordinateur. Ne jamais envoyer ce jeton à quelqu'un.
   Si vous créez le jeton vous-même (« Fine-grained token »), donnez-lui accès au dépôt `calandreta-del-pastel` avec **Contents** et **Pull requests** en *Read and write* (sans « Pull requests », les brouillons ne marchent pas).

## Brouillon ou publication directe

Le bouton d'enregistrement a deux choix :

- **Enregistrer** : la modification est gardée en **brouillon**, le site en ligne ne change pas. On la retrouve dans **Flux éditorial** (en haut de `/admin`), d'où l'on peut la reprendre, la **publier**, ou la jeter (**Supprimer les modifications non publiées**).
- **Enregistrer et publier** (petite flèche à côté d'Enregistrer) : en ligne tout de suite, pour une petite correction.

Une fois publiée, la modification est en ligne 1 à 2 minutes plus tard.

## 2. Ajouter un événement

1. Menu **Événements** → **Nouvel événement**.
2. Remplir le titre, la date, le lieu ; ajouter l'affiche (glisser l'image) ; coller le lien HelloAsso s'il y en a un.
3. Cliquer **Enregistrer et publier** (ou **Enregistrer** pour un brouillon à publier plus tard).

L'événement passe tout seul dans « Déjà passés » le lendemain de sa date. Pour retirer un vieil événement : l'ouvrir puis **Supprimer**.

## 3. Changer un texte, un tarif, une photo

- **Pages** → choisir la page (Accueil, Pédagogie, Asso et prix…) → modifier → **Enregistrer**.
- Les tarifs sont dans **Pages → Asso et prix** (le tableau se modifie comme un tableau Word).
- Adresse, téléphone, e-mails, horaires, liens HelloAsso / Instagram / Facebook : **Infos pratiques**.
- Pour un lien vers une autre page du site, écrire par exemple `/contact/` ou `/evenements/`.

## 4. Créer une page et changer le menu du haut

1. **Nouvelles pages** → **Nouvelle page** : titre, texte, photo → **Enregistrer**. Son adresse vient du titre : « Sorties scolaires » donne `/sorties-scolaires/`.
2. Pour la mettre dans le menu : **Menu du haut** → **Ajouter** une entrée : le texte affiché, puis la page choisie dans la liste → **Enregistrer**.

Dans **Menu du haut**, on peut aussi renommer, retirer ou glisser les entrées pour changer l'ordre. Le menu « Archives » et le bouton « Faire un don » s'ajoutent tout seuls. Supprimer une page la retire aussi du menu.

## 5. Créer une page d'archive (ex. fête de fin d'année)

**Archives** → **Nouvelle page d'archive** : titre, texte, photo, et éventuellement la liste des partenaires avec leurs logos. Elle apparaît dans le menu « Archives ».

## 5 bis. Version occitane

Le site existe en français et en occitan (drapeaux en haut à droite). Dans chaque page ou événement, l'onglet **oc** en haut du formulaire donne la version occitane : titre, textes, description de la photo. Les photos, dates et liens se règlent seulement en français, ils servent aux deux langues.

Si la version occitane est vide, le site montre le texte français avec la mention « pas encara traduch ». Pour le menu du haut et les infos pratiques, des champs « en occitan » sont à côté des champs français.

## 6. En cas de souci

- Rien ne change après 5 minutes ? Une page est peut-être mal remplie (un champ obligatoire vide, une date invalide) : dans ce cas le site **n'est pas cassé**, il garde simplement l'ancienne version. Prévenir la commission communication.
- Chaque enregistrement est gardé dans l'historique : on peut toujours revenir en arrière.

## 7. Ajouter un parent éditeur

Le parent se crée un compte GitHub gratuit (avec son adresse perso), puis un propriétaire de l'organisation, sur https://github.com/orgs/calandreta-del-pastel/people :

1. **Invite member** → pseudo GitHub du parent → rôle **Member** ; il accepte l'invitation reçue par e-mail.
2. Le mettre dans l'équipe **Éditeurs** (onglet **Teams**), qui a le droit **Write** sur le dépôt `calandreta-del-pastel`.
3. Lui envoyer ce guide.

Pour retirer quelqu'un : **People** → son nom → **Remove from organization**.
