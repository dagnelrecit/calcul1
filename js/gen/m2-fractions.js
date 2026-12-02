/**
 * Module 2 — Les fractions : sens et écritures (révision du primaire et consolidation, 1re secondaire)
 * Thèmes : represente, simplifier, equiv, convertir, comparer
 * Modèles : « Exercices sur les fractions » (MathsLibres : modèles, conversion, simplification, équivalentes, comparaison,
 *           ordre), « Document de mise à niveau — fractions ».
 */
import { randInt, choice, chance, shuffle, makeQ, Frac, gcd, lcm, texValeur, texReponse, texFr, texMixte, T, enFractionnaire } from './util.js';
import { figureFraction, formesPossibles } from './figures.js';

const CMP = [{ tex: '<' }, { tex: '=' }, { tex: '>' }];
const fin = (tex) => ({ label: 'Réponse', tex, final: true });

/* ---------- Fraction représentée par une figure ---------- */
function genRepresente(d) {
  const dens = d === 1 ? [2, 3, 4, 5, 6, 8] : [4, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24];
  for (let i = 0; i < 100; i++) {
    const den = choice(dens);
    let k = randInt(1, den - 1);
    if (d === 2 && gcd(k, den) === 1 && chance(0.8)) continue;   // niveau 2 : il faut simplifier
    let nbUnites = 1, blanche = false;
    if (d === 3) {
      if (chance(0.5)) { nbUnites = 2; k = den + randInt(1, den - 1); }
      else blanche = true;
    }
    if (nbUnites === 2 && den > 12) continue;
    const forme = choice(formesPossibles(den));
    const svg = figureFraction({ d: den, k, nbUnites, forme, melanger: d > 1 && forme === 'rectangle' });
    const vise = blanche ? den - k : k;
    const f = new Frac(vise, den);
    const prompt = nbUnites === 2
      ? 'Chaque figure représente un entier. Quelle fraction est représentée par les parties colorées? Donne une fraction irréductible ou un nombre fractionnaire.'
      : `Quelle fraction irréductible représente la partie <b>${blanche ? 'blanche (non colorée)' : 'colorée'}</b> de la figure?`;
    const steps = [
      { label: `Chaque ${nbUnites === 2 ? 'figure' : 'entier'} est partagé en ${den} parts égales : le dénominateur est ${den}.`, tex: '' },
      { label: `On compte les parts ${blanche ? 'blanches' : 'colorées'} : ${vise}.`, tex: texFr(vise, den) },
    ];
    const g = gcd(vise, den);
    if (g > 1) steps.push({ label: `On simplifie en divisant le numérateur et le dénominateur par ${g} (leur PGCD).`, tex: `\\frac{${vise} \\div ${g}}{${den} \\div ${g}} = ${texValeur(f)}` });
    if (nbUnites === 2) steps.push({ label: 'La fraction est plus grande que 1 : on peut l\'écrire en nombre fractionnaire.', tex: texReponse(f) });
    steps.push(fin(texReponse(f)));
    return makeQ({ prompt, svg, answer: f, answerTex: texReponse(f), steps, source: `figure ${k}/${den}${nbUnites > 1 ? ' (2 entiers)' : ''}${blanche ? ' partie blanche' : ''}` });
  }
  throw new Error('represente');
}

/* ---------- Simplifier (fraction irréductible) ---------- */
function etapesSimplifier(n, dd) {
  const g = gcd(n, dd), f = new Frac(n, dd);
  return [
    { label: 'On cherche le plus grand diviseur commun (PGCD) du numérateur et du dénominateur.', tex: `\\text{PGCD}(${n}, ${dd}) = ${g}` },
    { label: `On divise le numérateur et le dénominateur par ${g}.`, tex: `\\frac{${n} \\div ${g}}{${dd} \\div ${g}} = ${texValeur(f)}` },
    { label: 'Le numérateur et le dénominateur n\'ont plus de diviseur commun (sauf 1) : la fraction est irréductible.', tex: texReponse(f) },
  ];
}
function genSimplifier(d) {
  for (let i = 0; i < 100; i++) {
    let a, b, k;
    if (d === 1) { b = randInt(2, 9); a = randInt(1, b - 1); k = randInt(2, 5); }
    else if (d === 2) { b = randInt(3, 15); a = randInt(1, b - 1); k = randInt(3, 12); }
    else { b = randInt(4, 25); a = chance(0.3) ? randInt(b + 1, 3 * b) : randInt(1, b - 1); k = randInt(4, 16); }
    if (gcd(a, b) !== 1 || a % b === 0) continue;
    const n = a * k, dd = b * k;
    if (dd > 200 || n > 200) continue;
    const f = new Frac(n, dd);
    return makeQ({ prompt: 'Simplifie la fraction pour la rendre irréductible.', tex: texFr(n, dd), answer: f, answerTex: texReponse(f), steps: [{ label: 'Fraction à simplifier', tex: texFr(n, dd) }, ...etapesSimplifier(n, dd), fin(texReponse(f))], source: `${n}/${dd}` });
  }
  throw new Error('simplifier');
}

/* ---------- Fractions équivalentes : terme manquant ---------- */
function genEquiv(d) {
  for (let i = 0; i < 100; i++) {
    const b = randInt(2, 12), a = randInt(1, b - 1);
    if (gcd(a, b) !== 1) continue;
    const k = randInt(2, d === 1 ? 6 : 12);
    const A = a * k, B = b * k;
    if (d === 3 && chance(0.6)) {
      // Passage par la fraction irréductible : ex. 6/8 = ?/12
      const k1 = randInt(2, 6), k2 = randInt(2, 7);
      if (k1 === k2) continue;
      const n1 = a * k1, d1 = b * k1, n2 = a * k2, d2 = b * k2;
      if (d1 > 120 || d2 > 120) continue;
      const cacheNum = chance(0.5);
      const t = cacheNum ? `${texFr(n1, d1)} = \\frac{\\square}{${d2}}` : `${texFr(n1, d1)} = \\frac{${n2}}{\\square}`;
      const rep = cacheNum ? n2 : d2;
      return makeQ({ prompt: 'Trouve le terme manquant pour que les fractions soient équivalentes.', tex: t, answer: new Frac(rep), answerTex: String(rep), equiv: { n1, d1, n2, d2, cacheNum },
        steps: [{ label: 'Égalité à compléter', tex: t }, { label: 'On simplifie d\'abord la première fraction.', tex: `${texFr(n1, d1)} = \\frac{${n1} \\div ${k1}}{${d1} \\div ${k1}} = ${texFr(a, b)}` },
          { label: cacheNum ? `${b} × ${k2} = ${d2} : on multiplie aussi le numérateur par ${k2}.` : `${a} × ${k2} = ${n2} : on multiplie aussi le dénominateur par ${k2}.`, tex: `${texFr(a, b)} = \\frac{${a} \\times ${k2}}{${b} \\times ${k2}} = ${texFr(n2, d2)}` }, fin(String(rep))] });
    }
    const versGrand = d === 1 || chance(0.5);
    const cacheNum = chance(0.5);
    let t, rep, expl;
    if (versGrand) {
      t = cacheNum ? `${texFr(a, b)} = \\frac{\\square}{${B}}` : `${texFr(a, b)} = \\frac{${A}}{\\square}`;
      rep = cacheNum ? A : B;
      expl = cacheNum ? { label: `Le dénominateur a été multiplié par ${k} (${b} × ${k} = ${B}) : on multiplie aussi le numérateur par ${k}.`, tex: `\\frac{${a} \\times ${k}}{${b} \\times ${k}} = ${texFr(A, B)}` }
        : { label: `Le numérateur a été multiplié par ${k} (${a} × ${k} = ${A}) : on multiplie aussi le dénominateur par ${k}.`, tex: `\\frac{${a} \\times ${k}}{${b} \\times ${k}} = ${texFr(A, B)}` };
    } else {
      t = cacheNum ? `${texFr(A, B)} = \\frac{\\square}{${b}}` : `${texFr(A, B)} = \\frac{${a}}{\\square}`;
      rep = cacheNum ? a : b;
      expl = { label: `${cacheNum ? `Le dénominateur a été divisé par ${k} (${B} ÷ ${k} = ${b})` : `Le numérateur a été divisé par ${k} (${A} ÷ ${k} = ${a})`} : on divise aussi l'autre terme par ${k}.`, tex: `\\frac{${A} \\div ${k}}{${B} \\div ${k}} = ${texFr(a, b)}` };
    }
    return makeQ({ prompt: 'Trouve le terme manquant pour que les fractions soient équivalentes.', tex: t, answer: new Frac(rep), answerTex: String(rep),
      equiv: versGrand ? { n1: a, d1: b, n2: A, d2: B, cacheNum } : { n1: A, d1: B, n2: a, d2: b, cacheNum },
      steps: [{ label: 'Égalité à compléter', tex: t }, { label: 'Pour obtenir une fraction équivalente, on multiplie (ou on divise) le numérateur ET le dénominateur par le même nombre.', tex: '' }, expl, fin(String(rep))] });
  }
  throw new Error('equiv');
}

/* ---------- Conversion : fraction impropre ↔ nombre fractionnaire ---------- */
function genConvertir(d) {
  const versMixte = d === 1 ? true : d === 2 ? false : chance(0.5);
  for (let i = 0; i < 100; i++) {
    const den = d === 3 ? randInt(5, 15) : randInt(2, 9);
    const w = d === 3 ? randInt(2, 12) : randInt(1, 6);
    const n = randInt(1, den - 1);
    if (d < 3 && gcd(n, den) !== 1) continue;
    if (gcd(n, den) !== 1) continue;
    const num = w * den + n;
    const f = new Frac(num, den);
    if (versMixte) {
      return makeQ({ prompt: 'Écris la fraction impropre sous la forme d\'un nombre fractionnaire.', tex: texFr(num, den), answer: f, answerTex: texMixte(w, n, den), forme: 'fractionnaire', conv: { sens: 'mixte', w, n, den, num },
        steps: [{ label: 'Fraction impropre', tex: texFr(num, den) }, { label: `Combien de fois ${den} entre-t-il dans ${num}? On divise : ${num} ÷ ${den}.`, tex: `${num} \\div ${den} = ${w} \\text{ reste } ${n}` },
          { label: `Le quotient (${w}) donne les entiers; le reste (${n}) devient le numérateur, et le dénominateur ne change pas.`, tex: `${texFr(num, den)} = ${texMixte(w, n, den)}` }, fin(texMixte(w, n, den))], source: `${num}/${den}` });
    }
    return makeQ({ prompt: 'Écris le nombre fractionnaire sous la forme d\'une fraction impropre.', tex: texMixte(w, n, den), answer: f, answerTex: texFr(num, den), forme: 'impropre', conv: { sens: 'impropre', w, n, den, num },
      steps: [{ label: 'Nombre fractionnaire', tex: texMixte(w, n, den) }, { label: `Chaque entier vaut ${den}/${den} : on multiplie l'entier par le dénominateur, puis on ajoute le numérateur.`, tex: `${w} \\times ${den} + ${n} = ${num}` },
        { label: 'Le dénominateur ne change pas.', tex: `${texMixte(w, n, den)} = ${texFr(num, den)}` }, fin(texFr(num, den))], source: `${w} ${n}/${den}` });
  }
  throw new Error('convertir');
}

/* ---------- Comparer et ordonner des fractions ---------- */
function texEcrit(x) { return x.mixte ? texMixte(x.w, x.n, x.d) : texFr(x.n, x.d); }
function fracEcrite(d) {
  if (d === 3 && chance(0.35)) { const den = randInt(2, 12), n = randInt(1, den - 1), w = randInt(1, 9); return { mixte: true, w, n, d: den, v: new Frac(w * den + n, den) }; }
  const den = choice(d === 1 ? [2, 3, 4, 5, 6, 8, 10] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 20]);
  const n = d === 3 && chance(0.4) ? randInt(den + 1, 4 * den) : randInt(1, den - 1);
  return { n, d: den, v: new Frac(n, den) };
}
function etapesComparer(x, y) {
  const L = lcm(x.v.d, y.v.d);
  const nx = x.v.n * (L / x.v.d), ny = y.v.n * (L / y.v.d);
  const k = x.v.cmp(y.v) < 0 ? 0 : x.v.cmp(y.v) === 0 ? 1 : 2;
  const s = [];
  if (x.mixte || y.mixte) s.push({ label: 'On écrit d\'abord les nombres fractionnaires en fractions impropres.', tex: `${texEcrit(x)} = ${texValeur(x.v)} \\qquad ${texEcrit(y)} = ${texValeur(y.v)}` });
  else if (gcd(x.n, x.d) > 1 || gcd(y.n, y.d) > 1) s.push({ label: 'On peut d\'abord simplifier les fractions.', tex: `${texEcrit(x)} = ${texValeur(x.v)} \\qquad ${texEcrit(y)} = ${texValeur(y.v)}` });
  if (x.v.d === y.v.d) s.push({ label: 'Les dénominateurs sont pareils : on compare les numérateurs.', tex: `${x.v.n} ${CMP[k].tex} ${y.v.n}` });
  else if (x.v.n === y.v.n) s.push({ label: 'Les numérateurs sont pareils : la fraction qui a le plus petit dénominateur (les plus grosses parts) est la plus grande.', tex: `${texValeur(x.v)} ${CMP[k].tex} ${texValeur(y.v)}` });
  else s.push({ label: `On met les fractions sur un dénominateur commun (${L}), puis on compare les numérateurs.`, tex: `${texValeur(x.v)} = \\frac{${nx}}{${L}} \\qquad ${texValeur(y.v)} = \\frac{${ny}}{${L}} \\qquad ${nx} ${CMP[k].tex} ${ny}` });
  return { s, k };
}
function genComparer(d) {
  if (d === 3 && chance(0.4)) return genOrdre();
  for (let i = 0; i < 100; i++) {
    const x = fracEcrite(d);
    let y;
    const r = Math.random();
    if (d === 1 && r < 0.5) y = { n: randInt(1, x.d * 2), d: x.d };                         // même dénominateur
    else if (d === 1) { const den = choice([2, 3, 4, 5, 6, 8, 10, 12]); y = { n: x.n, d: den }; } // même numérateur
    else if (r < 0.25) { const k = randInt(2, 5); y = { n: x.v.n * k, d: x.v.d * k }; }          // équivalentes
    else y = fracEcrite(d);
    y.v = y.v || new Frac(y.n, y.d);
    if (x.v.eq(y.v) && (x.n === y.n && x.d === y.d)) continue;
    if (y.d > 60 || y.n > 120) continue;
    const { s, k } = etapesComparer(x, y);
    const t = `${texEcrit(x)} \\;\\square\\; ${texEcrit(y)}`;
    return makeQ({ prompt: 'Compare les fractions à l\'aide du symbole &lt;, = ou &gt;.', tex: t, answerType: 'choice', choices: CMP, answer: k,
      answerTex: `${texEcrit(x)} ${CMP[k].tex} ${texEcrit(y)}`, steps: [{ label: 'Fractions à comparer', tex: t }, ...s, fin(CMP[k].tex)] });
  }
  throw new Error('comparer');
}
function genOrdre() {
  const croissant = chance(0.5);
  const pool = [];
  for (let g = 0; pool.length < 5 && g < 200; g++) {
    const den = choice([2, 3, 4, 5, 6, 8, 9, 10, 12]);
    const n = randInt(1, Math.round(den * 1.8));
    const f = new Frac(n, den);
    if (gcd(n, den) !== 1 || pool.some((p) => p.v.eq(f))) continue;
    pool.push({ n, d: den, v: f });
  }
  const tri = [...pool].sort((a, b) => (croissant ? a.v.cmp(b.v) : b.v.cmp(a.v)));
  const L = pool.reduce((acc, p) => lcm(acc, p.d), 1);
  return makeQ({ prompt: `Place les fractions en ordre <b>${croissant ? 'croissant (du plus petit au plus grand)' : 'décroissant (du plus grand au plus petit)'}</b>. Touche-les dans l'ordre.`,
    answerType: 'ordre', items: pool.map((p) => ({ tex: texFr(p.n, p.d) })), answer: tri.map((p) => pool.indexOf(p)), sep: croissant ? '<' : '>',
    answerTex: tri.map((p) => texFr(p.n, p.d)).join(croissant ? ' < ' : ' > '),
    steps: [{ label: 'Fractions à placer', tex: pool.map((p) => texFr(p.n, p.d)).join(' \\quad ') },
      { label: 'Stratégies : comparer à 1 (et à ½) pour faire des groupes, puis utiliser un dénominateur commun.', tex: L <= 360 ? pool.map((p) => `${texFr(p.n, p.d)} = \\frac{${p.n * (L / p.d)}}{${L}}`).join(' \\quad ') : '' },
      fin(tri.map((p) => texFr(p.n, p.d)).join(croissant ? ' < ' : ' > '))] });
}

export const THEMES = {
  represente: { label: 'Fraction représentée par une figure', gen: genRepresente, revision: true },
  simplifier: { label: 'Simplifier une fraction (irréductible)', gen: genSimplifier, revision: true },
  equiv: { label: 'Fractions équivalentes : terme manquant', gen: genEquiv, revision: true },
  convertir: { label: 'Fraction impropre et nombre fractionnaire', gen: genConvertir },
  comparer: { label: 'Comparer et ordonner des fractions', gen: genComparer },
};
export { T, enFractionnaire };
