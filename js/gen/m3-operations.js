/**
 * Module 3 — Les quatre opérations sur les fractions (PDA, 1re secondaire)
 * Thèmes : addsous, mixtes, mult, div, partie, manquant, problemes
 * Modèles : MathsLibres (addition et soustraction de fractions, fractions mixtes, multiplier et diviser des fractions),
 *           « Consolidation 3.2 et 3.3 » (terme manquant, fraction d'un nombre, problèmes).
 */
import { randInt, choice, chance, shuffle, makeQ, qCalcul, Frac, gcd, lcm, texValeur, texReponse, texFr, texMixte, T, srcFrac, DENS, DENS_SIMPLES, analyser, valeur, demarche, versLatex } from './util.js';
import { PROBLEMES } from '../../data/banque.js';

const OPS = { '+': '+', '-': '-', '×': '\\times', '÷': '\\div' };
const fin = (f) => ({ label: 'Réponse', tex: texReponse(f), final: true });
/** Une valeur « telle qu'écrite » : { v, tex, mixte } */
const ecrit = (f, mixte = false) => {
  f = Frac.of(f);
  const m = mixte && f.n > f.d && !f.isInt();
  return { v: f, mixte: m, tex: m ? texMixte(Math.floor(f.n / f.d), f.n % f.d, f.d) : texValeur(f) };
};

/* ---------- Démarches pédagogiques (une idée par étape) ---------- */
function etapesConversion(xs) {
  const m = xs.filter((x) => x.mixte);
  if (!m.length) return [];
  return [{ label: 'On écrit les nombres fractionnaires sous forme de fractions impropres (entier × dénominateur + numérateur).', tex: m.map((x) => `${x.tex} = ${texFr(x.v.n, x.v.d)}`).join(' \\qquad ') }];
}
function etapesSimplification(n, d) {
  const g = gcd(n, d), f = new Frac(n, d);
  const s = [];
  if (g > 1) s.push({ label: `On simplifie : on divise le numérateur et le dénominateur par ${g}.`, tex: `\\frac{${n} \\div ${g}}{${d} \\div ${g}} = ${texValeur(f)}` });
  if (f.n > f.d && !f.isInt()) s.push({ label: 'La fraction est impropre : on peut l\'écrire en nombre fractionnaire.', tex: texReponse(f) });
  return s;
}
function etapesAddSous(x, op, y) {
  const a = x.v, b = y.v;
  const s = etapesConversion([x, y]);
  const L = lcm(a.d, b.d);
  const na = a.n * (L / a.d), nb = b.n * (L / b.d);
  if (a.d !== b.d) {
    s.push({ label: `On cherche un dénominateur commun : le plus petit multiple commun de ${a.d} et ${b.d} est ${L}.`, tex: `\\text{PPCM}(${a.d}, ${b.d}) = ${L}` });
    s.push({ label: 'On écrit des fractions équivalentes avec ce dénominateur.', tex: [a, b].filter((f) => f.d !== L).map((f) => `\\frac{${f.n}}{${f.d}} = \\frac{${f.n} \\times ${L / f.d}}{${f.d} \\times ${L / f.d}} = \\frac{${f.n * (L / f.d)}}{${L}}`).join(' \\qquad ') });
  }
  const r = op === '+' ? na + nb : na - nb;
  s.push({ label: `On ${op === '+' ? 'additionne' : 'soustrait'} les numérateurs; le dénominateur ne change pas.`, tex: `\\frac{${na}}{${L}} ${OPS[op]} \\frac{${nb}}{${L}} = \\frac{${na} ${OPS[op]} ${nb}}{${L}} = \\frac{${r}}{${L}}` });
  s.push(...etapesSimplification(r, L));
  return s;
}
function etapesMult(x, y) {
  const a = x.v, b = y.v;
  const s = etapesConversion([x, y]);
  if (a.isInt() || b.isInt()) s.push({ label: 'Un nombre entier peut s\'écrire en fraction sur 1.', tex: `${a.isInt() ? `${a.n} = \\frac{${a.n}}{1}` : `${b.n} = \\frac{${b.n}}{1}`}` });
  const g1 = gcd(a.n, b.d), g2 = gcd(b.n, a.d);
  if (g1 > 1 || g2 > 1) s.push({ label: 'Astuce : on peut simplifier en croix avant de multiplier (un numérateur avec l\'autre dénominateur).', tex: `${texFr(a.n, a.d)} \\times ${texFr(b.n, b.d)} = ${texFr(a.n / g1, a.d / g2)} \\times ${texFr(b.n / g2, b.d / g1)}` });
  s.push({ label: 'On multiplie les numérateurs ensemble et les dénominateurs ensemble.', tex: `\\frac{${a.n} \\times ${b.n}}{${a.d} \\times ${b.d}} = \\frac{${a.n * b.n}}{${a.d * b.d}}` });
  s.push(...etapesSimplification(a.n * b.n, a.d * b.d));
  return s;
}
function etapesDiv(x, y) {
  const a = x.v, b = y.v;
  const s = etapesConversion([x, y]);
  const inv = new Frac(b.d, b.n);
  s.push({ label: 'Diviser par une fraction, c\'est multiplier par son inverse (on inverse le numérateur et le dénominateur du diviseur).', tex: `${texValeur(a)} \\div ${texValeur(b)} = ${texValeur(a)} \\times ${texFr(b.d, b.n)}` });
  s.push({ label: 'On multiplie les numérateurs ensemble et les dénominateurs ensemble.', tex: `\\frac{${a.n} \\times ${inv.n}}{${a.d} \\times ${inv.d}} = \\frac{${a.n * inv.n}}{${a.d * inv.d}}` });
  s.push(...etapesSimplification(a.n * inv.n, a.d * inv.d));
  return s;
}
function question(x, op, y, prompt) {
  const r = op === '+' ? x.v.add(y.v) : op === '-' ? x.v.sub(y.v) : op === '×' ? x.v.mul(y.v) : x.v.div(y.v);
  const t = `${x.tex} ${OPS[op]} ${y.tex}`;
  const s = op === '+' || op === '-' ? etapesAddSous(x, op, y) : op === '×' ? etapesMult(x, y) : etapesDiv(x, y);
  return makeQ({ prompt, tex: t, answer: r, answerTex: texReponse(r), steps: [{ label: 'Calcul à effectuer', tex: t }, ...s, fin(r)], op: { a: x.v, b: y.v, op, ma: x.mixte, mb: y.mixte }, source: `${srcFrac(x.v, x.mixte ? 'mixte' : 'frac')} ${op} ${srcFrac(y.v, y.mixte ? 'mixte' : 'frac')}` });
}
const PROMPT = 'Effectue l\'opération. Donne ta réponse sous forme irréductible (fraction ou nombre fractionnaire).';

/* ---------- Addition et soustraction ---------- */
/** Fraction n/d seulement si elle est déjà irréductible (pour garder l'écriture telle quelle). */
const irr = (n, d) => (n > 0 && gcd(n, d) === 1 && n % d !== 0 ? new Frac(n, d) : null);
function genAddSous(d) {
  for (let i = 0; i < 300; i++) {
    const op = chance(0.5) ? '+' : '-';
    let a, b;
    if (d === 1) { const den = choice([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); a = irr(randInt(1, den + 4), den); b = irr(randInt(1, den - 1), den); }
    else if (d === 2) { const d1 = choice([2, 3, 4, 5, 6]); const d2 = d1 * choice([2, 3, 4]); a = irr(randInt(1, 2 * d1), d1); b = irr(randInt(1, d2 - 1), d2); if (chance(0.5)) [a, b] = [b, a]; }
    else { const d1 = randInt(2, 12), d2 = randInt(2, 15); if (d1 === d2 || d1 % d2 === 0 || d2 % d1 === 0 || lcm(d1, d2) > 72) continue; a = irr(randInt(1, 2 * d1), d1); b = irr(randInt(1, 2 * d2), d2); }
    if (!a || !b) continue;
    if (d === 3 && chance(0.25)) {
      // Chaîne de trois fractions (additions et soustractions)
      const c = irr(randInt(1, 9), choice([2, 3, 4, 6, 8, 12]));
      if (!c) continue;
      const op2 = chance(0.5) ? '+' : '-';
      const src = `${srcFrac(a)} ${op} ${srcFrac(b)} ${op2} ${srcFrac(c)}`;
      const v = valeur(analyser(src));
      if (v.n <= 0 || v.d > 72) continue;
      return qCalcul(src, { prompt: PROMPT });
    }
    if (op === '-' && a.cmp(b) <= 0) [a, b] = [b, a];
    const r = op === '+' ? a.add(b) : a.sub(b);
    if (r.isZero() || r.d > 144) continue;
    return question(ecrit(a), op, ecrit(b), PROMPT);
  }
  throw new Error('addsous');
}

/* ---------- Nombres fractionnaires (addition et soustraction) ---------- */
function genMixtes(d) {
  for (let i = 0; i < 200; i++) {
    const op = chance(0.5) ? '+' : '-';
    const d1 = choice(d === 1 ? [2, 3, 4, 5, 6, 8] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const d2 = d === 1 ? d1 : choice([2, 3, 4, 5, 6, 8, 9, 10, 12]);
    if (d > 1 && (d1 === d2 || lcm(d1, d2) > (d === 2 ? 36 : 60))) continue;
    const n1 = randInt(1, d1 - 1), n2 = randInt(1, d2 - 1);
    if (gcd(n1, d1) !== 1 || gcd(n2, d2) !== 1) continue;
    const w1 = randInt(1, 6), w2 = randInt(1, 4);
    let a = new Frac(w1 * d1 + n1, d1), b = new Frac(w2 * d2 + n2, d2);
    if (op === '-' && a.cmp(b) <= 0) [a, b] = [b, a];
    if (lcm(d1, d2) > 120) continue;
    const r = op === '+' ? a.add(b) : a.sub(b);
    if (r.isZero()) continue;
    // Niveau 3 : soustraction avec « emprunt » (la fraction du 1er nombre est plus petite)
    if (d === 3 && op === '-' && Frac.of(a.n % a.d).div(a.d).cmp(new Frac(b.n % b.d, b.d)) >= 0 && chance(0.7)) continue;
    return question(ecrit(a, true), op, ecrit(b, true), PROMPT);
  }
  throw new Error('mixtes');
}

/* ---------- Multiplication ---------- */
function genMult(d) {
  for (let i = 0; i < 200; i++) {
    let x, y;
    if (d === 1) { x = ecrit(new Frac(randInt(1, 9), choice(DENS))); y = ecrit(new Frac(randInt(1, 9), choice(DENS))); }
    else if (d === 2) {
      if (chance(0.4)) { const n = randInt(2, 12); x = ecrit(new Frac(n)); y = ecrit(new Frac(randInt(1, 11), choice(DENS))); if (y.v.isInt()) continue; if (chance(0.5)) [x, y] = [y, x]; }
      else { x = ecrit(new Frac(randInt(1, 15), choice(DENS))); y = ecrit(new Frac(randInt(1, 15), choice(DENS))); }
    } else {
      x = ecrit(new Frac(randInt(1, 4) * 6 + randInt(1, 5), choice([2, 3, 4, 5, 6, 7])), true);
      y = chance(0.6) ? ecrit(new Frac(randInt(5, 30), choice([2, 3, 4, 5, 7, 8, 9])), true) : ecrit(new Frac(randInt(1, 9), choice(DENS)));
    }
    if (x.v.eq(1) || y.v.eq(1) || (x.v.isInt() && y.v.isInt())) continue;
    if (d === 3 && !x.mixte) continue;
    const r = x.v.mul(y.v);
    if (r.d > 200 || r.n > 400 || x.v.n * y.v.n > 999) continue;
    return question(x, '×', y, PROMPT);
  }
  throw new Error('mult');
}

/* ---------- Division (et inverse) ---------- */
function genDiv(d) {
  if (d === 1 && chance(0.25)) {
    const f = chance(0.3) ? new Frac(randInt(2, 9)) : new Frac(randInt(1, 9), randInt(2, 11));
    const mixte = !f.isInt() && f.n > f.d && chance(0.5);
    const e = ecrit(f.isInt() || gcd(f.n, f.d) === 1 ? f : new Frac(f.n / gcd(f.n, f.d), f.d / gcd(f.n, f.d)), mixte);
    const inv = new Frac(e.v.d, e.v.n);
    return makeQ({ prompt: 'Quel est l\'inverse de ce nombre? (Le produit d\'un nombre et de son inverse est 1.)', tex: e.tex, answer: inv, answerTex: texReponse(inv), forme: 'libre',
      steps: [{ label: 'Nombre', tex: e.tex }, ...(e.mixte ? [{ label: 'On l\'écrit d\'abord en fraction impropre.', tex: `${e.tex} = ${texValeur(e.v)}` }] : []), ...(e.v.isInt() ? [{ label: 'Un entier s\'écrit sur 1.', tex: `${e.v.n} = \\frac{${e.v.n}}{1}` }] : []),
        { label: 'On inverse le numérateur et le dénominateur.', tex: `${texValeur(e.v)} \\times ${texValeur(inv)} = 1` }, fin(inv)], inverse: true });
  }
  for (let i = 0; i < 200; i++) {
    let x, y;
    if (d === 1) { x = ecrit(new Frac(randInt(1, 9), choice(DENS))); y = ecrit(new Frac(randInt(1, 9), choice(DENS))); }
    else if (d === 2) {
      const k = Math.random();
      if (k < 0.3) { x = ecrit(new Frac(randInt(1, 11), choice(DENS))); y = ecrit(new Frac(randInt(2, 9))); }
      else if (k < 0.5) { x = ecrit(new Frac(randInt(2, 12))); y = ecrit(new Frac(randInt(1, 9), choice(DENS))); }
      else { x = ecrit(new Frac(randInt(1, 20), choice(DENS))); y = ecrit(new Frac(randInt(1, 20), choice(DENS))); }
    } else {
      x = ecrit(new Frac(randInt(1, 5) * 4 + randInt(1, 3), choice([2, 3, 4, 5, 6])), true);
      y = chance(0.6) ? ecrit(new Frac(randInt(5, 20), choice([2, 3, 4, 5, 6])), true) : ecrit(new Frac(randInt(1, 9), choice(DENS)));
    }
    if (y.v.isZero() || y.v.eq(1) || x.v.eq(1) || (x.v.isInt() && y.v.isInt())) continue;
    const r = x.v.div(y.v);
    if (r.d > 200 || r.n > 400 || x.v.eq(y.v)) continue;
    return question(x, '÷', y, PROMPT);
  }
  throw new Error('div');
}

/* ---------- Fraction d'un nombre ---------- */
const CONTEXTES = [
  (f, n) => ({ t: `Mélodie a gagné ${n} $ en tondant des pelouses. Elle doit payer ${T(texValeur(f))} de cet argent pour la location de l'équipement. Combien d'argent doit-elle payer?`, unite: '$' }),
  (f, n) => ({ t: `Une classe compte ${n} élèves. Les ${T(texValeur(f))} des élèves dînent à l'école. Combien d'élèves dînent à l'école?`, unite: 'élèves' }),
  (f, n) => ({ t: `Un sentier de vélo mesure ${n} km. Léa en a déjà parcouru les ${T(texValeur(f))}. Combien de kilomètres a-t-elle parcourus?`, unite: 'km' }),
  (f, n) => ({ t: `Un sac contient ${n} billes. Les ${T(texValeur(f))} des billes sont bleues. Combien y a-t-il de billes bleues?`, unite: 'billes' }),
];
function genPartie(d) {
  for (let i = 0; i < 200; i++) {
    const den = choice(d === 1 ? [2, 3, 4, 5, 6, 8, 10] : [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20]);
    const num = d === 1 ? 1 : randInt(1, den - 1);
    if (gcd(num, den) !== 1) continue;
    const n = den * randInt(2, d === 3 ? 60 : 15);
    const f = new Frac(num, den), r = f.mul(n);
    const etapes = (unite = '') => [
      { label: `On trouve d'abord ${T(`\\frac{1}{${den}}`)} du nombre : on divise par ${den}.`, tex: `${n} \\div ${den} = ${n / den}` },
      ...(num > 1 ? [{ label: `Puis ${T(texValeur(f))} : on multiplie par ${num}.`, tex: `${n / den} \\times ${num} = ${r.n}` }] : []),
      { label: 'Réponse', tex: `${r.n}${unite ? `\\text{ ${unite}}` : ''}`, final: true },
    ];
    if (d === 3 && chance(0.3)) { // problème inverse : partie connue, tout cherché
      return makeQ({ prompt: `Les ${T(texValeur(f))} d'un nombre valent ${r.n}. Quel est ce nombre?`, answer: new Frac(n), answerTex: String(n), partie: { num, den, tout: n, inverse: true },
        steps: [{ label: `${T(texValeur(f))} du nombre = ${r.n}`, tex: '' }, { label: `On trouve ${T(`\\frac{1}{${den}}`)} du nombre : on divise par ${num}.`, tex: `${r.n} \\div ${num} = ${n / den}` }, { label: `Le nombre entier contient ${den} fois ${T(`\\frac{1}{${den}}`)} : on multiplie par ${den}.`, tex: `${n / den} \\times ${den} = ${n}` }, { label: 'Réponse', tex: String(n), final: true }] });
    }
    if (d === 3 || (d === 2 && chance(0.3))) {
      const c = choice(CONTEXTES)(f, n);
      return makeQ({ prompt: c.t, answer: r, answerTex: `${r.n}\\text{ ${c.unite}}`, unite: c.unite, partie: { num, den, tout: n }, steps: [{ label: `Il faut calculer ${T(texValeur(f))} de ${n}.`, tex: `${texValeur(f)} \\times ${n}` }, ...etapes(c.unite)] });
    }
    return makeQ({ prompt: `Calcule ${T(texValeur(f))} de ${n}.`, tex: `${texValeur(f)} \\text{ de } ${n}`, answer: r, answerTex: String(r.n), partie: { num, den, tout: n }, steps: [{ label: 'Calcul à effectuer', tex: `${texValeur(f)} \\text{ de } ${n} = ${texValeur(f)} \\times ${n}` }, ...etapes()] });
  }
  throw new Error('partie');
}

/* ---------- Terme manquant dans une opération ---------- */
function genManquant(d) {
  const ops = d === 1 ? ['+', '-'] : ['+', '-', '×', '÷'];
  for (let i = 0; i < 200; i++) {
    const op = choice(ops);
    const a = new Frac(randInt(1, 9), choice(DENS)), x = new Frac(randInt(1, 9), choice(DENS));
    if (gcd(a.n, a.d) !== 1 || a.isInt() || x.isInt()) continue;
    const gauche = chance(0.5);
    let c;
    if (op === '+') c = a.add(x);
    else if (op === '-') { c = gauche ? x.sub(a) : a.sub(x); if (c.n <= 0) continue; }
    else if (op === '×') c = a.mul(x);
    else c = gauche ? x.div(a) : a.div(x);
    if (c.d > 100 || c.n > 100 || c.isInt()) continue;
    const box = '\\square';
    const t = gauche ? `${box} ${OPS[op]} ${texValeur(a)} = ${texValeur(c)}` : `${texValeur(a)} ${OPS[op]} ${box} = ${texValeur(c)}`;
    let invOp, g, dr;
    if (op === '+') { invOp = '-'; g = c; dr = a; }
    else if (op === '-') { if (gauche) { invOp = '+'; g = c; dr = a; } else { invOp = '-'; g = a; dr = c; } }
    else if (op === '×') { invOp = '÷'; g = c; dr = a; }
    else if (gauche) { invOp = '×'; g = c; dr = a; } else { invOp = '÷'; g = a; dr = c; }
    const src = `${srcFrac(g)} ${invOp} ${srcFrac(dr)}`;
    const ch = demarche(analyser(src));
    const regle = { '+': 'L\'opération inverse de l\'addition est la soustraction.', '-': gauche ? 'L\'opération inverse de la soustraction est l\'addition.' : 'On cherche ce qu\'on a enlevé : on soustrait le résultat du premier nombre.', '×': 'L\'opération inverse de la multiplication est la division.', '÷': gauche ? 'L\'opération inverse de la division est la multiplication.' : 'On cherche le diviseur : on divise le premier nombre par le résultat.' }[op];
    return makeQ({ prompt: 'Trouve le terme manquant. Donne une fraction irréductible.', tex: t, answer: x, answerTex: texReponse(x), manquant: { a, c, op, gauche },
      steps: [{ label: 'Égalité à compléter', tex: t }, { label: regle, tex: `${box} = ${texValeur(g)} ${OPS[invOp]} ${texValeur(dr)}` }, ...ch.steps.slice(1, -1), { label: 'Vérification : on remplace la case par la réponse.', tex: `${gauche ? `${texValeur(x)} ${OPS[op]} ${texValeur(a)}` : `${texValeur(a)} ${OPS[op]} ${texValeur(x)}`} = ${texValeur(c)} \\; \\checkmark` }, fin(x)] });
  }
  throw new Error('manquant');
}

/* ---------- Problèmes (banque modifiable : data/banque.js) ---------- */
const sacs = {};
export function viderSacsProblemes() { Object.keys(sacs).forEach((k) => delete sacs[k]); }
/** Remplace {a}, {b}… par une valeur choisie dans la liste correspondante. Renvoie null si le problème est mal écrit. */
export function preparerProbleme(p) {
  const valeurs = p.valeurs || {};
  for (let essai = 0; essai < 30; essai++) {
    const choisi = {};
    Object.entries(valeurs).forEach(([k, liste]) => { choisi[k] = Array.isArray(liste) ? choice(liste) : liste; });
    const remplir = (s) => String(s).replace(/\{([a-z])\}/g, (m, k) => (k in choisi ? String(choisi[k]) : m));
    const calcul = remplir(p.calcul);
    let ast, v;
    try { ast = analyser(calcul); v = valeur(ast); } catch (e) { return null; }
    if (v.isNeg() || v.isZero()) continue;
    if (p.entier && !v.isInt()) continue;
    const texte = String(p.texte).replace(/\{([a-z])\}/g, (m, k) => {
      if (!(k in choisi)) return m;
      try { return T(versLatex(analyser(String(choisi[k])))); } catch (e) { return String(choisi[k]); }
    });
    return { texte, calcul, ast, v, unite: p.unite || '' };
  }
  return null;
}
function genProblemes(d) {
  const niveau = (p) => Number(p.niveau) || 2;
  let liste = PROBLEMES.filter((p) => p && p.texte && p.calcul && niveau(p) === d);
  if (!liste.length) liste = PROBLEMES.filter((p) => p && p.texte && p.calcul);
  for (let essai = 0; essai < liste.length * 2 + 5; essai++) {
    const cle = 'n' + d;
    if (!sacs[cle] || !sacs[cle].length) sacs[cle] = shuffle([...liste]);
    const p = sacs[cle].pop();
    const r = preparerProbleme(p);
    if (!r) { console.warn('Banque de problèmes : problème ignoré (calcul invalide)', p.calcul); continue; }
    const ch = demarche(r.ast, { titre: 'Calcul à effectuer' });
    return makeQ({ prompt: r.texte + (p.question ? ` ${p.question}` : ''), answer: r.v, answerTex: texReponse(r.v) + (r.unite ? `\\text{ ${r.unite}}` : ''), unite: r.unite, source: r.calcul,
      steps: [{ label: p.explication || 'On traduit la situation par un calcul.', tex: versLatex(r.ast) }, ...ch.steps.slice(1, -1), { label: 'Réponse', tex: texReponse(r.v) + (r.unite ? `\\text{ ${r.unite}}` : ''), final: true }] });
  }
  throw new Error('Aucun problème valide dans data/banque.js');
}

export const THEMES = {
  addsous: { label: 'Addition et soustraction de fractions', gen: genAddSous },
  mixtes: { label: 'Addition et soustraction de nombres fractionnaires', gen: genMixtes },
  mult: { label: 'Multiplication de fractions', gen: genMult },
  div: { label: 'Division de fractions (et inverse)', gen: genDiv },
  partie: { label: 'Fraction d\'un nombre', gen: genPartie },
  manquant: { label: 'Terme manquant dans une opération', gen: genManquant },
  problemes: { label: 'Problèmes écrits', gen: genProblemes },
};
