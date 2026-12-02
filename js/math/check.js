/**
 * check.js — Correction des réponses, avec tolérance intelligente.
 * Statuts renvoyés :
 *   'correct'    : bonne réponse (notes : rappels facultatifs, ex. « on peut aussi écrire 2 1/4 »)
 *   'incorrect'  : mauvaise réponse (compte comme un essai)
 *   'nonreduit'  : bonne valeur, mais fraction pas simplifiée ou pas sous la forme demandée
 *                  (ne compte PAS comme un essai : l'élève termine son travail)
 *   'invalid'    : écriture illisible (ne compte pas comme un essai : l'élève corrige sa frappe)
 */
import { Frac, gcd, txtValeur } from './frac.js';
import { analyser, ErreurSaisie } from './arith.js';

/**
 * Lit une réponse numérique : « -12 », « 3/4 », « 2 3/4 », « -2 3/4 », « 2,5 ».
 * Renvoie { v: Frac, forme: 'int'|'frac'|'mixte'|'dec', n, d, w } ou lance ErreurSaisie.
 */
export function lireNombre(input) {
  const s = String(input ?? '').trim();
  if (!s) throw new ErreurSaisie('Écris ta réponse.');
  const ast = analyser(s);
  let neg = false, n = ast;
  while (n.t === 'neg' || n.t === 'par') { if (n.t === 'neg') neg = !neg; n = n.a; }
  if (n.t !== 'num') throw new ErreurSaisie('Écris un seul nombre (le résultat), sans opération à effectuer.');
  if (n.forme === 'mixte' && n.n >= n.d) throw new ErreurSaisie(`Dans un nombre fractionnaire, la fraction doit être plus petite que 1 (ex. 2 3/4).`);
  return { ...n, v: neg ? n.v.neg() : n.v, neg };
}

/**
 * @param input    texte de l'élève
 * @param attendu  Frac (ou nombre)
 * @param forme    'libre' (défaut) | 'fractionnaire' | 'impropre' | 'tel' (aucune exigence de simplification)
 */
export function checkNombre(input, attendu, { forme = 'libre' } = {}) {
  let r;
  try { r = lireNombre(input); } catch (e) { return { status: 'invalid', message: e.message }; }
  const exp = Frac.of(attendu);
  if (r.forme === 'dec' && !exp.isInt()) {
    if (!r.v.eq(exp)) return { status: 'invalid', message: 'Donne ta réponse sous forme de fraction (ex. 3/4) ou de nombre fractionnaire (ex. 2 3/4), pas en nombre décimal.' };
    return { status: 'nonreduit', hint: 'Ta valeur est juste, mais écris-la sous forme de fraction.', code: 'forme' };
  }
  if (!r.v.eq(exp)) {
    if (!exp.isZero() && r.v.eq(exp.neg())) return { status: 'incorrect', signe: true };
    return { status: 'incorrect' };
  }
  if (forme === 'tel') return { status: 'correct', notes: [] };
  const notes = [];
  // Fraction non simplifiée (y compris la partie fractionnaire d'un nombre fractionnaire)
  if ((r.forme === 'frac' || r.forme === 'mixte') && gcd(r.n, r.d) > 1) {
    return { status: 'nonreduit', hint: `Ta valeur est juste, mais simplifie ta fraction (divise le numérateur et le dénominateur par leur PGCD, ${gcd(r.n, r.d)}).`, code: 'nonSimplifiee' };
  }
  if (r.forme === 'frac' && r.d === 1) return { status: 'nonreduit', hint: `Ta valeur est juste : écris-la simplement ${exp.n}.`, code: 'nonSimplifiee' };
  if (r.forme === 'frac' && exp.isInt()) return { status: 'nonreduit', hint: `Ta fraction est égale à un nombre entier : écris ${exp.n}.`, code: 'nonSimplifiee' };
  const impropre = r.forme === 'frac' && Math.abs(r.n) > r.d;
  if (forme === 'fractionnaire' && impropre) return { status: 'nonreduit', hint: `Ta fraction est juste, mais on demande un nombre fractionnaire (ex. ${txtValeur(exp, 'mixte')}).`, code: 'forme' };
  if (forme === 'impropre' && r.forme === 'mixte') return { status: 'nonreduit', hint: 'Ta valeur est juste, mais on demande une fraction impropre (numérateur plus grand que le dénominateur).', code: 'forme' };
  if (forme === 'libre' && impropre) notes.push(`On peut aussi l'écrire sous forme de nombre fractionnaire : ${txtValeur(exp, 'mixte')}.`);
  return { status: 'correct', notes };
}

/** Choix unique (index) ou sélection multiple (tableau d'index). */
export function checkChoice(selected, expected) {
  if (Array.isArray(expected)) {
    if (!selected || !selected.length) return { status: 'invalid', message: 'Sélectionne au moins un élément.' };
    const a = [...selected].sort().join(','), b = [...expected].sort().join(',');
    return a === b ? { status: 'correct' } : { status: 'incorrect' };
  }
  if (selected === null || selected === undefined || selected === '') return { status: 'invalid', message: 'Choisis une réponse.' };
  return Number(selected) === expected ? { status: 'correct' } : { status: 'incorrect' };
}

/** Mise en ordre : tableau d'index des éléments, dans l'ordre choisi par l'élève. */
export function checkOrdre(seq, expected) {
  if (!Array.isArray(seq) || seq.length !== expected.length) return { status: 'invalid', message: 'Place tous les nombres avant de vérifier.' };
  return seq.join(',') === expected.join(',') ? { status: 'correct' } : { status: 'incorrect' };
}

/** Retire l'unité écrite par l'élève à la fin de sa réponse (« 12 L », « 45 $ », « 3 élèves »). */
export function sansUnite(input, unite) {
  let s = String(input ?? '').trim().replace(/\s*\$\s*$/, '');
  if (unite) {
    const u = String(unite).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`\\s*${u}\\s*$`, 'i'), '');
  }
  // Toute autre unité écrite à la fin (« 3/4 m », « 12 cm », « 45 élèves ») : l'application n'a pas de variables
  const sans = s.replace(/\s*[A-Za-zÀ-ÿ°%][A-Za-zÀ-ÿ°%.²³ ]*$/, '');
  if (sans && sans !== s && /[0-9]\s*$/.test(sans)) s = sans;
  return s;
}

/** Point d'entrée unique utilisé par l'interface. */
export function checkAnswer(q, input) {
  switch (q.answerType) {
    case 'nombre': return checkNombre(sansUnite(input, q.unite), q.answer, { forme: q.forme || 'libre' });
    case 'choice': case 'multi': return checkChoice(input, q.answer);
    case 'ordre': return checkOrdre(input, q.answer);
    default: return { status: 'invalid', message: 'Type de question inconnu' };
  }
}
export { ErreurSaisie };
