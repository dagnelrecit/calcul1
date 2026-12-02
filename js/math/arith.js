/**
 * arith.js — Moteur arithmétique de Calcul¹ (nombres entiers, fractions, nombres fractionnaires, chaînes d'opérations).
 *  1. analyser()      : texte → arbre (AST), en gardant l'écriture (fraction 4/16 non réduite, nombre fractionnaire 2 3/4…)
 *  2. valeur()        : calcul exact (classe Frac : aucune erreur d'arrondi)
 *  3. versLatex()     : affichage tel qu'écrit (les nombres négatifs placés à droite d'une opération sont entre parenthèses)
 *  4. demarche()      : démarche d'une chaîne d'opérations, UNE opération par étape, selon la priorité des opérations
 *  5. detailOperation(): calcul détaillé d'une opération (dénominateur commun, inverse du diviseur…)
 *
 * Syntaxe acceptée (élèves et enseignants) :
 *   −  -  –      moins          ×  *  x  ·   multiplier       ÷  :   diviser
 *   3/4          fraction       2 3/4         nombre fractionnaire (un espace entre l'entier et la fraction)
 *   ^2  ²  ³     exposant       ( ) [ ]       parenthèses       2,5  2.5     nombre décimal
 */
import { Frac, gcd, lcm, texValeur, enFractionnaire } from './frac.js';

export class ErreurSaisie extends Error {}

/* ------------------------------------------------------------------ */
/* 1. Analyse                                                          */
/* ------------------------------------------------------------------ */
const EXPOSANTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

export function normaliser(s) {
  return String(s ?? '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => EXPOSANTS[c]).join(''))
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/[×·•∙✕✖⋅*xX]/g, '×')
    .replace(/[:∶]/g, '÷')
    .replace(/[⁄∕]/g, '/')
    .replace(/[[{]/g, '(').replace(/[\]}]/g, ')')
    .replace(/ | /g, ' ');
}

function lexer(src) {
  const s = normaliser(src);
  const out = [];
  let i = 0;
  const espaces = () => { while (s[i] === ' ' || s[i] === '\t') i++; };
  const entier = () => { const d = i; while (/[0-9]/.test(s[i] || '')) i++; return s.slice(d, i); };
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\t' || c === '\n') { i++; continue; }
    if (/[0-9]/.test(c)) {
      const precedent = out[out.length - 1];
      const apresExposant = precedent && precedent.k === 'op' && precedent.v === '^';
      const a = entier();
      // Nombre décimal (virgule ou point)
      if ((s[i] === ',' || s[i] === '.') && /[0-9]/.test(s[i + 1] || '')) {
        i++;
        const b = entier();
        out.push({ k: 'num', node: { t: 'num', v: Frac.fromDecimalString(`${a}.${b}`), forme: 'dec', raw: `${a},${b}` } });
        continue;
      }
      if (!apresExposant) {
        // Nombre fractionnaire : « 2 3/4 » (entier, espace, fraction)
        const sauve = i;
        if (s[i] === ' ') {
          espaces();
          if (/[0-9]/.test(s[i] || '')) {
            const n = entier();
            espaces();
            if (s[i] === '/') {
              i++; espaces();
              const d = entier();
              if (d && s[i] !== ',' && s[i] !== '.') {
                if (Number(d) === 0) throw new ErreurSaisie('Le dénominateur ne peut pas être 0.');
                const w = Number(a), nn = Number(n), dd = Number(d);
                out.push({ k: 'num', node: { t: 'num', v: new Frac(w * dd + nn, dd), forme: 'mixte', w, n: nn, d: dd } });
                continue;
              }
            }
          }
          i = sauve;
        }
        // Fraction : « 3/4 »
        const sauve2 = i;
        espaces();
        if (s[i] === '/') {
          i++; espaces();
          if (/[0-9]/.test(s[i] || '')) {
            const d = entier();
            if (s[i] !== ',' && s[i] !== '.' && s[i] !== '^') {
              if (Number(d) === 0) throw new ErreurSaisie('Le dénominateur ne peut pas être 0.');
              out.push({ k: 'num', node: { t: 'num', v: new Frac(Number(a), Number(d)), forme: 'frac', n: Number(a), d: Number(d) } });
              continue;
            }
          }
        }
        i = sauve2;
      }
      out.push({ k: 'num', node: { t: 'num', v: new Frac(Number(a)), forme: 'int' } });
      continue;
    }
    if ('+-×÷/^'.includes(c)) { out.push({ k: 'op', v: c }); i++; continue; }
    if (c === '(' || c === ')') { out.push({ k: c }); i++; continue; }
    if (c === ',' || c === '.') throw new ErreurSaisie('Virgule mal placée : écris le nombre décimal en entier (ex. 2,5).');
    if (c === '=') throw new ErreurSaisie('Écris seulement ta réponse (sans le signe =).');
    throw new ErreurSaisie(`Caractère non reconnu : « ${c} »`);
  }
  return out;
}

/** Texte → arbre. Lance ErreurSaisie si l'écriture est illisible. */
export function analyser(src) {
  const toks = lexer(src);
  if (!toks.length) throw new ErreurSaisie('Écris ta réponse.');
  let p = 0;
  const voir = () => toks[p];
  const estOp = (v) => voir() && voir().k === 'op' && v.includes(voir().v);
  function expression() {
    let a = terme();
    while (estOp('+-')) { const op = toks[p++].v; a = { t: 'bin', op, a, b: terme() }; }
    return a;
  }
  function terme() {
    let a = unaire();
    for (;;) {
      if (estOp('×÷/')) { const op = toks[p++].v; a = { t: 'bin', op, a, b: unaire() }; continue; }
      // Multiplication sous-entendue : 3(4 + 2), (2)(5)
      if (voir() && (voir().k === '(' || (voir().k === 'num' && toks[p - 1] && toks[p - 1].k === ')'))) { a = { t: 'bin', op: '×', a, b: unaire(), implicite: true }; continue; }
      return a;
    }
  }
  function unaire() {
    if (estOp('-')) { p++; return { t: 'neg', a: unaire() }; }
    if (estOp('+')) { p++; return unaire(); }
    return puissance();
  }
  function puissance() {
    const base = primaire();
    if (estOp('^')) {
      p++;
      const t = toks[p];
      if (!t || t.k !== 'num' || t.node.forme !== 'int') throw new ErreurSaisie('L\'exposant doit être un nombre entier positif.');
      p++;
      const e = t.node.v.n;
      if (e > 12) throw new ErreurSaisie('Exposant trop grand.');
      return { t: 'pow', a: base, e };
    }
    return base;
  }
  function primaire() {
    const t = toks[p];
    if (!t) throw new ErreurSaisie('Il manque un nombre à la fin.');
    if (t.k === 'num') { p++; return t.node; }
    if (t.k === '(') {
      p++;
      const a = expression();
      if (!voir() || voir().k !== ')') throw new ErreurSaisie('Il manque une parenthèse fermante « ) ».');
      p++;
      return { t: 'par', a };
    }
    if (t.k === ')') throw new ErreurSaisie('Parenthèse fermante « ) » de trop.');
    throw new ErreurSaisie(`Opération incomplète près de « ${t.v} ».`);
  }
  const arbre = expression();
  if (p < toks.length) throw new ErreurSaisie(toks[p].k === ')' ? 'Parenthèse fermante « ) » de trop.' : 'Écriture incomplète ou mal formée.');
  return arbre;
}
export function essayerAnalyse(src) { try { return { ast: analyser(src) }; } catch (e) { return { erreur: e.message }; } }

/* ------------------------------------------------------------------ */
/* 2. Calcul exact                                                     */
/* ------------------------------------------------------------------ */
export function appliquer(op, x, y) {
  switch (op) {
    case '+': return x.add(y);
    case '-': return x.sub(y);
    case '×': return x.mul(y);
    case '÷': case '/':
      if (y.isZero()) throw new ErreurSaisie('Division par zéro.');
      return x.div(y);
    default: throw new Error('Opération inconnue ' + op);
  }
}
export function valeur(n) {
  switch (n.t) {
    case 'num': return n.v;
    case 'neg': return valeur(n.a).neg();
    case 'par': return valeur(n.a);
    case 'pow': return valeur(n.a).pow(n.e);
    case 'bin': return appliquer(n.op, valeur(n.a), valeur(n.b));
    default: throw new Error('Nœud inconnu');
  }
}
/** Nombre d'opérations (pour doser la difficulté). */
export function nbOperations(n) {
  if (n.t === 'num') return 0;
  if (n.t === 'neg' || n.t === 'par') return nbOperations(n.a);
  if (n.t === 'pow') return 1 + nbOperations(n.a);
  return 1 + nbOperations(n.a) + nbOperations(n.b);
}
/** Plus grande valeur absolue rencontrée dans les calculs intermédiaires (pour éviter les nombres énormes). */
export function maxIntermediaire(n) {
  let m = 0;
  const voir = (x) => { const v = valeur(x); m = Math.max(m, Math.abs(v.n), v.d); };
  (function parcours(x) { voir(x); if (x.a) parcours(x.a); if (x.b) parcours(x.b); })(n);
  return m;
}

/* ------------------------------------------------------------------ */
/* 3. Affichage LaTeX                                                  */
/* ------------------------------------------------------------------ */
export const COULEUR = '#db2777';
const OPS = { '+': '+', '-': '-', '×': '\\times', '÷': '\\div' };

function texNum(n) {
  const neg = n.v.isNeg() ? '-' : '';
  switch (n.forme) {
    case 'int': case 'calc-int': return String(n.v.n);
    case 'dec': return neg + String(n.raw || n.v.toDecimalString()).replace('-', '').replace(',', '{,}');
    case 'frac': return `${neg}\\frac{${Math.abs(n.n)}}{${n.d}}`;
    case 'mixte': return `${neg}${n.w}\\frac{${n.n}}{${n.d}}`;
    default: return texValeur(n.v);
  }
}
const estNegatif = (n) => (n.t === 'num' && n.v.isNeg()) || n.t === 'neg';
const estAtome = (n) => n.t === 'num';
const entre = (s) => `\\left(${s}\\right)`;

/**
 * Règle d'écriture : un nombre négatif qui n'est pas au début de l'expression (ou d'une parenthèse)
 * est placé entre parenthèses : 14 − (−8), −103 × (−5), 3 + (−2)².
 * @param n      arbre
 * @param opts   { marque: nœud à colorer }
 * @param debut  vrai si le nœud est au début de l'expression ou d'une parenthèse
 */
export function versLatex(n, opts = {}, debut = true) {
  const T = (x, d) => versLatex(x, opts, d);
  let s;
  switch (n.t) {
    case 'num': s = texNum(n); if (!debut && n.v.isNeg()) s = entre(s); break;
    case 'par': s = entre(T(n.a, true)); break;
    case 'neg': s = '-' + (estNegatif(n.a) || n.a.t === 'bin' ? entre(T(n.a, true)) : T(n.a, false)); if (!debut) s = entre(s); break;
    case 'pow': {
      const b = n.a;
      const simple = b.t === 'num' && !b.v.isNeg() && (b.forme === 'int' || (b.v.isInt() && b.forme !== 'frac' && b.forme !== 'mixte'));
      s = `${simple || b.t === 'par' ? T(b, true) : entre(T(b, true))}^{${n.e}}`;
      break;
    }
    case 'bin': {
      if (n.op === '/') { s = `\\frac{${T(sansPar(n.a), true)}}{${T(sansPar(n.b), true)}}`; break; }
      s = `${T(n.a, debut)} ${OPS[n.op]} ${T(n.b, false)}`;
      break;
    }
    default: s = '?';
  }
  return opts.marque === n ? `\\textcolor{${COULEUR}}{${s}}` : s;
}
const sansPar = (n) => (n.t === 'par' ? n.a : n);

/** Texte lisible (CSV, espace enseignant) à partir d'un arbre (même règle pour les négatifs). */
export function versTexte(n, debut = true) {
  const T = versTexte;
  switch (n.t) {
    case 'num': {
      const neg = n.v.isNeg() ? '-' : '';
      let s;
      if (n.forme === 'frac') s = `${neg}${Math.abs(n.n)}/${n.d}`;
      else if (n.forme === 'mixte') s = `${neg}${n.w} ${n.n}/${n.d}`;
      else if (n.forme === 'dec') s = neg + String(n.raw || n.v.toDecimalString()).replace('-', '');
      else s = n.v.isInt() ? String(n.v.n) : `${n.v.n}/${n.v.d}`;
      return !debut && neg ? `(${s})` : s;
    }
    case 'par': return `(${T(n.a, true)})`;
    case 'neg': { const s = `-${estNegatif(n.a) || n.a.t === 'bin' ? `(${T(n.a, true)})` : T(n.a, false)}`; return debut ? s : `(${s})`; }
    case 'pow': return `${n.a.t === 'num' && n.a.forme === 'int' && !n.a.v.isNeg() ? T(n.a) : n.a.t === 'par' ? T(n.a) : `(${T(n.a, true)})`}^${n.e}`;
    case 'bin': return `${T(n.a, debut)} ${n.op === '-' ? '−' : n.op} ${T(n.b, false)}`;
    default: return '?';
  }
}

/* ------------------------------------------------------------------ */
/* 4. Démarche d'une chaîne d'opérations                               */
/* ------------------------------------------------------------------ */
const NOMS = { '+': 'addition', '-': 'soustraction', '×': 'multiplication', '÷': 'division', '/': 'division' };
const numCalc = (v) => ({ t: 'num', v, forme: 'calc' });

/** Replie −(nombre) et (nombre) : utilisé après chaque calcul. */
function replier(n) {
  switch (n.t) {
    case 'num': return n;
    case 'neg': { const a = replier(n.a); return a.t === 'num' ? numCalc(a.v.neg()) : { t: 'neg', a }; }
    case 'par': { const a = replier(n.a); return a.t === 'num' && a.forme === 'calc' ? a : { t: 'par', a }; }
    case 'pow': return { ...n, a: replier(n.a) };
    case 'bin': return { ...n, a: replier(n.a), b: replier(n.b) };
    default: return n;
  }
}
const atomeOuPar = (n) => estAtome(n) || (n.t === 'par' && estAtome(n.a)) || (n.t === 'neg' && atomeOuPar(n.a));
const atomeNum = (n) => (n.t === 'num' ? n : n.t === 'par' ? atomeNum(n.a) : null);
const valeurAtome = (n) => (n.t === 'num' ? n.v : n.t === 'par' ? valeurAtome(n.a) : valeurAtome(n.a).neg());

/** Premier nœud (ordre préfixe, de gauche à droite) qui satisfait pred. */
function premier(n, pred) {
  if (pred(n)) return n;
  for (const k of ['a', 'b']) if (n[k]) { const r = premier(n[k], pred); if (r) return r; }
  return null;
}
/** Opération à effectuer maintenant, selon la priorité des opérations. Renvoie { noeud, etape } ou null. */
function prochaine(n, dansPar = false) {
  // 1) Parenthèses (les plus intérieures d'abord) — un nombre seul entre parenthèses n'est pas une opération
  const p = premier(n, (x) => x.t === 'par' && !atomeOuPar(x.a));
  if (p) return prochaine(p.a, true);
  // 2) Exposants
  const w = premier(n, (x) => x.t === 'pow' && atomeOuPar(x.a));
  if (w) return { noeud: w, type: 'pow', dansPar };
  // 3) Multiplications et divisions, de gauche à droite
  const m = premier(n, (x) => x.t === 'bin' && '×÷/'.includes(x.op) && atomeOuPar(x.a) && atomeOuPar(x.b));
  if (m) return { noeud: m, type: 'mul', dansPar };
  // 4) Additions et soustractions, de gauche à droite
  const a = premier(n, (x) => x.t === 'bin' && '+-'.includes(x.op) && atomeOuPar(x.a) && atomeOuPar(x.b));
  if (a) return { noeud: a, type: 'add', dansPar };
  return null;
}
function remplacer(n, cible, nouveau) {
  if (n === cible) return nouveau;
  const r = { ...n };
  if (n.a) r.a = remplacer(n.a, cible, nouveau);
  if (n.b) r.b = remplacer(n.b, cible, nouveau);
  return r;
}

/**
 * Démarche complète : [{ label, tex, note?, final? }], une opération par étape.
 * L'étiquette nomme l'opération et la règle de priorité; le LaTeX montre la chaîne avec le résultat en couleur.
 */
export function demarche(ast, { titre = 'Chaîne d\'opérations' } = {}) {
  const steps = [{ label: titre, tex: versLatex(ast) }];
  let cur = replierPourCalcul(ast);
  let garde = 0;
  while (cur.t !== 'num' && garde++ < 40) {
    const nx = prochaine(cur);
    if (!nx) break;
    const x = nx.noeud;
    let res, detail, label;
    if (nx.type === 'pow') {
      const b = valeurAtome(x.a);
      res = b.pow(x.e);
      const bt = texAtome(b, true);
      detail = `${bt}^{${x.e}} = ${x.e === 0 ? '1' : Array(x.e).fill(bt).join(' \\times ')} = ${texValeur(res)}`;
      label = nx.dansPar ? 'Parenthèses — exposant : ' : 'Exposant : ';
    } else {
      const a = valeurAtome(x.a), b = valeurAtome(x.b);
      res = appliquer(x.op, a, b);
      detail = detailOperation(a, x.op, b);
      // Nombre fractionnaire : on montre d'abord sa conversion en fraction impropre
      const na = atomeNum(x.a), nb = atomeNum(x.b);
      if ((na && na.forme === 'mixte') || (nb && nb.forme === 'mixte')) {
        const ta = na ? versLatex(na) : texValeur(a), tb = nb ? versLatex(nb, {}, false) : texAtome(b);
        detail = `${ta} ${OPS[x.op] || '\\div'} ${tb} = ${detail}`;
      }
      const nom = NOMS[x.op];
      const Nom = nom.charAt(0).toUpperCase() + nom.slice(1);
      label = nx.dansPar ? `Parenthèses — ${nom} : ` : nx.type === 'mul' ? `${Nom} (× et ÷ de gauche à droite) : ` : `${Nom} (+ et − de gauche à droite) : `;
    }
    const nouveau = numCalc(res);
    cur = replier(remplacer(cur, x, nouveau));
    steps.push({ label: `${label}\\(${detail}\\)`, tex: versLatex(cur, { marque: trouverValeur(cur, nouveau) }) });
  }
  const v = valeur(ast);
  steps.push({ label: 'Réponse', tex: texReponseChaine(v), final: true });
  return { steps, valeur: v };
}
/** Avant de calculer : on garde l'écriture des nombres, mais −(nombre) devient un nombre négatif. */
function replierPourCalcul(n) {
  switch (n.t) {
    case 'neg': { const a = replierPourCalcul(n.a); return a.t === 'num' ? { ...a, v: a.v.neg() } : { t: 'neg', a }; }
    case 'par': case 'pow': return { ...n, a: replierPourCalcul(n.a) };
    case 'bin': return { ...n, a: replierPourCalcul(n.a), b: replierPourCalcul(n.b) };
    default: return n;
  }
}
function trouverValeur(n, cible) { return premier(n, (x) => x === cible) || null; }
function texReponseChaine(v) {
  const m = enFractionnaire(v);
  return !v.isInt() && m.w > 0 ? `${texValeur(v)} = ${texValeur(v, 'mixte')}` : texValeur(v);
}
/** LaTeX d'une valeur utilisée comme opérande (parenthèses autour d'un négatif à droite, ou d'une fraction en base d'exposant). */
export function texAtome(v, base = false) {
  const t = texValeur(v);
  if (v.isNeg()) return entre(t);
  if (base && !v.isInt()) return entre(t);
  return t;
}

/* ------------------------------------------------------------------ */
/* 5. Calcul détaillé d'une opération (une ligne LaTeX)                 */
/* ------------------------------------------------------------------ */
/**
 * Ex. : 3/4 + 1/6 = 9/12 + 2/12 = 11/12 ; 2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6 ; −6 × 4 = −24
 */
export function detailOperation(a, op, b) {
  a = Frac.of(a); b = Frac.of(b);
  const r = appliquer(op, a, b);
  const A = texValeur(a), B = texAtome(b);
  const opTex = OPS[op] || '\\div';
  if (a.isInt() && b.isInt() && (op !== '÷' && op !== '/' || r.isInt())) return `${A} ${opTex} ${B} = ${texValeur(r)}`;
  const parts = [`${A} ${opTex} ${B}`];
  if (op === '+' || op === '-') {
    if (a.d !== b.d) {
      const L = lcm(a.d, b.d);
      parts.push(`\\frac{${a.n * (L / a.d)}}{${L}} ${opTex} ${b.isNeg() ? entre(`\\frac{${b.n * (L / b.d)}}{${L}}`) : `\\frac{${b.n * (L / b.d)}}{${L}}`}`);
      const brut = op === '+' ? a.n * (L / a.d) + b.n * (L / b.d) : a.n * (L / a.d) - b.n * (L / b.d);
      parts.push(fracBrute(brut, L));
    } else {
      parts.push(fracBrute(op === '+' ? a.n + b.n : a.n - b.n, a.d));
    }
  } else if (op === '×') {
    parts.push(fracBrute(a.n * b.n, a.d * b.d, `${par(a.n)} \\times ${par(b.n)}`, `${a.d} \\times ${b.d}`));
    parts.push(fracBrute(a.n * b.n, a.d * b.d));
  } else {
    if (b.isZero()) throw new ErreurSaisie('Division par zéro.');
    const inv = new Frac(b.d, b.n);
    parts.push(`${A} \\times ${texAtome(inv)}`);
    parts.push(fracBrute(a.n * inv.n, a.d * inv.d));
  }
  const fin = texValeur(r);
  if (parts[parts.length - 1] !== fin) parts.push(fin);
  return dedoublonner(parts).join(' = ');
}
const par = (x) => (x < 0 ? `(${x})` : String(x));
function fracBrute(n, d, nt, dt) {
  if (nt) return `\\frac{${nt}}{${dt}}`;
  if (d === 1) return String(n);
  return `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
}
function dedoublonner(parts) { return parts.filter((p, i) => i === 0 || p !== parts[i - 1]); }

/* ------------------------------------------------------------------ */
/* 6. Calculs « fautifs » (erreurs typiques) pour la rétroaction        */
/* ------------------------------------------------------------------ */
/**
 * Valeur obtenue avec une erreur typique, ou null si l'erreur ne change rien / ne s'applique pas.
 *  'gaucheDroite'    : toutes les opérations de gauche à droite (priorité de × et ÷ ignorée)
 *  'exposantFois'    : a² calculé comme a × 2
 *  'sansParentheses' : parenthèses ignorées
 */
export function valeurFautive(ast, bug) {
  try {
    const v = evalBug(ast, bug);
    return v && !v.eq(valeur(ast)) ? v : null;
  } catch (e) { return null; }
}
function evalBug(n, bug) {
  switch (n.t) {
    case 'num': return n.v;
    case 'neg': return evalBug(n.a, bug).neg();
    case 'par': return bug === 'sansParentheses' ? null : evalBug(n.a, bug);
    case 'pow': { const b = evalBug(n.a, bug); return bug === 'exposantFois' ? b.mul(n.e) : b.pow(n.e); }
    case 'bin': {
      if (n.op === '/') return appliquer('/', evalBug(n.a, bug), evalBug(n.b, bug));
      // On aplatit la chaîne : opérandes et opérations dans l'ordre d'écriture
      const vals = [], ops = [];
      const aplatir = (x) => {
        if (x.t === 'bin' && x.op !== '/') { aplatir(x.a); ops.push(x.op); aplatir(x.b); return; }
        if (bug === 'sansParentheses' && x.t === 'par') { aplatir(x.a); return; }
        vals.push(evalBug(x, bug));
      };
      aplatir(n);
      if (vals.some((v) => v === null)) return null;
      if (bug === 'gaucheDroite') return ops.reduce((acc, op, i) => appliquer(op, acc, vals[i + 1]), vals[0]);
      // Priorité habituelle : × et ÷ d'abord, puis + et −
      const v2 = [vals[0]], o2 = [];
      ops.forEach((op, i) => { if (op === '×' || op === '÷') v2.push(appliquer(op, v2.pop(), vals[i + 1])); else { o2.push(op); v2.push(vals[i + 1]); } });
      return o2.reduce((acc, op, i) => appliquer(op, acc, v2[i + 1]), v2[0]);
    }
    default: return null;
  }
}

/** Fraction irréductible? (n et d premiers entre eux) */
export const irreductible = (n, d) => gcd(n, d) === 1;
export { Frac, texValeur };
