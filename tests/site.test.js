// Vérifie le site construit (dist/) : à lancer après `astro build` (npm test le fait).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import config from '../astro.config.mjs';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const BASE = (config.base ?? '/').replace(/\/?$/, '/');

const PAGES = [
  '',
  'pedagogie/',
  'charte/',
  'asso-et-prix/',
  'evenements/',
  'calendrier/',
  'contact/',
  'archives/vide-grenier-2025/',
  'archives/total-festum-2025/',
  'archives/loto-2026/',
];

function fichiersHtml(dossier) {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return nom === 'admin' ? [] : fichiersHtml(chemin);
    return nom.endsWith('.html') ? [chemin] : [];
  });
}

// Chemin local dans dist/ d'une URL interne au site (ou null si externe).
function cible(url) {
  if (/^(https?:|webcal:|mailto:|tel:|#|data:)/.test(url) || url.startsWith('//')) return null;
  if (!url.startsWith(BASE)) return { erreur: `lien sans le préfixe ${BASE}` };
  let chemin = decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]);
  if (chemin === '' || chemin.endsWith('/')) chemin += 'index.html';
  return { chemin: join(DIST, chemin) };
}

describe('site construit', () => {
  it.each(PAGES)('la page /%s existe et a un titre', (page) => {
    const fichier = join(DIST, page, 'index.html');
    expect(existsSync(fichier), fichier).toBe(true);
    expect(readFileSync(fichier, 'utf8')).toMatch(/<title>[^<]+<\/title>/);
  });

  it('aucun lien interne ni image cassé', () => {
    const casses = [];
    for (const fichier of fichiersHtml(DIST)) {
      const html = readFileSync(fichier, 'utf8');
      for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const c = cible(url.replaceAll('&amp;', '&'));
        if (!c) continue;
        if (c.erreur || !existsSync(c.chemin)) casses.push(`${fichier} -> ${url} ${c.erreur ?? ''}`);
      }
    }
    expect(casses).toEqual([]);
  });

  it.each(PAGES)('la page /%s existe aussi en occitan (/oc/), en lang="oc"', (page) => {
    const fichier = join(DIST, 'oc', page, 'index.html');
    expect(existsSync(fichier), fichier).toBe(true);
    expect(readFileSync(fichier, 'utf8')).toMatch(/<html lang="oc"/);
    expect(readFileSync(join(DIST, page, 'index.html'), 'utf8')).toMatch(/<html lang="fr"/);
  });

  it.each(PAGES)('la page /%s a ses deux drapeaux, vers la même page en français et en occitan', (page) => {
    for (const html of [readFileSync(join(DIST, page, 'index.html'), 'utf8'), readFileSync(join(DIST, 'oc', page, 'index.html'), 'utf8')]) {
      expect(html).toContain(`href="${BASE}${page}" hreflang="fr"`);
      expect(html).toContain(`href="${BASE}oc/${page}" hreflang="oc"`);
    }
  });

  it("en occitan, les liens vers les pages du site restent en occitan (sauf le drapeau français)", () => {
    const fautifs = [];
    for (const fichier of fichiersHtml(join(DIST, 'oc'))) {
      const html = readFileSync(fichier, 'utf8');
      for (const [balise, url] of html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)) {
        if (!url.startsWith(BASE) || /\.\w+$/.test(url) || balise.includes('hreflang="fr"')) continue;
        if (!url.startsWith(`${BASE}oc/`)) fautifs.push(`${fichier} -> ${url}`);
      }
    }
    expect(fautifs).toEqual([]);
  });

  it("une page sans traduction s'affiche en français en occitan, avec un avertissement ; une page traduite, sans", () => {
    const dossiers = readdirSync(new URL('../src/content/pages/', import.meta.url));
    const traduites = dossiers.filter((d) => existsSync(new URL(`../src/content/pages/${d}/index.oc.md`, import.meta.url)));
    expect(traduites.length, 'au moins une page traduite').toBeGreaterThan(0);
    for (const page of PAGES) {
      const dossier = page === '' ? 'accueil' : page.replace(/^archives\//, '').replace(/\/$/, '');
      const html = readFileSync(join(DIST, 'oc', page, 'index.html'), 'utf8');
      if (traduites.includes(dossier)) expect(html, page).not.toContain('class="pas-traduit"');
      else expect(html, page).toMatch(/class="pas-traduit"[^>]*>[^<]*pas encara traduch/);
    }
  });

  it("/admin édite chaque texte en français et en occitan (fichiers index.md et index.oc.md)", () => {
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(admin).toMatch(/^i18n:\n  structure: multiple_files\n  locales: \[fr, oc\]\n  default_locale: fr\n(  .*\n)*  omit_default_locale_from_file_path: true/m);
    expect(admin).toContain('file: src/content/pages/pedagogie/index.{{locale}}.md');
  });

  it('une affiche paysage (Grand Bal Trad) prend une carte plus large ; une affiche verticale, non', () => {
    const html = readFileSync(join(DIST, 'index.html'), 'utf8');
    const cartes = html.match(/<li class="carte[^"]*">[\s\S]*?<\/li>/g);
    expect(cartes.find((c) => c.includes('Grand Bal Trad'))).toMatch(/^<li class="carte paysage">/);
    expect(cartes.find((c) => c.includes('Portes ouvertes'))).toMatch(/^<li class="carte">/);
  });
  it('La Passem garde une carte de taille normale dans les événements (logo réduit sur fond vertical)', () => {
    const html = readFileSync(join(DIST, 'evenements', 'index.html'), 'utf8');
    const cartes = html.match(/<li class="carte[^"]*">[\s\S]*?<\/li>/g);
    expect(cartes.find((c) => c.includes('La Passem'))).toMatch(/^<li class="carte">/);
  });

  it("l'accueil propose le documentaire audio de Résonance Sonore (2024), en français et en occitan", () => {
    for (const page of ['index.html', 'oc/index.html']) {
      const html = readFileSync(join(DIST, page), 'utf8');
      expect(html, page).toContain('href="https://resonance-sonore.fr/emissions/societe/calandreta-lecole-occitane/"');
      expect(html, page).toMatch(/<audio [^>]*src="https:\/\/resonance-sonore\.fr\/[^"]+\.mp3"/);
    }
  });

  it.each(PAGES)('la page /%s compte ses visites (GoatCounter), en français et en occitan', (page) => {
    for (const fichier of [join(DIST, page, 'index.html'), join(DIST, 'oc', page, 'index.html')]) {
      expect(readFileSync(fichier, 'utf8'), fichier).toContain('<script data-goatcounter="https://calandreta-del-pastel.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>');
    }
  });

  it("en occitan, la Charte renvoie au texte officiel de la Confédération au lieu d'une traduction maison", () => {
    const html = readFileSync(join(DIST, 'oc/charte/index.html'), 'utf8');
    expect(html).toContain('href="https://calandreta.org/oc/carta-de-las-calandretas/"');
    expect(html).not.toContain('1.1.');
  });

  it.each(PAGES)('la page /%s fait entendre « Calandreta del Pastèl » à côté du logo (son repris de Wix), en français et en occitan', (page) => {
    for (const fichier of [join(DIST, page, 'index.html'), join(DIST, 'oc', page, 'index.html')]) {
      const html = readFileSync(fichier, 'utf8');
      // à côté du logo, dans l'en-tête (et plus dans le pied de page)
      expect(html, fichier).toMatch(new RegExp(String.raw`<a class="logo"[\s\S]*?</a>\s*<button [^>]*class="son"[^>]*data-son="${BASE}sons/calandreta-del-pastel\.mp3"`));
      expect(html.split('<footer')[1], fichier).not.toContain('calandreta-del-pastel.mp3');
    }
  });

  it("l'accueil fait entendre « Nòstra escòla » à côté de son titre, et les sons sont publiés", () => {
    for (const page of ['index.html', 'oc/index.html']) {
      expect(readFileSync(join(DIST, page), 'utf8'), page).toMatch(new RegExp(`<h1>[^<]*<button [^>]*class="son"[^>]*data-son="${BASE}sons/nostra-escola\.mp3"`));
    }
    for (const son of ['calandreta-del-pastel.mp3', 'nostra-escola.mp3']) expect(existsSync(join(DIST, 'sons', son)), son).toBe(true);
  });
  it("la page Pédagogie fait entendre « Pedagogia » à côté de son titre", () => {
    for (const page of ['pedagogie/index.html', 'oc/pedagogie/index.html']) {
      expect(readFileSync(join(DIST, page), 'utf8'), page).toMatch(new RegExp(`<h1>[^<]*<button [^>]*class="son"[^>]*data-son="${BASE}sons/pedagogia\.wav"`));
    }
    expect(existsSync(join(DIST, 'sons', 'pedagogia.wav'))).toBe(true);
  });

  it("l'interface d'édition /admin est publiée", () => {
    expect(existsSync(join(DIST, 'admin/index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'admin/config.yml'))).toBe(true);
  });

  it("/admin permet de créer une page (collection « Nouvelles pages »)", () => {
    const config = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    const bloc = config.split(/\n  - name: /).find((c) => c.startsWith('nouvelles_pages'));
    expect(bloc, 'collection nouvelles_pages absente').toBeDefined();
    expect(bloc).toContain('folder: src/content/pages');
    expect(bloc).toContain('create: true');
    expect(bloc).toMatch(/filter: \{ field: ajoutee, value: true \}/);
  });

  it("/admin ne propose pas la banque de photos (images au hasard d'un autre site)", () => {
    const config = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(config).toMatch(/media_libraries:\s*\n\s+stock_assets: false/);
  });

  it("/admin et le site pointent vers le dépôt et l'adresse calandreta-del-pastel.fr", () => {
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    const adresse = `${config.site}${BASE}`;
    expect(adresse).toBe('https://calandreta-del-pastel.fr/');
    expect(admin).toMatch(/^\s+repo: calandreta-del-pastel\/calandreta-del-pastel$/m);
    expect(admin).toContain(`site_url: ${adresse}`);
    expect(admin).toContain(`display_url: ${adresse}`);
  });

  it('/admin enregistre en brouillon (2 étapes) avec « Enregistrer et publier »', () => {
    const config = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    const bloc = config.match(/^publish_mode:\n((?:  .*\n)+)/m)?.[1] ?? '';
    expect(bloc).toContain('type: editorial_workflow');
    expect(bloc).toContain('stages: [draft]');
    expect(bloc).toContain('direct_publish: true');
  });

  it('/admin permet de modifier le menu du haut (src/data/menu.json)', () => {
    const config = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(config).toContain('file: src/data/menu.json');
  });

  it('dans /admin, la page du menu se choisit dans une liste (toutes les pages)', () => {
    const config = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    const toutes = config.split(/\n  - name: /).find((c) => c.startsWith('toutes_pages'));
    expect(toutes, 'collection toutes_pages absente').toBeDefined();
    expect(toutes).toContain('folder: src/content/pages');
    expect(toutes).toContain('hide: true');
    const menu = config.split(/\n  - name: /).find((c) => c.startsWith('menu'));
    expect(menu).toMatch(/name: page, label: [^}]*widget: relation, collection: toutes_pages/);
  });

  it('le menu du haut suit src/data/menu.json, dans le même ordre, avec le lien de chaque page', () => {
    const menu = JSON.parse(readFileSync(new URL('../src/data/menu.json', import.meta.url), 'utf8'));
    const html = readFileSync(join(DIST, 'index.html'), 'utf8');
    const nav = html.match(/<nav class="menu"[\s\S]*?<\/nav>/)[0].split('<details')[0];
    const liens = [...nav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => ({ href: m[1], texte: m[2] }));
    expect(menu.entrees.length).toBeGreaterThan(0);
    expect(liens.map((l) => l.texte)).toEqual(menu.entrees.map((e) => e.texte));
    menu.entrees.forEach((e, i) => {
      if (e.page === 'accueil') expect(liens[i].href).toBe(BASE);
      else expect(liens[i].href).toMatch(new RegExp(`/${e.page}/$`));
    });
  });

  it("dans /admin, l'encart Actualités de l'accueil se remplit en choisissant des événements", () => {
    const config = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(config).toMatch(/name: a_la_une, label: [^}]*widget: relation, collection: evenements, multiple: true/);
    expect(config).not.toMatch(/name: actualite\b/);
  });

  it("l'encart Actualités de l'accueil montre les événements choisis, dans l'ordre", () => {
    const md = readFileSync(new URL('../src/content/pages/accueil/index.md', import.meta.url), 'utf8');
    const ids = [...(md.match(/^a_la_une:\n((?:  - .*\n)+)/m)?.[1] ?? '').matchAll(/  - (\S+)/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(0);
    const titres = ids.map((id) => {
      const ev = readFileSync(new URL(`../src/content/evenements/${id}/index.md`, import.meta.url), 'utf8');
      return ev.match(/^titre: "?(.+?)"?$/m)[1];
    });
    const html = readFileSync(join(DIST, 'index.html'), 'utf8');
    const encart = html.match(/<section class="actualite"[\s\S]*?<\/section>/)?.[0] ?? '';
    const positions = titres.map((t) => encart.indexOf(t));
    expect(positions.every((p) => p >= 0), titres.join(', ')).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("les portes ouvertes du 30 janvier 2027 sont dans l'encart Actualités, en français et en occitan", () => {
    for (const [page, titre] of [['index.html', "Portes ouvertes de l&#39;école"], ['oc/index.html', "Pòrtas dobèrtas de l&#39;escòla"]]) {
      const encart = readFileSync(join(DIST, page), 'utf8').match(/<section class="actualite"[\s\S]*?<\/section>/)?.[0] ?? '';
      expect(encart, page).toContain(titre);
    }
  });

  it("le téléphone d'Infos pratiques est facultatif : vide, il n'apparaît nulle part", () => {
    const infos = JSON.parse(readFileSync(new URL('../src/data/infos.json', import.meta.url), 'utf8'));
    expect(infos.telephone ?? '').toBe('');
    for (const fichier of fichiersHtml(DIST)) {
      const html = readFileSync(fichier, 'utf8');
      expect(html, fichier).not.toContain('href="tel:');
      expect(html, fichier).not.toContain('05 63 34 73 97');
      expect(html, fichier).not.toMatch(/appelez le/);
    }
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(admin).toMatch(/name: telephone, label: Téléphone, required: false/);
  });

  it("un événement peut afficher une date approximative (« Fin mars 2027 ») à la place du jour exact", () => {
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(admin).toMatch(/name: date_affichee, label: [^}]*required: false/);
  });

  it("Total Festum du 6 juin 2027 annoncé dans « À venir » (retiré par erreur puis remis)", () => {
    const html = readFileSync(join(DIST, 'evenements/index.html'), 'utf8');
    const aVenir = html.slice(html.indexOf('À venir'), html.indexOf('Déjà passés'));
    expect(aVenir).toContain('Total Festum');
    expect(aVenir).toContain('dimanche 6 juin 2027');
  });

  it('carnaval et vide-grenier de printemps 2027 aux dates réservées avec le service manifestation', () => {
    for (const [page, carnaval, videGrenier, halle] of [
      ['evenements/index.html', 'samedi 20 mars 2027', 'dimanche 11 avril 2027', "Halle d'Occitanie"],
      ['oc/evenements/index.html', 'dissabte 20 de març de 2027', "dimenge 11 d'abril de 2027", "Hala d'Occitània"],
    ]) {
      const cartes = readFileSync(join(DIST, page), 'utf8').replace(/&#39;/g, "'").match(/<li class="carte[^"]*">[\s\S]*?<\/li>/g);
      const carte = cartes.find((c) => c.includes('>Carnaval<'));
      expect(carte, page).toContain(carnaval);
      expect(carte, page).toContain(halle);
      expect(cartes.find((c) => c.includes(videGrenier)), page).toBeDefined();
    }
  });

  it('le calendrier liste à plat les événements et réunions à venir, dans l’ordre, avec un repère par type', () => {
    const debut = new Date(new Date().toDateString());
    const { reunions } = JSON.parse(readFileSync(new URL('../src/data/reunions.json', import.meta.url), 'utf8'));
    const dossier = new URL('../src/content/evenements/', import.meta.url);
    const evenements = readdirSync(dossier).map((d) => readFileSync(new URL(`${d}/index.md`, dossier), 'utf8').match(/^date: "?([\d-]+)/m)[1]);
    const attendu = [...evenements.map((date) => ({ date, type: 'evenement' })), ...reunions.map((r) => ({ date: r.date, type: 'reunion' }))]
      .filter((l) => new Date(l.date) >= debut)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((l) => `${l.type} ${l.date}`);
    expect(attendu.length).toBeGreaterThan(0);
    for (const [page, evenement, reunion] of [['calendrier/index.html', 'Événement', 'Réunion'], ['oc/calendrier/index.html', 'Eveniment', 'Amassada']]) {
      const main = readFileSync(join(DIST, page), 'utf8').match(/<main[\s\S]*<\/main>/)[0];
      const lignes = [...main.matchAll(/<li class="ligne (evenement|reunion)[^"]*">[\s\S]*?<\/li>/g)];
      expect(lignes.map((l) => `${l[1]} ${l[0].match(/datetime="([^"]+)"/)[1]}`), page).toEqual(attendu);
      for (const [ligne, type] of lignes) expect(ligne, page).toContain(`>${type === 'reunion' ? reunion : evenement}<`);
      expect(main, page).toContain('class="legende"');
      expect(main, page).not.toContain('<img');
    }
  });

  it('dans le calendrier, chaque événement mène à sa carte de la page Événements ; les réunions n’ont pas de lien', () => {
    for (const [page, evenements] of [['calendrier/index.html', 'evenements/'], ['oc/calendrier/index.html', 'oc/evenements/']]) {
      const cartes = readFileSync(join(DIST, evenements, 'index.html'), 'utf8');
      const lignes = [...readFileSync(join(DIST, page), 'utf8').matchAll(/<li class="ligne (evenement|reunion)[^"]*">[\s\S]*?<\/li>/g)];
      for (const [ligne, type] of lignes) {
        const lien = ligne.match(/<a href="([^"#]+)#([^"]+)"/);
        if (type === 'reunion') { expect(ligne, page).not.toContain('<a '); continue; }
        expect(lien?.[1], page).toBe(`${BASE}${evenements}`);
        expect(cartes.split(`id="${lien[2]}"`).length, `${page} : ancre ${lien[2]}`).toBe(2);
      }
    }
  });

  it("le calendrier propose de s'abonner à l'agenda des parents (Google, et webcal pour iPhone et autres), avant la légende", () => {
    const { agenda_google, agenda_ics } = JSON.parse(readFileSync(new URL('../src/data/infos.json', import.meta.url), 'utf8'));
    expect(agenda_google).toMatch(/^https:\/\/calendar\.google\.com\/.*cid=/);
    expect(agenda_ics).toMatch(/^webcal:\/\/calendar\.google\.com\/.*\.ics$/);
    for (const [page, texte] of [['calendrier/index.html', "S'abonner à l'agenda"], ['oc/calendrier/index.html', "S'abonar a l'agenda"]]) {
      const html = readFileSync(join(DIST, page), 'utf8').replace(/&#39;/g, "'");
      const ligne = html.match(/<p class="abonnement">[\s\S]*?<\/p>/)?.[0] ?? '';
      expect(ligne, page).toContain(texte);
      for (const lien of [agenda_google, agenda_ics]) expect(ligne, page).toContain(`<a class="bouton" href="${lien}"`);
      expect(ligne, `${page} : main ignorée par les lecteurs d'écran`).toMatch(/<span aria-hidden="true">👉<\/span>/);
      expect(html.indexOf('class="abonnement"'), page).toBeLessThan(html.indexOf('class="legende"'));
    }
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    for (const champ of ['agenda_google', 'agenda_ics']) expect(admin).toContain(`name: ${champ}`);
  });

  it('/admin permet de modifier les réunions (CA, AG) et le texte du calendrier', () => {
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(admin).toContain('file: src/data/reunions.json');
    expect(admin).toContain('file: src/content/pages/calendrier/index.{{locale}}.md');
  });

  it('la page Événements liste les événements de la saison', () => {
    const html = readFileSync(join(DIST, 'evenements/index.html'), 'utf8');
    for (const titre of ['Concert Nadau', 'Carnaval', 'Total Festum', 'Loto']) expect(html).toContain(titre);
  });

  it("la page Événements propose l'audio par un haut-parleur au bout de son premier paragraphe (pas de lecteur), dans les deux langues", () => {
    for (const page of ['evenements/index.html', 'oc/evenements/index.html']) {
      const html = readFileSync(join(DIST, page), 'utf8');
      expect(html, page).toMatch(new RegExp(`<h2[^>]*>[^<]*</h2>\\s*<p>[^<]*<button [^>]*class="son"[^>]*data-son="${BASE}sons/evenements\\.wav"`));
      expect(html, page).not.toContain('<audio');
    }
    expect(existsSync(join(DIST, 'sons', 'evenements.wav'))).toBe(true);
  });

  it("Asso et prix présente d'abord les deux associations, puis le Bureau en tête des commissions", () => {
    for (const [page, interet, vie, bureau, rh] of [
      ['asso-et-prix/index.html', 'intérêt général', 'Vie associative', 'Bureau', 'Ressources humaines'],
      ['oc/asso-et-prix/index.html', 'interès general', 'Vida associativa', 'Burèu', 'Ressorsas umanas'],
    ]) {
      const texte = readFileSync(join(DIST, page), 'utf8').replace(/&#39;/g, "'");
      const intro = texte.slice(0, texte.indexOf(`>${vie}</h2>`));
      expect(intro, page).toContain(interet);
      expect(intro, page).toContain('VauréOC');
      expect(texte, page).toMatch(new RegExp(`<h4[^>]*>${bureau}</h4>[\\s\\S]*<h4[^>]*>${rh}</h4>`));
    }
  });

  it('Asso et prix montre les logos des deux associations, reliés, avant le texte', () => {
    for (const page of ['asso-et-prix/index.html', 'oc/asso-et-prix/index.html']) {
      const html = readFileSync(join(DIST, page), 'utf8');
      const duo = html.match(/<div class="deux-assos">[\s\S]*?<\/div>/)?.[0] ?? '';
      expect(duo, page).toMatch(/<img [^>]*alt="[^"]*Calandreta del Pastèl[^"]*"[\s\S]*class="lien-assos"[\s\S]*<img [^>]*alt="[^"]*VauréOC[^"]*"/);
      expect(html.indexOf('class="deux-assos"'), page).toBeLessThan(html.indexOf('VauréOC, l'));
    }
  });

  it("les cartes d'événement replient leur texte sous « En savoir plus » pour rester alignées", () => {
    for (const [page, plus] of [['evenements/index.html', 'En savoir plus'], ['oc/evenements/index.html', 'Ne saber mai']]) {
      const cartes = readFileSync(join(DIST, page), 'utf8').match(/<li class="carte[^"]*">[\s\S]*?<\/li>/g);
      const fresquel = cartes.find((c) => c.includes('Fresquel'));
      expect(fresquel, page).toMatch(new RegExp(`<details class="plus"><summary>${plus}</summary>[\\s\\S]*Jeannette Gontié[\\s\\S]*</details>`));
      expect(cartes.every((c) => !/<p>/.test(c.replace(/<details[\s\S]*?<\/details>/g, '').replace(/<p class="[^"]*">/g, ''))), page).toBe(true);
    }
  });

  it("l'annulation de l'atelier de danse du bal Fresquel est visible sur la carte, hors « En savoir plus »", () => {
    for (const [page, atelier] of [['evenements/index.html', 'Atelier de danse annulé'], ['oc/evenements/index.html', 'Talhièr de dança anullat']]) {
      const cartes = readFileSync(join(DIST, page), 'utf8').match(/<li class="carte[^"]*">[\s\S]*?<\/li>/g);
      const bal = cartes.find((c) => c.includes('Fresquel'));
      const visible = bal.replace(/<details[\s\S]*?<\/details>/, '');
      expect(visible, page).toContain(atelier);
      expect(visible, page).not.toContain('17h30');
      expect(bal, page).not.toMatch(/sera proposé|serà prepausat/);
    }
  });

  it('un événement peut être marqué annulé, avec une nouvelle date (champs de /admin)', () => {
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(admin).toMatch(/name: annule, label: [^}]*widget: boolean/);
    expect(admin).toMatch(/name: nouvelle_date, label: [^}]*i18n: true/);
  });

  it("le bal Fresquel passe au 22 janvier : ancienne date barrée, infos lisibles, buvette, pas de tampon", () => {
    for (const [page, nouveau, ancien, avant, atelier, halle] of [
      ['evenements/index.html', 'vendredi 22 janvier 2027', 'samedi 16 janvier 2027', 'au lieu du ', 'Atelier de danse annulé', "Halle d'Occitanie"],
      ['oc/evenements/index.html', 'divendres 22 de genièr de 2027', 'dissabte 16 de genièr de 2027', '', 'Talhièr de dança anullat', "Hala d'Occitània"],
    ]) {
      const cartes = readFileSync(join(DIST, page), 'utf8').replace(/&#39;/g, "'").match(/<li class="carte[^"]*">[\s\S]*?<\/li>/g);
      const bal = cartes.find((c) => c.includes('Fresquel'));
      expect(bal, page).toMatch(/^<li class="carte date-changee">/);
      expect(bal, page).not.toContain('class="tampon"');
      expect(bal, page).toMatch(new RegExp(`<p class="date">${nouveau}`));
      expect(bal, page).toContain(`<p class="ancienne-date">${avant}<del>${ancien}</del></p>`);
      expect(bal, page).not.toContain('Nouvelle date');
      for (const info of [atelier, halle, 'Jeannette Gontié']) expect(bal, page).toContain(info);
      expect(bal, page).toMatch(/Buvette sur place|Estanquet sus plaça/);
      expect(bal, page).not.toMatch(/restauration|restauracion/);
    }
    const admin = readFileSync(join(DIST, 'admin/config.yml'), 'utf8');
    expect(admin).toMatch(/name: ancienne_date, label: [^}]*widget: datetime[^}]*required: false/);
  });

  it("seule une carte annulée porte la croix et le grisé, pas une carte dont la date a changé", () => {
    const css = readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')).join('');
    expect(css).toMatch(/\.carte\.annule \.affiche:after|\.carte\.annule \.affiche::after/);
    expect(css).not.toMatch(/(^|[},])\.carte \.affiche:{1,2}(before|after)/);
  });

  it('la participation forfaitaire est annoncée comme annuelle, en français et en occitan', () => {
    expect(readFileSync(join(DIST, 'asso-et-prix/index.html'), 'utf8')).toContain('Montant annuel de participation forfaitaire');
    expect(readFileSync(join(DIST, 'oc/asso-et-prix/index.html'), 'utf8')).toContain('Participacion forfetària annadièra');
  });

  it("horaires : classe l'après-midi 13h30 – 16h30, parents 16h30 – 17h, heures écrites sans espace", () => {
    const fr = readFileSync(join(DIST, 'contact/index.html'), 'utf8');
    const oc = readFileSync(join(DIST, 'oc/contact/index.html'), 'utf8');
    for (const ligne of ['Accueil en classe : 8h45 – 9h', 'Classe : 9h – 12h et 13h30 – 16h30', 'Accueil des parents le soir : 16h30 – 17h', 'Garderie : 8h – 8h45 et 17h – 18h']) expect(fr).toContain(ligne);
    for (const ligne of ['Acuèlh en classa : 8h45 – 9h', 'Classa : 9h – 12h e 13h30 – 16h30', 'Acuèlh dels parents al ser : 16h30 – 17h', 'Gardariá : 8h – 8h45 e 17h – 18h']) expect(oc).toContain(ligne);
  });

  it("l'adresse privée cominfocompastel@gmail.com n'apparaît nulle part sur le site", () => {
    for (const fichier of fichiersHtml(DIST)) expect(readFileSync(fichier, 'utf8'), fichier).not.toContain('cominfocompastel@');
  });

  it("pied de page et encart de l'accueil renvoient à la page Contact, sans adresse e-mail", () => {
    for (const [page, contact] of [['index.html', `${BASE}contact/`], ['oc/index.html', `${BASE}oc/contact/`]]) {
      const html = readFileSync(join(DIST, page), 'utf8');
      const pied = html.slice(html.indexOf('<footer'));
      const encart = html.match(/<section class="encart-contact">[\s\S]*?<\/section>/)[0];
      for (const bloc of [pied, encart]) {
        expect(bloc, page).not.toContain('mailto:');
        expect(bloc, page).toContain(`href="${contact}"`);
      }
      expect(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1], page).not.toContain('"email"');
    }
  });

  it('contacts : « Inscription école » et « Événements » (vaureoc81@gmail.com)', () => {
    const fr = readFileSync(join(DIST, 'contact/index.html'), 'utf8');
    const oc = readFileSync(join(DIST, 'oc/contact/index.html'), 'utf8').replace(/&#39;/g, "'");
    expect(fr).toMatch(/Inscription école : <a href="mailto:cap\.lavaur@calandreta\.org">/);
    expect(fr).toMatch(/Événements : <a href="mailto:vaureoc81@gmail\.com">/);
    expect(oc).toMatch(/Inscripcion a l'escòla : <a href="mailto:cap\.lavaur@calandreta\.org">/);
    expect(oc).toMatch(/Eveniments : <a href="mailto:vaureoc81@gmail\.com">/);
    expect(fr).not.toContain('Direction pédagogique');
  });
});
