/**
 * figures.js — Schémas SVG de fractions (cercles partagés, rectangles quadrillés).
 * Les couleurs viennent du CSS (classes fr-on / fr-off) : lisibles en mode clair et sombre.
 */
import { randInt, shuffle } from './util.js';

const R = 62;
/** Cercle partagé en d parts égales; parts colorées = ensemble d'index. */
function cercle(d, colorees, cx, cy) {
  if (d === 1) return `<circle cx="${cx}" cy="${cy}" r="${R}" class="${colorees.has(0) ? 'fr-on' : 'fr-off'}"/>`;
  let s = '';
  for (let i = 0; i < d; i++) {
    const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
    const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0), x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
    const grand = a1 - a0 > Math.PI ? 1 : 0;
    s += `<path d="M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${R},${R} 0 ${grand} 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z" class="${colorees.has(i) ? 'fr-on' : 'fr-off'}"/>`;
  }
  return s;
}
/** Rectangle quadrillé (lignes × colonnes). */
function rectangle(l, c, colorees, x, y, w = 150, h = 96) {
  let s = '';
  const cw = w / c, ch = h / l;
  for (let i = 0; i < l; i++) for (let j = 0; j < c; j++) {
    const k = i * c + j;
    s += `<rect x="${(x + j * cw).toFixed(2)}" y="${(y + i * ch).toFixed(2)}" width="${cw.toFixed(2)}" height="${ch.toFixed(2)}" class="${colorees.has(k) ? 'fr-on' : 'fr-off'}"/>`;
  }
  return s;
}
const DISPOSITIONS = { 2: [1, 2], 3: [1, 3], 4: [2, 2], 5: [1, 5], 6: [2, 3], 8: [2, 4], 9: [3, 3], 10: [2, 5], 12: [3, 4], 15: [3, 5], 16: [4, 4], 18: [3, 6], 20: [4, 5], 24: [4, 6] };

/**
 * Figure de fraction : nbUnites figures identiques (chacune = 1 entier), partagées en d parts,
 * avec k parts colorées au total. forme : 'cercle' | 'rectangle'. melanger : parts colorées dispersées.
 */
export function figureFraction({ d, k, nbUnites = 1, forme = 'cercle', melanger = false }) {
  const W = forme === 'cercle' ? 2 * R + 16 : 166, H = forme === 'cercle' ? 2 * R + 16 : 112;
  let s = '';
  for (let u = 0; u < nbUnites; u++) {
    const ici = Math.max(0, Math.min(d, k - u * d));
    let idx = Array.from({ length: d }, (_, i) => i);
    if (melanger) idx = shuffle(idx);
    const set = new Set(idx.slice(0, ici));
    const ox = u * (W + 10);
    s += forme === 'cercle' ? cercle(d, set, ox + W / 2, H / 2) : rectangle(...(DISPOSITIONS[d] || [1, d]), set, ox + 8, 8);
  }
  const largeur = nbUnites * W + (nbUnites - 1) * 10;
  return `<svg class="fig-fraction" viewBox="0 0 ${largeur} ${H}" width="${Math.min(largeur, 520)}" role="img" aria-label="Figure partagée en ${d} parts égales, ${k} parts colorées">${s}</svg>`;
}
export const formesPossibles = (d) => (DISPOSITIONS[d] ? ['cercle', 'rectangle'] : ['cercle']);
export { randInt };
