/**
 * Module 1 — Calcul sur les nombres entiers (PDA, 1re secondaire : comparer, ordonner, quatre opérations)
 * Thèmes : comparer, signe, addition, soustraction, mult, div, manquant
 * Modèles : documents d'exercices « Opérations sur les nombres entiers », « Addition / Soustraction de nombres entiers »,
 *           « Multiplication de nombres entiers » (MathsLibres).
 */
import { randInt, randNZ, choice, chance, shuffle, makeQ, nb, T, Frac, analyser, valeur } from './util.js';

const abs = Math.abs;
const tex = (x) => String(x).replace('-', '-');            // KaTeX affiche « - » comme un vrai signe moins
const p = (x) => (x < 0 ? `\\left(${x}\\right)` : String(x)); // négatif à droite d'une opération : entre parenthèses
const OPS = { '+': '+', '-': '-', '×': '\\times', '÷': '\\div' };
const CMP = [{ tex: '<' }, { tex: '=' }, { tex: '>' }];

/* ---------- Étendues de nombres selon la difficulté ---------- */
const ETENDUE = { 1: 20, 2: 100, 3: 1000 };
const entier = (d, nonNul = true) => (nonNul ? randNZ(-ETENDUE[d], ETENDUE[d]) : randInt(-ETENDUE[d], ETENDUE[d]));
/** Au moins un négatif (c'est l'objet d'étude). */
function paire(d) {
  for (;;) {
    const a = entier(d), b = entier(d);
    if (a < 0 || b < 0) return [a, b];
  }
}

/* ---------- Démarches ---------- */
function regleAddition(a, b) {
  const r = a + b;
  if (a === 0 || b === 0) return [{ label: 'Additionner 0 ne change pas le nombre.', tex: `${tex(a)} + ${p(b)} = ${tex(r)}` }];
  if ((a < 0) === (b < 0)) {
    return [
      { label: `Les deux nombres sont ${a < 0 ? 'négatifs' : 'positifs'} (mêmes signes) : on additionne leurs valeurs absolues.`, tex: `${abs(a)} + ${abs(b)} = ${abs(r)}` },
      { label: `On garde le signe commun (${a < 0 ? '−' : '+'}).`, tex: `${tex(a)} + ${p(b)} = ${tex(r)}` },
    ];
  }
  const grand = abs(a) >= abs(b) ? a : b;
  return [
    { label: 'Les signes sont différents : on soustrait la plus petite valeur absolue de la plus grande.', tex: `${Math.max(abs(a), abs(b))} - ${Math.min(abs(a), abs(b))} = ${abs(r)}` },
    { label: r === 0 ? 'Les deux nombres sont opposés : leur somme est 0.' : `On garde le signe du nombre qui a la plus grande valeur absolue (${tex(grand)}) : le résultat est ${r < 0 ? 'négatif' : 'positif'}.`, tex: `${tex(a)} + ${p(b)} = ${tex(r)}` },
  ];
}
function regleProduit(a, b, op) {
  const r = op === '×' ? a * b : a / b;
  const memes = (a < 0) === (b < 0);
  return [
    { label: `On ${op === '×' ? 'multiplie' : 'divise'} les valeurs absolues.`, tex: `${abs(a)} ${OPS[op]} ${abs(b)} = ${abs(r)}` },
    { label: r === 0 ? 'Le résultat est 0 (ni positif ni négatif).' : memes ? 'Mêmes signes : le résultat est positif.' : 'Signes différents : le résultat est négatif.', tex: `${tex(a)} ${OPS[op]} ${p(b)} = ${tex(r)}` },
  ];
}
const debut = (texte) => ({ label: 'Calcul à effectuer', tex: texte });
const fin = (r) => ({ label: 'Réponse', tex: tex(r), final: true });

/* ---------- Thèmes ---------- */
function genAddition(d) {
  const [a, b] = paire(d);
  const t = `${tex(a)} + ${p(b)}`;
  return makeQ({ prompt: 'Effectue l\'addition.', tex: t, answer: new Frac(a + b), answerTex: tex(a + b), steps: [debut(t), ...regleAddition(a, b), fin(a + b)], op: { a, b, op: '+' } });
}

function genSoustraction(d) {
  let [a, b] = paire(d);
  if (d === 1 && chance(0.15)) b = 0;
  const t = `${tex(a)} - ${p(b)}`;
  const steps = [debut(t)];
  if (b !== 0) steps.push({ label: 'Soustraire un nombre, c\'est additionner son opposé.', tex: `${tex(a)} - ${p(b)} = ${tex(a)} + ${p(-b)}` });
  steps.push(...(b === 0 ? [{ label: 'Soustraire 0 ne change pas le nombre.', tex: `${tex(a)} - 0 = ${tex(a)}` }] : regleAddition(a, -b)), fin(a - b));
  return makeQ({ prompt: 'Effectue la soustraction.', tex: t, answer: new Frac(a - b), answerTex: tex(a - b), steps, op: { a, b, op: '-' } });
}

function genMult(d) {
  let a, b;
  if (d === 1) { a = randNZ(-10, 10); b = randNZ(-10, 10); }
  else if (d === 2) { a = randNZ(-20, 20); b = randNZ(-20, 20); if (chance(0.1)) b = choice([0, 1, -1]); }
  else {
    if (chance(0.5)) { // trois facteurs
      const f = [randNZ(-9, 9), randNZ(-9, 9), randNZ(-6, 6)];
      const t = `${tex(f[0])} \\times ${p(f[1])} \\times ${p(f[2])}`;
      const r1 = f[0] * f[1], r = r1 * f[2];
      const negs = f.filter((x) => x < 0).length;
      return makeQ({
        prompt: 'Effectue la multiplication.', tex: t, answer: new Frac(r), answerTex: tex(r), op: { a: f[0], b: f[1], c: f[2], op: '×' },
        steps: [debut(t), { label: 'On multiplie de gauche à droite.', tex: `${tex(f[0])} \\times ${p(f[1])} = ${tex(r1)}` }, { label: 'Puis le troisième facteur.', tex: `${tex(r1)} \\times ${p(f[2])} = ${tex(r)}` },
          { label: `Vérification du signe : ${negs} facteur${negs > 1 ? 's' : ''} négatif${negs > 1 ? 's' : ''}, un nombre ${negs % 2 ? 'impair' : 'pair'} : le produit est ${negs % 2 ? 'négatif' : 'positif'}.`, tex: tex(r) }, fin(r)],
      });
    }
    a = randNZ(-99, 99); b = randNZ(-9, 9);
    if (chance(0.5)) [a, b] = [b, a];
  }
  if (a > 0 && b > 0) (chance(0.5) ? (a = -a) : (b = -b));
  const t = `${tex(a)} \\times ${p(b)}`;
  return makeQ({ prompt: 'Effectue la multiplication.', tex: t, answer: new Frac(a * b), answerTex: tex(a * b), steps: [debut(t), ...regleProduit(a, b, '×'), fin(a * b)], op: { a, b, op: '×' } });
}

function genDiv(d) {
  let q, b;
  if (d === 1) { q = randNZ(-10, 10); b = randNZ(-10, 10, [1, -1]); }
  else if (d === 2) { q = randNZ(-25, 25); b = choice([randNZ(-12, 12, [1, -1]), randNZ(-9, 9, [1, -1]) * 10]); }
  else { q = randNZ(-40, 40); b = choice([randNZ(-25, 25, [1, -1, 0]), randNZ(-9, 9, [1, -1]) * 10, randNZ(-5, 5, [1, -1]) * 20]); if (chance(0.25)) q *= 5; }
  let a = q * b;
  if (a > 0 && b > 0) (chance(0.5) ? (a = -a, q = -q) : (b = -b, q = -q));
  const t = `${tex(a)} \\div ${p(b)}`;
  return makeQ({ prompt: 'Effectue la division.', tex: t, answer: new Frac(q), answerTex: tex(q), steps: [debut(t), ...regleProduit(a, b, '÷'), fin(q)], op: { a, b, op: '÷' } });
}

function genSigne(d) {
  const ops = d === 1 ? ['+', '-'] : d === 2 ? ['×', '÷'] : ['+', '-', '×', '÷'];
  for (;;) {
    const op = choice(ops);
    let a = entier(d === 1 ? 2 : 3), b = entier(d === 1 ? 2 : 2);
    if (a > 0 && b > 0) b = -b;
    if (op === '÷') { const q = randNZ(-60, 60); b = randNZ(-50, 50, [1, -1]); a = q * b; }
    const r = op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a / b;
    if (r === 0) continue;
    const t = `${tex(a)} ${OPS[op]} ${p(b)}`;
    const regle = op === '+' || op === '-'
      ? (op === '-' ? `Soustraire ${p(b)}, c'est additionner ${p(-b)}. ` : '') + ((a < 0) === ((op === '-' ? -b : b) < 0)
        ? 'Mêmes signes : on garde le signe commun.'
        : 'Signes différents : le signe du résultat est celui du nombre qui a la plus grande valeur absolue.')
      : (a < 0) === (b < 0) ? 'Mêmes signes : le résultat est positif.' : 'Signes différents : le résultat est négatif.';
    return makeQ({
      prompt: 'Sans calculer, détermine le signe du résultat.', tex: t, answerType: 'choice',
      choices: [{ html: '<b class="gros">+</b>&nbsp; positif' }, { html: '<b class="gros">−</b>&nbsp; négatif' }], answer: r > 0 ? 0 : 1,
      answerTex: `${r > 0 ? '\\text{positif}' : '\\text{négatif}'}\\;(${t} = ${tex(r)})`,
      steps: [debut(t), { label: regle, tex: op === '-' ? `${tex(a)} + ${p(-b)}` : t }, { label: `Le résultat est ${r > 0 ? 'positif' : 'négatif'} : en effet, ${T(`${t} = ${tex(r)}`)}.`, tex: '' }, { label: 'Réponse', tex: r > 0 ? '+' : '-', final: true }],
    });
  }
}

function genComparer(d) {
  const kind = d === 1 ? 'deux' : d === 2 ? choice(['deux', 'extreme', 'expr']) : choice(['ordre', 'ordre', 'expr']);
  if (kind === 'deux') {
    let a = entier(d === 1 ? 2 : 3), b = entier(d === 1 ? 2 : 3);
    if (chance(0.35)) b = -a;                       // opposés
    if (chance(0.3) && a > 0) a = -a;
    if (a === b) b = a + randNZ(-9, 9);
    const t = `${tex(a)} \\;\\square\\; ${tex(b)}`;
    const k = a < b ? 0 : 2;
    const regle = a < 0 && b < 0 ? 'Deux nombres négatifs : le plus grand est le plus près de zéro (la plus petite valeur absolue).'
      : 'Sur une droite numérique, le plus grand nombre est le plus à droite. Un nombre positif est plus grand qu\'un nombre négatif.';
    return makeQ({ prompt: 'Compare les nombres à l\'aide du symbole &lt; ou &gt;.', tex: t, answerType: 'choice', choices: [CMP[0], CMP[2]], answer: k === 0 ? 0 : 1,
      answerTex: `${tex(a)} ${k === 0 ? '<' : '>'} ${tex(b)}`, steps: [debut(t), { label: regle, tex: `${tex(a)} ${k === 0 ? '<' : '>'} ${tex(b)}` }, { label: 'Réponse', tex: k === 0 ? '<' : '>', final: true }] });
  }
  if (kind === 'extreme') {
    const plusPetit = chance(0.6);
    const base = -randInt(2, 90);
    let vals = [base, base - randInt(1, 30), base + randInt(1, 30) * (chance(0.5) ? 1 : -1)];
    if (chance(0.4)) vals.push(-base);
    vals = shuffle([...new Set(vals)]);
    const cible = plusPetit ? Math.min(...vals) : Math.max(...vals);
    return makeQ({ prompt: `Choisis le plus ${plusPetit ? 'petit' : 'grand'} nombre.`, answerType: 'choice', choices: vals.map((v) => ({ tex: tex(v) })), answer: vals.indexOf(cible),
      answerTex: tex(cible), steps: [{ label: 'Nombres à comparer', tex: vals.map(tex).join(' \\quad ') }, { label: 'En ordre croissant (du plus petit au plus grand) :', tex: [...vals].sort((x, y) => x - y).map(tex).join(' < ') }, { label: 'Réponse', tex: tex(cible), final: true }] });
  }
  if (kind === 'ordre') {
    const croissant = chance(0.6);
    const vals = shuffle([...new Set(Array.from({ length: 5 }, () => entier(d === 3 ? 2 : 1)))]).slice(0, 5);
    while (vals.length < 5) { const v = entier(2); if (!vals.includes(v)) vals.push(v); }
    if (!vals.some((v) => v < 0)) vals[0] = -abs(vals[0]) || -7;
    const tri = [...vals].sort((x, y) => (croissant ? x - y : y - x));
    return makeQ({ prompt: `Place les nombres en ordre <b>${croissant ? 'croissant (du plus petit au plus grand)' : 'décroissant (du plus grand au plus petit)'}</b>. Touche-les dans l'ordre.`,
      answerType: 'ordre', items: vals.map((v) => ({ tex: tex(v) })), answer: tri.map((v) => vals.indexOf(v)), sep: croissant ? '<' : '>',
      answerTex: tri.map(tex).join(croissant ? ' < ' : ' > '),
      steps: [{ label: 'Nombres à placer', tex: vals.map(tex).join(' \\quad ') }, { label: 'Les nombres négatifs sont plus petits que les positifs; parmi les négatifs, le plus petit a la plus grande valeur absolue.', tex: '' }, { label: 'Réponse', tex: tri.map(tex).join(croissant ? ' < ' : ' > '), final: true }] });
  }
  // Comparer deux expressions (exercice 3 du document)
  const gabarits = [
    () => { const a = -randInt(5, 30), b = randInt(5, 30); return [`${a} - ${b}`, `${a} + (${-b})`]; },
    () => { const a = -randInt(5, 40), b = randInt(5, 40); return [`${a} + ${b}`, `${-a} + (${-b})`]; },
    () => { const a = randInt(20, 80), b = a + randInt(1, 9); return [`${a} - ${b}`, `${b} - ${a}`]; },
    () => { const a = randInt(10, 60), b = randInt(5, 30); return [`${a} + (${-b})`, `${a} - ${b}`]; },
    () => { const a = randInt(20, 99); return [`${a} - (${-a})`, `${a} + (${-a})`]; },
    () => { const a = randInt(5, 30), b = randInt(5, 30); return [`${a} + ${b}`, `${a} - (${-b})`]; },
    () => { const a = randNZ(-12, 12), b = randNZ(-12, 12); return [`${a} × ${nb(b)}`, `${-a} × ${nb(-b)}`]; },
    () => { const a = randNZ(-9, 9), b = randNZ(-9, 9); return [`${a} × ${nb(b)}`, `${a} + ${nb(b)}`]; },
  ];
  const [g, dr] = choice(gabarits)();
  const ev = (s) => valeur(analyser(s)).toNumber(); // calcul exact (pas d'eval : politique de sécurité du contenu)
  const vg = ev(g), vd = ev(dr);
  const k = vg < vd ? 0 : vg === vd ? 1 : 2;
  const tx = (s) => s.replace(/×/g, '\\times').replace(/\((-\d+)\)/g, '\\left($1\\right)');
  const t = `${tx(g)} \\;\\square\\; ${tx(dr)}`;
  return makeQ({ prompt: 'Compare les expressions à l\'aide du symbole &lt;, = ou &gt;.', tex: t, answerType: 'choice', choices: CMP, answer: k,
    answerTex: `${tx(g)} ${CMP[k].tex} ${tx(dr)}`,
    steps: [debut(t), { label: 'On calcule chaque côté.', tex: `${tx(g)} = ${tex(vg)} \\qquad ${tx(dr)} = ${tex(vd)}` }, { label: 'On compare les résultats.', tex: `${tex(vg)} ${CMP[k].tex} ${tex(vd)}` }, { label: 'Réponse', tex: CMP[k].tex, final: true }] });
}

function genManquant(d) {
  const ops = d === 1 ? ['+', '-'] : ['+', '-', '×', '÷'];
  const op = choice(ops);
  const gauche = chance(0.5); // case vide à gauche ou à droite de l'opération
  let a, x, c;
  const E = d === 3 ? 200 : 40;
  if (op === '+' || op === '-') { a = randNZ(-E, E); x = randNZ(-E, E); c = op === '+' ? (gauche ? x + a : a + x) : (gauche ? x - a : a - x); }
  else if (op === '×') { a = randNZ(-12, 12, [1, -1]); x = randNZ(d === 3 ? -50 : -12, d === 3 ? 50 : 12); c = a * x; }
  else { // ÷
    if (gauche) { a = randNZ(-15, 15, [1, -1]); const qq = randNZ(-12, 12); x = a * qq; c = qq; }
    else { x = randNZ(-12, 12, [1, -1]); const qq = randNZ(-12, 12); a = x * qq; c = qq; }
  }
  const box = '\\square';
  const t = gauche ? `${box} ${OPS[op]} ${p(a)} = ${tex(c)}` : `${tex(a)} ${OPS[op]} ${box} = ${tex(c)}`;
  let inv;
  if (op === '+') inv = `${tex(c)} - ${p(a)}`;
  else if (op === '-') inv = gauche ? `${tex(c)} + ${p(a)}` : `${tex(a)} - ${p(c)}`;
  else if (op === '×') inv = `${tex(c)} \\div ${p(a)}`;
  else inv = gauche ? `${tex(c)} \\times ${p(a)}` : `${tex(a)} \\div ${p(c)}`;
  const verif = gauche ? `${p(x)} ${OPS[op]} ${p(a)} = ${tex(c)}` : `${tex(a)} ${OPS[op]} ${p(x)} = ${tex(c)}`;
  const regle = { '+': 'L\'opération inverse de l\'addition est la soustraction.', '-': gauche ? 'L\'opération inverse de la soustraction est l\'addition.' : 'On cherche ce qu\'il faut enlever à ' + a + ' pour obtenir ' + c + ' : on calcule la différence.', '×': 'L\'opération inverse de la multiplication est la division.', '÷': gauche ? 'L\'opération inverse de la division est la multiplication.' : 'On cherche par quoi diviser : on divise le dividende par le quotient.' }[op];
  return makeQ({ prompt: 'Trouve le nombre manquant pour que l\'égalité soit vraie.', tex: t, answer: new Frac(x), answerTex: tex(x),
    steps: [debut(t), { label: regle, tex: `${box} = ${inv}` }, { label: 'On calcule.', tex: `${box} = ${tex(x)}` }, { label: 'Vérification : on remplace la case par la réponse.', tex: `${verif} \\; \\checkmark` }, fin(x)], op: { a, c, op, gauche } });
}

export const THEMES = {
  comparer: { label: 'Comparer et ordonner des nombres entiers', gen: genComparer, revision: true },
  signe: { label: 'Prévoir le signe du résultat', gen: genSigne },
  addition: { label: 'Addition', gen: genAddition },
  soustraction: { label: 'Soustraction', gen: genSoustraction },
  mult: { label: 'Multiplication', gen: genMult },
  div: { label: 'Division', gen: genDiv },
  manquant: { label: 'Nombre manquant dans une égalité', gen: genManquant },
};
