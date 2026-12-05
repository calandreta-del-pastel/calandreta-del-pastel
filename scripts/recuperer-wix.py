"""Extrait le contenu des pages Wix (déjà téléchargées) en Markdown brut.

Usage : python -I scripts/recuperer-wix.py <dossier_html> <dossier_sortie>

Pour chaque fichier .html du dossier, écrit <nom>.md (textes, titres, listes,
liens, images dans l'ordre du document) et télécharge les images d'origine
(sans redimensionnement Wix) dans <dossier_sortie>/images/.
Le Markdown produit sert de base : il est ensuite relu et nettoyé à la main.
"""
import html
import os
import re
import sys
import urllib.request
from html.parser import HTMLParser

IGNORE = {"script", "style", "svg", "head", "noscript", "template"}
BLOCS = {"p", "div", "li", "h1", "h2", "h3", "h4", "h5", "h6", "br", "section"}
MEDIA = re.compile(r"https://static\.wixstatic\.com/media/([A-Za-z0-9_~.-]+\.(?:png|jpe?g|gif|webp))")


class Extracteur(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.ignore = 0
        self.lien = None
        self.prefixe = ""
        self.images = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in IGNORE:
            self.ignore += 1
            return
        if self.ignore:
            return
        if tag in BLOCS:
            self.out.append("\n")
            if tag.startswith("h") and len(tag) == 2:
                self.out.append("#" * int(tag[1]) + " ")
            elif tag == "li":
                self.out.append("- ")
        elif tag == "a" and a.get("href"):
            self.lien = a["href"]
            self.out.append("[")
        elif tag == "img":
            m = MEDIA.search(a.get("src", "") or "")
            if m:
                nom = m.group(1)
                self.images.append(nom)
                self.out.append(f"\n![{a.get('alt', '')}](images/{nom})\n")
        elif tag == "iframe" and a.get("src"):
            self.out.append(f"\n[iframe]({a['src']})\n")

    def handle_endtag(self, tag):
        if tag in IGNORE:
            self.ignore = max(0, self.ignore - 1)
            return
        if self.ignore:
            return
        if tag == "a" and self.lien:
            self.out.append(f"]({self.lien})")
            self.lien = None
        elif tag in BLOCS:
            self.out.append("\n")

    def handle_data(self, data):
        if not self.ignore and data.strip():
            self.out.append(re.sub(r"\s+", " ", data))


def nettoyer(texte):
    texte = re.sub(r"(?<!!)\[\s*\]\([^)]*\)", "", texte)  # liens vides (pas les images sans alt)
    texte = re.sub(r"[ \t]+\n", "\n", texte)
    texte = re.sub(r"\n(#+|-) \n", "\n", texte)
    return re.sub(r"\n{3,}", "\n\n", texte).strip() + "\n"


def main(source, sortie):
    os.makedirs(os.path.join(sortie, "images"), exist_ok=True)
    toutes = set()
    for fichier in sorted(os.listdir(source)):
        if not fichier.endswith(".html"):
            continue
        with open(os.path.join(source, fichier), encoding="utf-8") as f:
            brut = f.read()
        corps = brut[brut.find("<body"):]
        e = Extracteur()
        e.feed(corps)
        titre = re.search(r"<title>([^<]*)", brut)
        entete = f"<!-- titre Wix : {html.unescape(titre.group(1)) if titre else ''} -->\n"
        with open(os.path.join(sortie, fichier[:-5] + ".md"), "w", encoding="utf-8") as f:
            f.write(entete + nettoyer("".join(e.out)))
        toutes.update(e.images)
    for nom in sorted(toutes):
        cible = os.path.join(sortie, "images", nom)
        if not os.path.exists(cible):
            urllib.request.urlretrieve(f"https://static.wixstatic.com/media/{nom}", cible)
    print(f"{len(toutes)} images")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
