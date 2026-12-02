/**
 * feedback.js — Rétroaction constructive (modèle de Hattie et Timperley), version CONSERVATRICE.
 *
 *  Où vais-je?          → INTENTIONS : « Je suis capable de… » affiché pendant la série (niveau de la tâche).
 *  Où en suis-je?       → diagnostiquer() : nomme l'erreur SEULEMENT si la réponse de l'élève correspond
 *                          exactement et sans ambiguïté à une erreur fréquente connue (niveau du processus).
 *                          Sinon : indice de stratégie général (INDICES), en une phrase.
 *  Quelle est la suite? → prochaineEtape() : UNE seule piste dans le bilan, avec une série ciblée de 5 questions
 *                          (niveau de l'autorégulation : l'élève sait quoi faire ensuite).
 *  Les félicitations portent sur la stratégie (« Bonne gestion des signes »), jamais sur la personne.
 *
 * Principe : mieux vaut un indice général juste qu'un diagnostic précis mais faux.
 * Les textes sont modifiables ici sans toucher au reste de l'application.
 */
import { Frac, lcm } from './math/frac.js';
import { analyser, valeurFautive } from './math/arith.js';
import { lireNombre, sansUnite } from './math/check.js';

/* ================================================================== */
/* Textes                                                              */
/* ================================================================== */

/** Intentions d'apprentissage (une par thème). */
export const INTENTIONS = {
  'm1/comparer': 'Je suis capable de comparer et d\'ordonner des nombres entiers.',
  'm1/signe': 'Je suis capable de prévoir le signe du résultat d\'une opération sur des nombres entiers.',
  'm1/addition': 'Je suis capable d\'additionner des nombres entiers.',
  'm1/soustraction': 'Je suis capable de soustraire des nombres entiers (soustraire, c\'est additionner l\'opposé).',
  'm1/mult': 'Je suis capable de multiplier des nombres entiers en appliquant la règle des signes.',
  'm1/div': 'Je suis capable de diviser des nombres entiers en appliquant la règle des signes.',
  'm1/manquant': 'Je suis capable de trouver un nombre manquant à l\'aide de l\'opération inverse.',
  'm2/represente': 'Je suis capable de nommer la fraction représentée par une figure.',
  'm2/simplifier': 'Je suis capable de simplifier une fraction pour la rendre irréductible.',
  'm2/equiv': 'Je suis capable de trouver une fraction équivalente.',
  'm2/convertir': 'Je suis capable de passer d\'une fraction impropre à un nombre fractionnaire, et inversement.',
  'm2/comparer': 'Je suis capable de comparer et d\'ordonner des fractions.',
  'm3/addsous': 'Je suis capable d\'additionner et de soustraire des fractions.',
  'm3/mixtes': 'Je suis capable d\'additionner et de soustraire des nombres fractionnaires.',
  'm3/mult': 'Je suis capable de multiplier des fractions et des nombres fractionnaires.',
  'm3/div': 'Je suis capable de diviser des fractions en multipliant par l\'inverse.',
  'm3/partie': 'Je suis capable de calculer une fraction d\'un nombre.',
  'm3/manquant': 'Je suis capable de trouver un terme manquant à l\'aide de l\'opération inverse.',
  'm3/problemes': 'Je suis capable de résoudre un problème qui demande des opérations sur les fractions.',
  'm4/naturels': 'Je suis capable de calculer une chaîne d\'opérations en respectant la priorité des opérations.',
  'm4/entiers': 'Je suis capable de calculer une chaîne d\'opérations sur des nombres entiers.',
  'm4/fractions': 'Je suis capable de calculer une chaîne d\'opérations sur des fractions.',
  'm4/parentheses': 'Je suis capable d\'utiliser les parenthèses pour changer l\'ordre des opérations.',
};

/** Indice de stratégie (une phrase) quand aucune erreur précise n'est reconnue. */
const INDICES = {
  m1: 'Commence par le signe : mêmes signes ou signes différents? Puis calcule avec les valeurs absolues.',
  'm1/comparer': 'Imagine la droite numérique : le plus grand nombre est le plus à droite. Entre deux négatifs, le plus grand est le plus près de 0.',
  'm1/soustraction': 'Transforme d\'abord la soustraction en addition de l\'opposé, puis applique la règle de l\'addition.',
  'm1/mult': 'Multiplie les valeurs absolues, puis compte les signes négatifs : un nombre pair donne +, un nombre impair donne −.',
  'm1/div': 'Divise les valeurs absolues, puis applique la règle des signes (mêmes signes : +, signes différents : −).',
  'm1/manquant': 'Utilise l\'opération inverse, puis vérifie en remplaçant la case par ta réponse.',
  m2: 'Pense aux fractions équivalentes : on multiplie ou on divise le numérateur ET le dénominateur par le même nombre.',
  'm2/represente': 'Le dénominateur est le nombre de parts égales dans un entier; le numérateur est le nombre de parts demandées.',
  'm2/convertir': 'Rappelle-toi qu\'un entier vaut dénominateur/dénominateur (ex. 1 = 4/4).',
  'm2/comparer': 'Mets les fractions sur un même dénominateur, ou compare-les à ½ et à 1.',
  m3: 'Écris d\'abord les nombres fractionnaires en fractions impropres, effectue l\'opération, puis simplifie.',
  'm3/addsous': 'Il faut un dénominateur commun avant d\'additionner ou de soustraire les numérateurs.',
  'm3/mult': 'Multiplie les numérateurs ensemble et les dénominateurs ensemble (après avoir converti les nombres fractionnaires).',
  'm3/div': 'Multiplie la première fraction par l\'inverse de la deuxième.',
  'm3/partie': 'Divise le nombre par le dénominateur, puis multiplie par le numérateur.',
  'm3/manquant': 'Utilise l\'opération inverse, puis vérifie en remplaçant la case par ta réponse.',
  'm3/problemes': 'Relis la question : que cherche-t-on? Écris le calcul avant de le faire, puis vérifie si ta réponse a du sens.',
  m4: 'Respecte l\'ordre : parenthèses, exposants, × et ÷ de gauche à droite, puis + et − de gauche à droite. Récris la chaîne après chaque étape.',
  'm4/parentheses': 'Calcule chaque possibilité : les parenthèses font passer une opération en premier.',
  ens: 'Relis bien la question et vérifie chaque étape de ton calcul.',
};
export function indiceProcessus(q) {
  if (q.theme === 'ens') return INDICES.ens;
  return INDICES[`${q.module}/${q.theme}`] || INDICES[q.module] || null;
}

/** Erreurs fréquentes : message (une phrase), série ciblée pour s'exercer et nom (espace enseignant). */
export const ERREURS = {
  signeAdd:          { msg: 'La valeur est juste, mais pas le signe. Mêmes signes : on garde le signe commun; signes différents : on garde le signe du nombre qui a la plus grande valeur absolue.', pratique: { m: 'm1', t: 'addition', d: 2 }, nom: 'le signe d\'une somme ou d\'une différence' },
  absAdditionnees:   { msg: 'Les signes sont différents : on SOUSTRAIT les valeurs absolues (on ne les additionne pas).', pratique: { m: 'm1', t: 'addition', d: 1 }, nom: 'l\'addition de nombres de signes différents' },
  absSoustraites:    { msg: 'Les deux nombres ont le même signe : on ADDITIONNE les valeurs absolues et on garde le signe commun.', pratique: { m: 'm1', t: 'addition', d: 1 }, nom: 'l\'addition de nombres de même signe' },
  moinsNegatif:      { msg: 'Soustraire un nombre négatif, c\'est additionner son opposé : 14 − (−8) = 14 + 8.', pratique: { m: 'm1', t: 'soustraction', d: 1 }, nom: 'la soustraction d\'un nombre négatif' },
  signeProduit:      { msg: 'La valeur est juste, mais pas le signe : pour × et ÷, mêmes signes → positif, signes différents → négatif.', pratique: { m: 'm1', t: 'mult', d: 1 }, nom: 'la règle des signes (× et ÷)' },
  operationInverse:  { msg: 'Pour trouver le terme manquant, utilise l\'opération INVERSE (l\'inverse de + est −, l\'inverse de × est ÷).', pratique: { m: 'm1', t: 'manquant', d: 1 }, nom: 'l\'opération inverse' },
  equivAddition:     { msg: 'Pour une fraction équivalente, on MULTIPLIE (ou on divise) le numérateur et le dénominateur par le même nombre : on n\'additionne pas.', pratique: { m: 'm2', t: 'equiv', d: 1 }, nom: 'les fractions équivalentes' },
  convEntier:        { msg: 'Pour écrire un nombre fractionnaire en fraction : on multiplie l\'entier par le dénominateur, puis on ajoute le numérateur (2 ¾ = (2 × 4 + 3)/4).', pratique: { m: 'm2', t: 'convertir', d: 2 }, nom: 'la conversion en fraction impropre' },
  convReste:         { msg: 'Dans la division, le QUOTIENT donne le nombre d\'entiers et le RESTE devient le numérateur.', pratique: { m: 'm2', t: 'convertir', d: 1 }, nom: 'la conversion en nombre fractionnaire' },
  numDenAdditionnes: { msg: 'On n\'additionne pas les dénominateurs : on cherche d\'abord un dénominateur commun, puis on additionne (ou soustrait) seulement les numérateurs.', pratique: { m: 'm3', t: 'addsous', d: 2 }, nom: 'l\'addition de fractions (dénominateurs additionnés)' },
  denAdditionnes:    { msg: 'Les dénominateurs sont déjà pareils : on additionne seulement les numérateurs, le dénominateur reste le même.', pratique: { m: 'm3', t: 'addsous', d: 1 }, nom: 'l\'addition de fractions de même dénominateur' },
  numNonConvertis:   { msg: 'Quand on change le dénominateur, il faut multiplier le numérateur par le même nombre (fractions équivalentes).', pratique: { m: 'm3', t: 'addsous', d: 2 }, nom: 'le dénominateur commun' },
  mixteEmprunt:      { msg: 'La fraction du premier nombre est plus petite : il faut « emprunter » un entier, ou écrire les deux nombres en fractions impropres.', pratique: { m: 'm3', t: 'mixtes', d: 3 }, nom: 'la soustraction de nombres fractionnaires' },
  mixteParties:      { msg: 'Pour multiplier des nombres fractionnaires, écris-les d\'abord en fractions impropres : on ne multiplie pas les entiers et les fractions séparément.', pratique: { m: 'm3', t: 'mult', d: 3 }, nom: 'la multiplication de nombres fractionnaires' },
  divInverse:        { msg: 'Diviser par une fraction, c\'est multiplier par l\'INVERSE du diviseur (on inverse seulement la 2e fraction).', pratique: { m: 'm3', t: 'div', d: 1 }, nom: 'la division de fractions' },
  partieUnitaire:    { msg: 'Tu as trouvé une seule part (le nombre divisé par le dénominateur) : multiplie-la ensuite par le numérateur.', pratique: { m: 'm3', t: 'partie', d: 2 }, nom: 'la fraction d\'un nombre' },
  gaucheDroite:      { msg: 'Les × et ÷ se font AVANT les + et −, même s\'ils sont plus loin dans la chaîne.', pratique: { m: 'm4', t: 'naturels', d: 1 }, nom: 'la priorité de × et ÷ sur + et −' },
  exposantFois:      { msg: 'Un exposant n\'est pas une multiplication par l\'exposant : 5² = 5 × 5 = 25 (et non 5 × 2).', pratique: { m: 'm4', t: 'naturels', d: 2 }, nom: 'le calcul des exposants' },
  sansParentheses:   { msg: 'On effectue d\'abord ce qui est entre parenthèses.', pratique: { m: 'm4', t: 'parentheses', d: 1 }, nom: 'les parenthèses' },
  nonSimplifiee:     { msg: 'Une réponse doit être donnée sous forme irréductible : divise le numérateur et le dénominateur par leur PGCD.', pratique: { m: 'm2', t: 'simplifier', d: 2 }, nom: 'la simplification des réponses' },
};

/** Félicitation brève centrée sur la stratégie (plutôt que sur la personne). */
const PROCESSUS = {
  m1: 'Bonne gestion des signes.',
  'm1/comparer': 'Bonne lecture de la droite numérique.',
  'm1/manquant': 'Opération inverse bien choisie.',
  m2: 'Bon raisonnement sur les fractions.',
  m3: 'Calcul bien mené, réponse irréductible.',
  'm3/problemes': 'Bonne traduction de la situation en calcul.',
  m4: 'Priorité des opérations respectée.',
  ens: 'Bon travail, étape par étape.',
};
export function felicitation(q) { return PROCESSUS[`${q.module}/${q.theme}`] || PROCESSUS[q.theme] || PROCESSUS[q.module] || null; }

/* ================================================================== */
/* Diagnostic                                                          */
/* ================================================================== */
const F = (x) => Frac.of(x);
function valeurEleve(q, input) {
  if (q.answerType === 'choice' && q.valeurChoix) { const v = q.valeurChoix[Number(input)]; return v ? { v } : null; }
  if (q.answerType !== 'nombre') return null;
  try { return lireNombre(sansUnite(input, q.unite)); } catch (e) { return null; }
}

function diagEntiers(q, v) {
  const hits = new Set();
  const { a, b, op } = q.op || {};
  if (q.theme === 'manquant' && q.op) {
    const { c } = q.op, ga = q.op.gauche;
    // L'élève a fait la même opération au lieu de l'opération inverse
    const memeOp = { '+': c + a, '-': ga ? c - a : null, '×': c * a, '÷': ga ? (a ? c / a : null) : null }[op];
    if (memeOp !== null && Number.isFinite(memeOp) && v.eq(F(memeOp)) && !v.eq(q.answer)) hits.add('operationInverse');
    return hits;
  }
  if (!q.op) return hits;
  const E = q.answer;
  if (op === '+' || op === '-') {
    const bb = op === '-' ? -b : b;          // a − b = a + (−b)
    if (!E.isZero() && v.eq(E.neg())) hits.add('signeAdd');
    if (op === '-' && b < 0 && v.eq(F(a + b))) hits.add('moinsNegatif');
    if (a !== 0 && bb !== 0) {
      const somme = Math.abs(a) + Math.abs(bb), diff = Math.abs(Math.abs(a) - Math.abs(bb));
      if ((a < 0) !== (bb < 0) && (v.eq(F(somme)) || v.eq(F(-somme)))) hits.add('absAdditionnees');
      if ((a < 0) === (bb < 0) && diff && (v.eq(F(diff)) || v.eq(F(-diff)))) hits.add('absSoustraites');
    }
    // 14 − (−8) → 6 : l'explication la plus précise est « soustraire un négatif »
    if (hits.has('moinsNegatif')) { hits.delete('absSoustraites'); hits.delete('absAdditionnees'); }
  } else if (!E.isZero() && v.eq(E.neg())) hits.add('signeProduit');
  return hits;
}

function diagFractionsBase(q, v) {
  const hits = new Set();
  if (q.equiv) {
    const { n1, d1, n2, d2, cacheNum } = q.equiv;
    const additif = cacheNum ? n1 + (d2 - d1) : d1 + (n2 - n1);
    if (additif > 0 && v.eq(F(additif)) && !v.eq(q.answer)) hits.add('equivAddition');
  }
  if (q.conv) {
    const { sens, w, n, den } = q.conv;
    if (sens === 'impropre' && (v.eq(new Frac(w + n, den)) || v.eq(new Frac(w * n + den, den)))) hits.add('convEntier');
    if (sens === 'mixte' && n > 0 && w < den && v.eq(new Frac(n * den + w, den)) && !v.eq(q.answer)) hits.add('convReste');
  }
  return hits;
}

function diagOperations(q, v) {
  const hits = new Set();
  if (q.op && q.op.a instanceof Frac) {
    const { a, b, op, ma, mb } = q.op;
    if (op === '+' || op === '-') {
      const s = op === '+' ? 1 : -1;
      if (a.d !== b.d && a.d + s * b.d > 0 && a.n + s * b.n > 0 && v.eq(new Frac(a.n + s * b.n, a.d + s * b.d))) hits.add('numDenAdditionnes');
      if (a.d === b.d && op === '+' && v.eq(new Frac(a.n + b.n, 2 * a.d))) hits.add('denAdditionnes');
      const L = lcm(a.d, b.d);
      if (a.d !== b.d && a.n + s * b.n > 0 && v.eq(new Frac(a.n + s * b.n, L))) hits.add('numNonConvertis');
      if (op === '-' && ma && mb) {
        const w1 = Math.floor(a.n / a.d), w2 = Math.floor(b.n / b.d);
        const f1 = a.sub(w1), f2 = b.sub(w2);
        if (f1.cmp(f2) < 0 && v.eq(F(w1 - w2).add(f2.sub(f1)))) hits.add('mixteEmprunt');
      }
    } else if (op === '×') {
      if (ma && mb) {
        const w1 = Math.floor(a.n / a.d), w2 = Math.floor(b.n / b.d);
        if (v.eq(F(w1 * w2).add(a.sub(w1).mul(b.sub(w2))))) hits.add('mixteParties');
      }
    } else if (op === '÷') {
      if (v.eq(a.mul(b)) && !b.eq(1)) hits.add('divInverse');
      if (!a.isZero() && v.eq(new Frac(a.d, a.n).mul(b))) hits.add('divInverse');
    }
  }
  if (q.partie && !q.partie.inverse && q.partie.num > 1 && v.eq(new Frac(q.partie.tout, q.partie.den))) hits.add('partieUnitaire');
  if (q.manquant) {
    const { a, c, op, gauche } = q.manquant;
    const memeOp = op === '+' ? c.add(a) : op === '×' ? c.mul(a) : op === '-' && gauche ? c.sub(a) : op === '÷' && gauche ? c.div(a) : null;
    if (memeOp && v.eq(memeOp) && !v.eq(q.answer)) hits.add('operationInverse');
  }
  return hits;
}

function diagChaine(q, v) {
  const hits = new Set();
  if (!q.source) return hits;
  let ast;
  try { ast = analyser(q.source); } catch (e) { return hits; }
  const vus = [];
  for (const bug of ['gaucheDroite', 'exposantFois', 'sansParentheses']) {
    const x = valeurFautive(ast, bug);
    if (x) vus.push([bug, x]);
  }
  vus.forEach(([bug, x]) => { if (v.eq(x)) hits.add(bug); });
  return hits;
}

/**
 * Diagnostique une réponse incorrecte. Renvoie { code, msg } ou null.
 * Conservateur : un seul diagnostic possible, sinon rien.
 */
export function diagnostiquer(q, input) {
  try {
    const r = valeurEleve(q, input);
    if (!r || r.v.eq(q.answerType === 'choice' ? q.valeurChoix[q.answer] : q.answer)) return null;
    const v = r.v;
    let hits = new Set();
    if (q.theme === 'ens') hits = diagChaine(q, v);
    else if (q.module === 'm1') hits = diagEntiers(q, v);
    else if (q.module === 'm2') hits = diagFractionsBase(q, v);
    else if (q.module === 'm3') hits = q.op || q.partie || q.manquant ? diagOperations(q, v) : diagChaine(q, v);
    else if (q.module === 'm4') hits = diagChaine(q, v);
    if (hits.size !== 1) return null; // ambigu ou inconnu : on n'affirme rien
    const code = [...hits][0];
    return { code, msg: ERREURS[code].msg };
  } catch (e) {
    return null;
  }
}

/** Première étape utile de la démarche (indice gradué), ou null si elle donnerait la réponse. */
export function premiereEtape(q) {
  const s = q.steps || [];
  if (s.length < 4) return null;
  const e = s[1];
  return e && !e.final ? e : null;
}

/**
 * Bilan : UNE seule prochaine étape.
 * results : [{ q, success, diag }]
 */
export function prochaineEtape(results) {
  const compte = {};
  results.forEach((r) => { if (r.diag && ERREURS[r.diag]) compte[r.diag] = (compte[r.diag] || 0) + 1; });
  const top = Object.entries(compte).sort((a, b) => b[1] - a[1])[0];
  if (top) {
    const e = ERREURS[top[0]];
    return { type: 'erreur', texte: `Ce qui t'a le plus fait trébucher : ${e.nom}${top[1] > 1 ? ` (${top[1]} fois)` : ''}.`, rappel: e.msg, pratique: e.pratique };
  }
  const echecs = {};
  results.filter((r) => !r.success).forEach((r) => { const k = `${r.q.module}/${r.q.theme}`; echecs[k] = (echecs[k] || { n: 0, q: r.q }); echecs[k].n++; });
  const pire = Object.values(echecs).sort((a, b) => b.n - a.n)[0];
  if (pire && pire.n >= 2) {
    return { type: 'theme', texte: `Le thème à revoir : ${pire.q.themeLabel.replace(/^⭐ /, '').toLowerCase()}.`, rappel: indiceProcessus(pire.q), pratique: { m: pire.q.module, t: pire.q.theme, d: pire.q.difficulty } };
  }
  const n = results.length, ok = results.filter((r) => r.success).length;
  if (n && ok / n >= 0.8) {
    const q = results[results.length - 1].q;
    const intention = INTENTIONS[`${q.module}/${q.theme}`];
    return { type: 'reussite', texte: intention ? `Bravo : ${intention.charAt(0).toLowerCase()}${intention.slice(1)}` : 'Très bonne série!', rappel: 'Prochain défi : essaie la difficulté suivante ou le défi mixte.' };
  }
  return null;
}
