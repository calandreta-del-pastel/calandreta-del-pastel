// Vérifie le drapeau occitan du sélecteur de langue sur le site construit (dist/).
// Modèle : croix occitane EN CONTOUR (rubans évidés) jaune #fddd00 sur fond rouge #d4001c,
// vectorisée depuis l'image de référence : path en fill-rule="evenodd" (contour + vides)
// + 12 pommettes (cercles), le tout en symétrie d'ordre 4.
// À lancer après `astro build` (npm test le fait).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

// <svg> du drapeau occitan (lien hreflang="oc") dans une page construite.
function svgOccitan(html) {
  return html.match(/<a [^>]*hreflang="oc"[^>]*>\s*(<svg.*?<\/svg>)/s)?.[1];
}

// Sous-chemins d'un path n'utilisant que M/L/Z : listes de points [x, y].
function sousChemins(d) {
  return d.split('M').slice(1).map((morceau) =>
    morceau.replace(/Z$/, '').split('L').map((p) => p.trim().split(/\s+/).map(Number)),
  );
}

// Points interpolés le long des segments (pour comparer des courbes, pas des sommets).
function densifie(pts, pas = 0.1) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / pas));
    for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  return out;
}

const rot90 = ([x, y]) => [-y, x];

describe('drapeau occitan', () => {
  const html = readFileSync(DIST + 'index.html', 'utf8');
  const svg = svgOccitan(html);

  it('est présent avec le drapeau français, en français et en occitan', () => {
    for (const page of ['index.html', 'oc/index.html']) {
      const h = readFileSync(DIST + page, 'utf8');
      expect(svgOccitan(h), page).toBeTruthy();
      expect(h.match(/<a [^>]*hreflang="fr"[^>]*>\s*<svg/), page).toBeTruthy();
    }
  });

  it('est une croix jaune #fddd00 sur fond rouge #d4001c (couleurs de la référence)', () => {
    expect(svg).toMatch(/<rect width="30" height="20" fill="#d4001c"/);
    expect(svg).toMatch(/<g fill="#fddd00"/);
  });

  it('est une croix en contour évidé : path en fill-rule evenodd avec plusieurs sous-chemins', () => {
    const m = svg.match(/<path fill-rule="evenodd" d="([^"]+)"/);
    expect(m, 'path avec fill-rule="evenodd"').toBeTruthy();
    expect(sousChemins(m[1]).length).toBeGreaterThanOrEqual(2); // contour extérieur + vides
  });

  it('a 12 pommettes de même rayon, réparties en symétrie d’ordre 4', () => {
    const cercles = [...svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"/g)]
      .map(([, x, y, r]) => ({ x: +x, y: +y, r: +r }));
    expect(cercles).toHaveLength(12);
    const rayons = new Set(cercles.map((c) => c.r));
    expect(rayons.size).toBe(1);
    for (const c of cercles) {
      const [rx, ry] = rot90([c.x, c.y]);
      const proche = cercles.some((o) => Math.hypot(o.x - rx, o.y - ry) < 0.02);
      expect(proche, `pommette (${c.x}, ${c.y}) sans symétrique à 90°`).toBe(true);
    }
  });

  it('a un tracé en symétrie d’ordre 4 (courbes comparées, tolérance 0,15 unité)', () => {
    const m = svg.match(/<path fill-rule="evenodd" d="([^"]+)"/);
    expect(m).toBeTruthy();
    const points = sousChemins(m[1]).flatMap((sp) => densifie(sp));
    let ecartMax = 0;
    for (let i = 0; i < points.length; i += 4) {
      const [qx, qy] = rot90(points[i]);
      let plusProche = Infinity;
      for (const [x, y] of points) {
        const d = Math.hypot(x - qx, y - qy);
        if (d < plusProche) plusProche = d;
      }
      ecartMax = Math.max(ecartMax, plusProche);
    }
    expect(ecartMax).toBeLessThan(0.15);
  });
});
