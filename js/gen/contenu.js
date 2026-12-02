/**
 * contenu.js — Questions ajoutées par l'enseignant dans l'espace enseignant (onglet « ✏️ Mon contenu »).
 * Elles apparaissent aux élèves de ses groupes dans le thème « ⭐ Questions de mon enseignant·e » du module choisi
 * (et peuvent faire partie d'un minitest).
 *
 * Trois types :
 *  - calcul  : une expression (ex. « 3/4 + 2 1/3 », « -450 ÷ 50 + (-103) × (-5) ») : réponse et démarche calculées par l'application;
 *  - reponse : un énoncé (ex. un problème) et la réponse attendue (nombre, fraction ou nombre fractionnaire);
 *  - choix   : un énoncé et 2 à 4 choix de réponses, dont un seul est bon.
 * Sécurité : le texte de l'enseignant est toujours affiché comme du texte (jamais comme du HTML).
 * Les passages entre crochets [ … ] sont affichés en notation mathématique : « Calcule [3/4] de 96 ».
 */
import { analyser, valeur, versLatex, demarche } from '../math/arith.js';
import { lireNombre } from '../math/check.js';
import { texReponse, Frac } from '../math/frac.js';
import { makeQ, shuffle } from './util.js';

let CONTENU = [];
export const ID_THEME = 'ens';
export const LABEL_THEME = '⭐ Questions de mon enseignant·e';
export const NIVEAUX_CONTENU = { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' };

const echapper = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Texte de l'enseignant → HTML sûr; [expression] → notation mathématique. */
export function texteSur(s) {
  return echapper(s).replace(/\[([^\]\n]{1,80})\]/g, (m, x) => {
    try { return `\\(${versLatex(analyser(x.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')))}\\)`; } catch (e) { return m; }
  }).replace(/\n/g, '<br>');
}

/** Valide un élément de contenu. Renvoie { ok: true, item } ou { ok: false, raison }. */
export function validerItem(it) {
  if (!it || typeof it !== 'object') return { ok: false, raison: 'élément vide' };
  const type = it.type;
  const enonce = String(it.enonce || '').trim().slice(0, 600);
  const item = { id: String(it.id || ''), module: String(it.module || ''), type, enonce, expression: String(it.expression || '').trim().slice(0, 200), reponse: String(it.reponse || '').trim().slice(0, 60),
    choix: (Array.isArray(it.choix) ? it.choix : []).map((c) => String(c || '').trim().slice(0, 120)).filter(Boolean).slice(0, 4), bonne: Number(it.bonne) || 0,
    explication: String(it.explication || '').trim().slice(0, 600), niveau: [1, 2, 3].includes(Number(it.niveau)) ? Number(it.niveau) : 2, actif: it.actif !== false };
  if (!/^m[1-4]$/.test(item.module)) return { ok: false, raison: 'module invalide' };
  if (type === 'calcul') {
    if (!item.expression) return { ok: false, raison: 'il faut une expression à calculer' };
    try { valeur(analyser(item.expression)); } catch (e) { return { ok: false, raison: `expression illisible : ${e.message}` }; }
    return { ok: true, item };
  }
  if (type === 'reponse') {
    if (!item.enonce) return { ok: false, raison: 'il faut un énoncé' };
    if (!item.reponse && !item.expression) return { ok: false, raison: 'il faut la réponse attendue' };
    try { if (item.reponse) lireNombre(item.reponse); else valeur(analyser(item.expression)); } catch (e) { return { ok: false, raison: `réponse illisible : ${e.message}` }; }
    return { ok: true, item };
  }
  if (type === 'choix') {
    if (!item.enonce) return { ok: false, raison: 'il faut un énoncé' };
    if (item.choix.length < 2) return { ok: false, raison: 'il faut au moins 2 choix' };
    if (item.bonne < 0 || item.bonne >= item.choix.length) return { ok: false, raison: 'indique le bon choix' };
    return { ok: true, item };
  }
  return { ok: false, raison: 'type inconnu' };
}

/** Contenu reçu du serveur (ou de l'appareil, en mode local) : seulement les éléments valides et actifs. */
export function definirContenu(liste) {
  CONTENU = (Array.isArray(liste) ? liste : []).map(validerItem).filter((r) => r.ok && r.item.actif).map((r) => r.item);
  Object.keys(sacs).forEach((k) => delete sacs[k]);
}
export const contenuDe = (moduleId) => CONTENU.filter((it) => it.module === moduleId);
export const aDuContenu = (moduleId) => contenuDe(moduleId).length > 0;

/** Transforme un élément en question. */
export function questionDepuisItem(it) {
  if (it.type === 'calcul') {
    const ast = analyser(it.expression);
    const { steps, valeur: v } = demarche(ast, { titre: 'Calcul à effectuer' });
    if (it.explication) steps.splice(steps.length - 1, 0, { label: texteSur(it.explication), tex: '' });
    return makeQ({ prompt: it.enonce ? texteSur(it.enonce) : 'Calcule. Donne ta réponse sous forme irréductible.', tex: versLatex(ast), answer: v, answerTex: texReponse(v), steps, source: it.expression, contenuId: it.id });
  }
  if (it.type === 'reponse') {
    let v, ast = null;
    if (it.reponse) v = lireNombre(it.reponse).v; else { ast = analyser(it.expression); v = valeur(ast); }
    if (it.expression && !ast) { try { ast = analyser(it.expression); } catch (e) { ast = null; } }
    const steps = [{ label: 'Question', tex: ast ? versLatex(ast) : '' }];
    if (it.explication) steps.push({ label: texteSur(it.explication), tex: '' });
    if (ast && !it.explication) { try { if (valeur(ast).eq(v)) steps.push(...demarche(ast).steps.slice(1, -1)); } catch (e) { /* rien */ } }
    steps.push({ label: 'Réponse', tex: texReponse(v), final: true });
    return makeQ({ prompt: texteSur(it.enonce), tex: ast ? versLatex(ast) : '', answer: v, answerTex: texReponse(v), steps, contenuId: it.id, forme: 'libre' });
  }
  // Choix de réponses (l'ordre est mélangé)
  const ordre = shuffle(it.choix.map((_, i) => i));
  return makeQ({ prompt: texteSur(it.enonce), answerType: 'choice', choices: ordre.map((i) => ({ html: texteSur(it.choix[i]) })), answer: ordre.indexOf(it.bonne),
    answerTex: '', answerHtml: texteSur(it.choix[it.bonne]), steps: [...(it.explication ? [{ label: texteSur(it.explication), tex: '' }] : []), { label: `Réponse : ${texteSur(it.choix[it.bonne])}`, tex: '', final: true }], contenuId: it.id });
}

/** Pige une question du module (niveau visé si possible, sans répétition tant que la liste n'est pas épuisée). */
const sacs = {};
export function viderSacsContenu() { Object.keys(sacs).forEach((k) => delete sacs[k]); }
export function genContenu(moduleId, d) {
  const tous = contenuDe(moduleId);
  if (!tous.length) throw new Error('Aucune question de l\'enseignant pour ce module.');
  const auNiveau = tous.filter((it) => it.niveau === d);
  const liste = auNiveau.length ? auNiveau : tous;
  const cle = `${moduleId}/${auNiveau.length ? d : 'tout'}`;
  if (!sacs[cle] || !sacs[cle].length) sacs[cle] = shuffle([...liste]);
  return questionDepuisItem(sacs[cle].pop());
}
export { Frac };
