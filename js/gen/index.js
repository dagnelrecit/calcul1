/**
 * Registre des modules et thèmes. Point d'entrée unique pour générer une question.
 */
import { THEMES as M1 } from './m1-entiers.js';
import { THEMES as M2 } from './m2-fractions.js';
import { THEMES as M3, viderSacsProblemes } from './m3-operations.js';
import { THEMES as M4, viderSacsChaines } from './m4-chaines.js';
import { ID_THEME, LABEL_THEME, aDuContenu, genContenu, viderSacsContenu } from './contenu.js';
import { choice } from './util.js';

export const MODULES = [
  { id: 'm1', num: 1, titre: 'Les nombres entiers', resume: 'Comparer, prévoir le signe, les 4 opérations, nombre manquant', themes: M1, couleur: 'var(--m1)' },
  { id: 'm2', num: 2, titre: 'Les fractions : sens et écritures', resume: 'Révision : représenter, simplifier, fractions équivalentes, comparer', themes: M2, couleur: 'var(--m2)' },
  { id: 'm3', num: 3, titre: 'Opérations sur les fractions', resume: '+, −, ×, ÷, nombres fractionnaires, fraction d\'un nombre, problèmes', themes: M3, couleur: 'var(--m3)' },
  { id: 'm4', num: 4, titre: 'Chaînes d\'opérations', resume: 'Priorité des opérations, exposants, entiers et fractions', themes: M4, couleur: 'var(--m4)' },
];
export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));

/** Thèmes d'un module, avec « Questions de mon enseignant·e » s'il y en a pour ce module. */
export function themesDe(moduleId, { avecContenu = true } = {}) {
  const ids = Object.keys(MODULE_BY_ID[moduleId]?.themes || {});
  return avecContenu && aDuContenu(moduleId) ? [...ids, ID_THEME] : ids;
}
export function themeLabel(moduleId, themeId) {
  if (themeId === ID_THEME) return LABEL_THEME;
  return MODULE_BY_ID[moduleId]?.themes[themeId]?.label || themeId;
}

/** Vide les tirages « sans répétition » (le minitest regénère ainsi exactement les mêmes questions). */
export function viderSacs() { viderSacsProblemes(); viderSacsChaines(); viderSacsContenu(); }

/**
 * Génère une question.
 * @param {string} moduleId
 * @param {string} themeId
 * @param {number} difficulty 1 à 3
 */
export function generate(moduleId, themeId, difficulty = 2) {
  const mod = MODULE_BY_ID[moduleId];
  const gen = themeId === ID_THEME ? (d) => genContenu(moduleId, d) : mod.themes[themeId].gen;
  let derniere;
  for (let i = 0; i < 10; i++) {
    try {
      const q = gen(difficulty);
      return { ...q, module: moduleId, theme: themeId, themeLabel: themeLabel(moduleId, themeId), difficulty, uid: Math.random().toString(36).slice(2) };
    } catch (e) {
      derniere = e;
      if (themeId === ID_THEME) break;
      console.warn('Générateur : nouvel essai', moduleId, themeId, e);
    }
  }
  throw new Error(`Impossible de générer une question (${moduleId}/${themeId}) : ${derniere && derniere.message}`);
}

/**
 * Défi mixte : choisit un module/thème au hasard, en favorisant les thèmes les moins réussis.
 * stats : { 'm1/addition': {n, ok} }
 */
export function pickMixed(stats = {}, allowed = null) {
  const all = [];
  for (const m of MODULES) for (const t of themesDe(m.id)) {
    if (allowed && !allowed.includes(m.id)) continue;
    const s = stats[`${m.id}/${t}`];
    const rate = s && s.n >= 3 ? s.ok / s.n : 0.6;
    all.push({ m: m.id, t, w: 0.4 + (1 - rate) * 1.6 });
  }
  const total = all.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total;
  for (const x of all) { r -= x.w; if (r <= 0) return x; }
  return choice(all);
}
export { ID_THEME, LABEL_THEME };
