/* ============================================================
   CONFIGURATION — le seul fichier à modifier après le déploiement
   ============================================================ */

// Colle ici l'URL de ton application Web Google Apps Script
// (elle se termine par /exec). Tant que la valeur reste
// "VOTRE_URL_ICI", l'application fonctionne en « mode local » :
// les élèves pratiquent, mais rien n'est envoyé à la feuille Google.
// ⚠️ Utilise la feuille Google de Calcul¹ (pas celle d'Algèbre² ni celle des verbes irréguliers).
export const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz3qeI78W3Ssvr6zNcXCbR2RJHdQA2J_YGZDQyru1XSc-lhPxFVUa6gO1sdySo5kXuP/exec";

// Hub d'entraînement (connexion unique pour toutes les applications).
// HUB_URL : adresse du hub (ex. "https://VOTRE-COMPTE.github.io/hub-eleves/"); vide = pas de hub.
// HUB_OBLIGATOIRE : true = la connexion se fait seulement par le hub (à activer quand tous les groupes y sont passés).
export const HUB_URL = "https://dagnelrecit.github.io/hub-eleves/";
export const HUB_OBLIGATOIRE = true;

export const CONFIG = {
  QUESTIONS_PAR_SERIE: 10,   // choix proposé par défaut (5, 10, 15 ou 20)
  // Les réponses en fraction doivent être irréductibles. Une fraction impropre (ex. 9/4) est acceptée,
  // avec un rappel qu'on peut aussi l'écrire 2 1/4. Une fraction non simplifiée ne fait pas perdre d'essai :
  // l'élève est invité à la simplifier.
  ESSAIS_PAR_QUESTION: 2,    // essais avant d'afficher la démarche
  NIP_LOCAL: '2468',         // NIP de l'espace enseignant en MODE LOCAL seulement
  // Écoles proposées à la connexion en MODE LOCAL seulement (avec la feuille Google, la liste
  // vient de l'onglet « Écoles » géré dans l'espace enseignant). Exemple :
  // ECOLES_LOCALES: [{ id: 'ESL', nom: 'École secondaire du Lac' }, { id: 'PDR', nom: 'École Pierre-Dupuy' }],
  ECOLES_LOCALES: [],
  NOM_APP: 'Calcul¹',
  SOUS_TITRE: 'Arithmétique — 1re secondaire',
};
