// Ajoute le préfixe du site (base) aux liens internes écrits « /page/ ».
// Les liens externes, mailto:, tel: et ancres restent tels quels.
export function lienSite(href, base = import.meta.env?.BASE_URL ?? '/') {
  if (!href || !href.startsWith('/') || href.startsWith('//')) return href;
  const prefixe = base.endsWith('/') ? base : base + '/';
  return href.startsWith(prefixe) ? href : prefixe + href.slice(1);
}

// Plugin rehype : applique lienSite aux liens du Markdown (pages modifiées dans /admin).
export function rehypeLiensSite({ base }) {
  return () => (arbre) => {
    const visiter = (noeud) => {
      if (noeud.tagName === 'a' && noeud.properties?.href) noeud.properties.href = lienSite(String(noeud.properties.href), base);
      noeud.children?.forEach(visiter);
    };
    visiter(arbre);
  };
}
