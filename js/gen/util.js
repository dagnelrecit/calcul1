/**
 * util.js — Outils de hasard et de mise en forme partagés par les générateurs.
 */
import { Frac, gcd, lcm, texValeur, txtValeur, texReponse, enFractionnaire } from '../math/frac.js';
import { analyser, valeur, versLatex, versTexte, demarche, detailOperation, texAtome } from '../math/arith.js';

export const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const chance = (p) => Math.random() < p;
export function randNZ(a, b, exclude = []) {
  let x, g = 0;
  do { x = randInt(a, b); } while ((x === 0 || exclude.includes(x)) && g++ < 200);
  return x;
}
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function sample(arr, k) { return shuffle(arr).slice(0, k); }
export const sgn = () => (Math.random() < 0.5 ? -1 : 1);

/** Encapsule du LaTeX pour l'affichage en ligne dans une consigne. */
export const T = (latex) => `\\(${latex}\\)`;

/** Nombre entier écrit dans une chaîne source : les négatifs sont toujours entre parenthèses (sauf en tête, au choix). */
export const nb = (x, tete = false) => (x < 0 && !tete ? `(${x})` : String(x));

/** Construit un objet question complet avec des valeurs par défaut. */
export function makeQ(base) {
  return { answerType: 'nombre', forme: 'libre', steps: [], ...base };
}

/** Question de calcul « à la chaîne » : expression → réponse et démarche automatiques. */
export function qCalcul(src, { prompt = 'Calcule.', titre, forme = 'libre', ...extra } = {}) {
  const ast = analyser(src);
  const { steps, valeur: v } = demarche(ast, { titre: titre || 'Expression de départ' });
  return makeQ({ prompt, tex: versLatex(ast), answer: v, answerTex: texReponse(v), steps, source: versTexte(ast), forme, ...extra });
}

/** Fraction aléatoire n/d avec dénominateur choisi dans une liste. */
export function fracAlea(dens, { propre = true, irreductible = true, max = 0 } = {}) {
  for (let i = 0; i < 100; i++) {
    const d = choice(dens);
    const n = propre ? randInt(1, d - 1) : randInt(1, max || 3 * d);
    if (irreductible && gcd(n, d) !== 1) continue;
    if (!propre && n % d === 0) continue;
    return new Frac(n, d);
  }
  return new Frac(1, 2);
}
/** Écriture source d'une fraction (ou d'un nombre fractionnaire) positive. */
export function srcFrac(f, forme = 'frac') {
  f = Frac.of(f);
  if (forme === 'mixte') { const m = enFractionnaire(f); if (m.w > 0 && m.n) return `${m.w} ${m.n}/${m.d}`; }
  return f.isInt() ? String(f.n) : `${f.n}/${f.d}`;
}
/** LaTeX d'une fraction « telle qu'écrite » (non réduite). */
export const texFr = (n, d) => `\\frac{${n}}{${d}}`;
export const texMixte = (w, n, d) => `${w}\\frac{${n}}{${d}}`;
export const DENS = [2, 3, 4, 5, 6, 8, 9, 10, 12];
export const DENS_SIMPLES = [2, 3, 4, 5, 6, 8, 10];

export { Frac, gcd, lcm, texValeur, txtValeur, texReponse, enFractionnaire, analyser, valeur, versLatex, versTexte, demarche, detailOperation, texAtome };
