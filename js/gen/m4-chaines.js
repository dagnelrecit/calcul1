/**
 * Module 4 — Chaînes d'opérations et priorité des opérations (PDA, 1re secondaire)
 * Thèmes : naturels (avec exposants), entiers, fractions, parentheses
 * Modèles : « Document d'exercices — Les priorités d'opération », chaînes du document « Opérations sur les nombres entiers »,
 *           chaînes de fractions (« Exercices sur les fractions », section E).
 * Chaque chaîne est générée au hasard puis vérifiée : divisions exactes, nombres raisonnables, réponse calculée
 * et démarche faite par le moteur (une opération par étape, selon la priorité des opérations).
 */
import { randInt, randNZ, choice, chance, shuffle, makeQ, qCalcul, Frac, gcd, texValeur, texReponse, srcFrac, analyser, valeur, versLatex, versTexte, demarche } from './util.js';
import { valeurFautive, nbOperations } from '../math/arith.js';
import { CHAINES, PART_BANQUE } from '../../data/banque.js';

/* ---------- Banque de l'enseignant (data/banque.js) ---------- */
const sacs = {};
export function viderSacsChaines() { Object.keys(sacs).forEach((k) => delete sacs[k]); }
function depuisBanque(theme, d) {
  const liste = (CHAINES[theme] || []).filter((x) => typeof x === 'string').map((x) => {
    const m = /^\s*([123])\s*:\s*(.+)$/.exec(x);
    return m ? { d: Number(m[1]), src: m[2] } : { d: 2, src: x };
  }).filter((x) => x.d === d);
  if (!liste.length) return null;
  const cle = theme + d;
  for (let essai = 0; essai < liste.length + 2; essai++) {
    if (!sacs[cle] || !sacs[cle].length) sacs[cle] = shuffle([...liste]);
    const { src } = sacs[cle].pop();
    try { const v = valeur(analyser(src)); if (v) return src; } catch (e) { console.warn(`Banque de chaînes (${theme}) : « ${src} » ignorée — ${e.message}`); }
  }
  return null;
}
const tirerBanque = () => Math.random() < (typeof PART_BANQUE === 'number' ? PART_BANQUE : 0.3);

/* ---------- Générateur de chaînes ---------- */
/**
 * @param o.nbOps      [min, max] opérations (+ − × ÷)
 * @param o.ops        opérations permises
 * @param o.nombre     () => texte source d'un nombre
 * @param o.par        probabilité d'un groupe de parenthèses (o.par2 : deuxième groupe, imbriqué ou non)
 * @param o.exposant   probabilité d'une puissance ; o.base () => texte de la base
 * @param o.positif    tous les résultats intermédiaires doivent être positifs ou nuls
 * @param o.max        plus grande valeur permise (numérateur, dénominateur ou entier) en cours de calcul
 * @param o.entier     la réponse et les quotients doivent être entiers
 */
function chaine(o) {
  for (let essai = 0; essai < 400; essai++) {
    const k = randInt(o.nbOps[0], o.nbOps[1]);
    const toks = Array.from({ length: k + 1 }, () => o.nombre());
    const ops = Array.from({ length: k }, () => choice(o.ops));
    if (o.exposant && chance(o.exposant)) toks[randInt(0, k)] = o.base();
    // Parenthèses : groupe(s) de termes consécutifs (jamais toute la chaîne)
    const ouvre = Array(k + 1).fill(0), ferme = Array(k + 1).fill(0);
    const pris = new Set();
    const groupe = () => { const i = randInt(0, k - 1), j = randInt(i + 1, Math.min(k, i + 3)); if ((i === 0 && j === k) || pris.has(`${i}-${j}`)) return false; pris.add(`${i}-${j}`); ouvre[i]++; ferme[j]++; return true; };
    if (k >= 2 && chance(o.par || 0)) groupe();
    if (k >= 3 && chance(o.par2 || 0)) groupe();
    let src = '';
    toks.forEach((t, i) => { src += (i ? ` ${ops[i - 1]} ` : '') + '('.repeat(ouvre[i]) + t + ')'.repeat(ferme[i]); });
    let ast;
    try { ast = analyser(src); } catch (e) { continue; }
    if (!reparerDivisions(ast, o)) continue;
    let ok = true;
    try { verifier(ast, o); } catch (e) { ok = false; }
    if (!ok) continue;
    const v = valeur(ast);
    if (o.entier && !v.isInt()) continue;
    if (o.positif && v.isNeg()) continue;
    if (v.isZero()) continue;
    if (nbOperations(ast) < o.nbOps[0]) continue;
    // Une parenthèse doit changer quelque chose (sinon elle n'apprend rien)
    if (/\(/.test(src) && o.parUtile && !valeurFautive(ast, 'sansParentheses')) continue;
    return versTexte(ast);
  }
  throw new Error('chaîne impossible');
}
/** Rend les divisions exactes en changeant le diviseur (un nombre écrit) par un diviseur du dividende. */
function reparerDivisions(n, o) {
  if (n.a && !reparerDivisions(n.a, o)) return false;
  if (n.b && !reparerDivisions(n.b, o)) return false;
  if (n.t === 'bin' && n.op === '÷' && o.entier) {
    let A, B;
    try { A = valeur(n.a); B = valeur(n.b); } catch (e) { return false; }
    if (!A.isInt()) return false;
    if (!B.isZero() && A.div(B).isInt() && Math.abs(B.n) > 1) return true;
    let cible = n.b, signe = 1;
    if (cible.t === 'neg') { signe = -1; cible = cible.a; }
    if (cible.t !== 'num' || cible.forme !== 'int') return false;
    const a = Math.abs(A.n);
    const divs = []; for (let x = 2; x <= Math.min(12, a); x++) if (a % x === 0) divs.push(x);
    if (a >= 20 && a % 10 === 0 && chance(0.3)) divs.push(10);
    if (!divs.length) return false;
    cible.v = new Frac(choice(divs));
    void signe;
  }
  return true;
}
function verifier(n, o) {
  const v = valeur(n);
  if (o.positif && v.isNeg()) throw new Error('négatif');
  if (Math.abs(v.n) > o.max || v.d > (o.maxDen || o.max)) throw new Error('trop grand');
  if (n.a) verifier(n.a, o);
  if (n.b) verifier(n.b, o);
}

/* ---------- Thèmes ---------- */
const PROMPT = 'Calcule la valeur de la chaîne d\'opérations en respectant la priorité des opérations.';

function versQuestion(src, { choix = false, forme = 'libre' } = {}) {
  const q = qCalcul(src, { prompt: PROMPT, titre: 'Chaîne d\'opérations', forme });
  q.ast = analyser(src);
  if (choix) {
    // Choix de réponses : la bonne valeur et les résultats des erreurs typiques
    const bonnes = q.answer;
    const pieges = ['gaucheDroite', 'sansParentheses', 'exposantFois'].map((b) => valeurFautive(q.ast, b)).filter(Boolean);
    const vals = [bonnes, ...pieges];
    for (let g = 0; vals.length < 4 && g < 30; g++) { const x = bonnes.add(randNZ(-12, 12)); if (!x.isNeg() || bonnes.isNeg()) vals.push(x); }
    const uniques = []; vals.forEach((v) => { if (!uniques.some((u) => u.eq(v))) uniques.push(v); });
    const melange = shuffle(uniques.slice(0, 4));
    q.answerType = 'choice';
    q.prompt = 'Quelle est la valeur de cette chaîne d\'opérations?';
    q.choices = melange.map((v) => ({ tex: texValeur(v) }));
    q.answer = melange.findIndex((v) => v.eq(bonnes));
    q.valeurChoix = melange;
  }
  return q;
}

function genNaturels(d) {
  if (tirerBanque()) { const b = depuisBanque('naturels', d); if (b) return versQuestion(b); }
  const petits = () => String(randInt(1, 12));
  const o = {
    1: { nbOps: [2, 3], ops: ['+', '-', '×', '÷'], nombre: petits, par: 0.35, positif: true, entier: true, max: 200, parUtile: true },
    2: { nbOps: [3, 4], ops: ['+', '-', '×', '÷'], nombre: () => String(randInt(1, 20)), par: 0.7, exposant: 0.6, base: () => `${randInt(2, 10)}^2`, positif: true, entier: true, max: 600, parUtile: true },
    3: { nbOps: [4, 5], ops: ['+', '-', '×', '÷'], nombre: () => String(randInt(1, 30)), par: 0.85, par2: 0.6, exposant: 0.8, base: () => (chance(0.7) ? `${randInt(2, 12)}^2` : `${randInt(2, 5)}^3`), positif: true, entier: true, max: 2000, parUtile: true },
  }[d];
  return versQuestion(chaine(o), { choix: d === 1 && chance(0.35) });
}

function genEntiers(d) {
  if (tirerBanque()) { const b = depuisBanque('entiers', d); if (b) return versQuestion(b); }
  const o = {
    1: { nbOps: [2, 2], ops: ['+', '-', '×'], nombre: () => String(randNZ(-12, 12)), par: 0.3, entier: true, max: 300 },
    2: { nbOps: [3, 3], ops: ['+', '-', '×', '÷'], nombre: () => String(randNZ(-20, 20)), par: 0.6, entier: true, max: 1000, parUtile: true },
    3: { nbOps: [3, 5], ops: ['+', '-', '×', '÷'], nombre: () => String(chance(0.3) ? randNZ(-9, 9) * 10 : randNZ(-30, 30)), par: 0.7, par2: 0.4, exposant: 0.5, base: () => `(${-randInt(2, 5)})^2`, entier: true, max: 1200, parUtile: true },
  }[d];
  for (let g = 0; g < 50; g++) {
    const src = chaine(o);
    if (/-/.test(src.replace(/ − /g, ''))) return versQuestion(src, { choix: d === 1 && chance(0.3) }); // au moins un négatif
  }
  return versQuestion(chaine(o));
}

function genFractions(d) {
  if (tirerBanque()) { const b = depuisBanque('fractions', d); if (b) return versQuestion(b); }
  const fr = (dens, max = 1) => () => { for (;;) { const den = choice(dens), n = randInt(1, Math.max(1, Math.round(den * max)) - (max === 1 ? 1 : 0)); if (n > 0 && gcd(n, den) === 1 && n % den) return `${n}/${den}`; } };
  const mixte = () => { const den = choice([2, 3, 4, 5, 6, 8]), n = randInt(1, den - 1); return gcd(n, den) === 1 ? `${randInt(1, 5)} ${n}/${den}` : `${randInt(1, 5)} 1/${den}`; };
  const o = {
    1: { nbOps: [2, 3], ops: ['+', '-'], nombre: (() => { const den = choice([4, 5, 6, 8, 9, 10, 12, 16]); return () => { for (;;) { const n = randInt(1, den + 2); if (gcd(n, den) === 1) return `${n}/${den}`; } }; })(), positif: true, max: 300, maxDen: 48 },
    2: { nbOps: [2, 3], ops: ['+', '-', '×', '÷'], nombre: fr([2, 3, 4, 5, 6, 8, 10, 12]), par: 0.4, positif: true, max: 400, maxDen: 144, parUtile: true },
    3: { nbOps: [3, 4], ops: ['+', '-', '×', '÷'], nombre: () => (chance(0.25) ? mixte() : fr([2, 3, 4, 5, 6, 8, 9, 10, 12])()), par: 0.7, exposant: 0.35, base: () => `(${fr([2, 3, 4, 5])()})^2`, positif: true, max: 600, maxDen: 216, parUtile: true },
  }[d];
  return versQuestion(chaine(o));
}

/** Placer les parenthèses pour que l'égalité soit vraie. */
function genParentheses(d) {
  const nbNombres = d + 2;
  for (let essai = 0; essai < 300; essai++) {
    const nombres = Array.from({ length: nbNombres }, () => randInt(2, d === 1 ? 9 : 12));
    const ops = Array.from({ length: nbNombres - 1 }, () => choice(['+', '-', '×', '×', '÷']));
    const ecrire = (i, j) => nombres.map((x, k) => `${k === i ? '(' : ''}${x}${k === j ? ')' : ''}`).reduce((s, t, k) => s + (k ? ` ${ops[k - 1]} ` : '') + t, '');
    const sans = ecrire(-1, -1);
    let vSans;
    try { vSans = valeur(analyser(sans)); } catch (e) { continue; }
    if (!vSans.isInt() || vSans.isNeg()) continue; // sans parenthèses, le calcul doit aussi « tomber juste »
    const cands = [];
    for (let i = 0; i < nbNombres - 1; i++) for (let j = i + 1; j < nbNombres; j++) {
      if (i === 0 && j === nbNombres - 1) continue;
      const s = ecrire(i, j);
      try {
        const ast = analyser(s), v = valeur(ast);
        let ok = v.isInt() && !v.isNeg();
        (function inter(n) { if (!ok) return; const x = valeur(n); if (!x.isInt() || x.isNeg()) ok = false; if (n.a) inter(n.a); if (n.b) inter(n.b); })(ast);
        if (ok) cands.push({ s, v, ast });
      } catch (e) { /* division par zéro */ }
    }
    const uniques = cands.filter((c) => !c.v.eq(vSans) && cands.filter((x) => x.v.eq(c.v)).length === 1);
    if (!uniques.length) continue;
    const bonne = choice(uniques);
    if (Math.abs(bonne.v.n) > 300) continue;
    // Les parenthèses « inutiles » (même valeur que sans parenthèses) ne sont pas proposées
    let options = shuffle([bonne, ...shuffle(cands.filter((c) => c !== bonne && !c.v.eq(vSans) && !c.v.eq(bonne.v))).slice(0, 2), { s: sans, v: vSans, ast: analyser(sans), sans: true }]);
    options = options.filter((c, i) => options.findIndex((x) => x.s === c.s) === i);
    if (d > 1 && options.length < 3) continue;
    const dm = demarche(bonne.ast, { titre: 'Parenthèses placées' });
    return makeQ({
      prompt: 'Où faut-il placer les parenthèses pour que l\'égalité soit vraie?',
      tex: `${versLatex(analyser(sans))} = ${bonne.v.n}`, answerType: 'choice',
      choices: options.map((c) => ({ tex: c.sans ? `${versLatex(c.ast)} \\;\\text{(aucune)}` : versLatex(c.ast) })),
      answer: options.indexOf(bonne), answerTex: `${versLatex(bonne.ast)} = ${bonne.v.n}`,
      steps: [{ label: 'Égalité à rendre vraie', tex: `${versLatex(analyser(sans))} = ${bonne.v.n}` },
        { label: 'Sans parenthèses, on obtiendrait :', tex: `${versLatex(analyser(sans))} = ${texValeur(vSans)}` },
        ...dm.steps.slice(1, -1), { label: 'Réponse', tex: `${versLatex(bonne.ast)} = ${bonne.v.n}`, final: true }],
    });
  }
  throw new Error('parentheses');
}

export const THEMES = {
  naturels: { label: 'Priorité des opérations (nombres naturels et exposants)', gen: genNaturels },
  entiers: { label: 'Chaînes d\'opérations sur les nombres entiers', gen: genEntiers },
  fractions: { label: 'Chaînes d\'opérations sur les fractions', gen: genFractions },
  parentheses: { label: 'Placer les parenthèses', gen: genParentheses },
};
export { texReponse, srcFrac };
