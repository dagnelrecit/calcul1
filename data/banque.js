/* ================================================================
   ✏️ BANQUES MODIFIABLES DE CALCUL¹
   ----------------------------------------------------------------
   Ce fichier peut être modifié directement dans GitHub (crayon ✏️).
   Pour ajouter des questions sans toucher au code, l'espace enseignant
   offre aussi l'onglet « ✏️ Mon contenu » (questions propres à chaque enseignant).

   Écriture des nombres et des calculs :
     3/4        une fraction             2 3/4    un nombre fractionnaire (un espace)
     -5         un nombre négatif        (-5)     entre parenthèses, au besoin
     ×  ou  *   multiplier               ÷  ou  : diviser
     ^2  ou  ²  exposant                 ( )      parenthèses
   L'application calcule elle-même la réponse et la démarche : il n'y a pas
   de réponse à écrire. Une ligne mal écrite est simplement ignorée.
   Vérifier ses ajouts (facultatif, avec Node.js) : node tests/banque.test.mjs
   ================================================================ */

/* ----------------------------------------------------------------
   1) PROBLÈMES ÉCRITS (module 3, thème « Problèmes écrits »)
   texte   : l'énoncé. {a}, {b}, {c}… sont remplacés par une valeur de la liste « valeurs »
             (choisie au hasard : chaque élève a une version différente).
   calcul  : le calcul qui donne la réponse (avec les mêmes {a}, {b}…).
   unite   : (facultatif) unité affichée avec la réponse : L, m, h, $…
   niveau  : 1, 2 ou 3 (la difficulté progressive pige dans les niveaux)
   entier  : (facultatif) true = garder seulement les valeurs qui donnent une réponse entière
   Une combinaison qui donne une réponse nulle ou négative est automatiquement écartée.
   ---------------------------------------------------------------- */
export const PROBLEMES = [
  // ----- Niveau 1 : une opération
  { niveau: 1, texte: 'Noah a mangé {a} d\'une pizza et sa sœur en a mangé {b}. Quelle fraction de la pizza ont-ils mangée ensemble?', calcul: '{a} + {b}', valeurs: { a: ['1/8', '3/8', '1/4', '1/6', '1/3'], b: ['1/8', '1/4', '1/3', '2/8', '1/6'] } },
  { niveau: 1, texte: 'Une bouteille contient {a} L de jus. Maya en boit {b} L. Combien de litres de jus reste-t-il?', calcul: '{a} - {b}', unite: 'L', valeurs: { a: ['3/4', '1 1/2', '2', '1 1/4'], b: ['1/4', '1/2', '3/8', '2/3'] } },
  { niveau: 1, texte: 'Un ruban mesure {a} m. On le coupe en {b} morceaux de même longueur. Quelle est la longueur de chaque morceau?', calcul: '{a} ÷ {b}', unite: 'm', valeurs: { a: ['3/4', '2/3', '1 1/2', '4/5'], b: ['2', '3', '4'] } },
  { niveau: 1, texte: 'Une recette demande {a} tasse de sucre. Tu prépares {b} recettes. Combien de tasses de sucre te faut-il?', calcul: '{a} × {b}', unite: 'tasses', valeurs: { a: ['3/4', '2/3', '1/2', '1 1/4'], b: ['2', '3', '4', '5'] } },
  { niveau: 1, texte: 'Zoé a lu {a} d\'un roman lundi et {b} mardi. Quelle fraction du roman a-t-elle lue en tout?', calcul: '{a} + {b}', valeurs: { a: ['1/5', '2/9', '1/4', '3/10'], b: ['2/5', '1/3', '1/6', '1/5'] } },
  // ----- Niveau 2 : deux opérations ou nombres fractionnaires
  { niveau: 2, texte: 'Karine, Sébastien et Camille déneigent l\'entrée d\'un voisin. Karine en déneige {a} et Sébastien {b}. Quelle partie de l\'entrée Camille déneige-t-elle?', calcul: '1 - {a} - {b}', valeurs: { a: ['5/12', '1/3', '1/4', '2/5'], b: ['1/6', '1/4', '1/3', '1/10'] } },
  { niveau: 2, texte: 'Christian se rend chez son amie. Il fait {a} du trajet en auto et {b} en autobus. Il fait le reste en planche à roulettes. Quelle fraction du trajet fait-il en planche?', calcul: '1 - {a} - {b}', valeurs: { a: ['5/8', '1/2', '2/5', '3/10'], b: ['1/3', '1/4', '1/6', '2/5'] } },
  { niveau: 2, texte: 'La famille d\'Olivia roule pendant {a} h, s\'arrête pour dîner pendant {b} h, puis roule encore {c} h. Combien de temps dure le voyage en tout?', calcul: '{a} + {b} + {c}', unite: 'h', valeurs: { a: ['2 1/4', '1 1/2', '3 1/3'], b: ['1/2', '3/4', '1/3'], c: ['1 3/4', '2 1/2', '1 1/6'] } },
  { niveau: 2, texte: 'On remplit {a} d\'un verre avec de l\'eau. On enlève ensuite {b} de cette eau. Quelle fraction du verre contient maintenant de l\'eau?', calcul: '{a} - {b} × {a}', valeurs: { a: ['7/8', '3/4', '5/6', '2/3'], b: ['4/7', '1/3', '1/2', '2/5'] } },
  { niveau: 2, texte: 'Une planche mesure {a} m. Félix en coupe un morceau de {b} m. Quelle longueur de planche reste-t-il?', calcul: '{a} - {b}', unite: 'm', valeurs: { a: ['3 1/4', '4 2/3', '5 1/2', '2 3/5'], b: ['1 1/2', '2 3/4', '1 5/6', '1 1/3'] } },
  { niveau: 2, texte: 'Un pot contient {a} kg de farine. Chaque recette de muffins demande {b} kg. Combien de recettes complètes peut-on faire?', calcul: '{a} ÷ {b}', entier: true, valeurs: { a: ['3', '6', '4 1/2', '2 1/4', '6 3/4'], b: ['1/4', '3/4', '1/2', '3/8', '1 1/8'] } },
  { niveau: 2, texte: 'À un pique-nique, {a} des invités mangent du maïs et {b} mangent des hot-dogs. Les autres mangent des hamburgers. Quelle fraction des invités mange des hamburgers?', calcul: '1 - {a} - {b}', valeurs: { a: ['1/12', '1/6', '1/10'], b: ['3/5', '1/2', '2/3'] } },
  // ----- Niveau 3 : plusieurs étapes, chaînes d'opérations
  { niveau: 3, texte: 'Pascale achète {a} m de ruban. Elle en utilise {b} m, puis {c} m et enfin {d} m. Combien de ruban lui reste-t-il?', calcul: '{a} - {b} - {c} - {d}', unite: 'm', valeurs: { a: ['20', '25', '30'], b: ['3 3/10', '4 1/2', '2 3/5'], c: ['5 3/5', '6 1/4', '3 2/3'], d: ['1 1/3', '2 5/6', '1 3/4'] } },
  { niveau: 3, texte: 'Patrick remplit un bidon de {a} L d\'essence. Il utilise {b} L vendredi, {c} L samedi et {d} L dimanche. Combien de litres reste-t-il dans le bidon?', calcul: '{a} - ({b} + {c} + {d})', unite: 'L', valeurs: { a: ['40', '42', '45'], b: ['6 3/4', '5 1/2', '7 1/3'], c: ['14 2/3', '12 1/4', '10 1/2'], d: ['16 4/7', '11 3/8', '9 5/6'] } },
  { niveau: 3, texte: 'Un nombre diminué de {a} donne {b}. Quel est ce nombre?', calcul: '{b} + {a}', valeurs: { a: ['9 1/6', '4 3/4', '7 2/3'], b: ['25 1/5', '12 1/2', '18 3/8'] } },
  { niveau: 3, texte: 'En additionnant {a}, {b} et un troisième nombre, on obtient {c}. Quel est ce troisième nombre?', calcul: '{c} - ({a} + {b})', valeurs: { a: ['1 3/4', '2 1/2', '3 1/3'], b: ['9 5/7', '4 2/3', '5 1/4'], c: ['15 1/28', '12 5/6', '14 1/2'] } },
  { niveau: 3, texte: 'Dans un examen, {a} des questions sont à choix de réponses et {b} sont à réponse courte. Les autres sont à développement. Quelle fraction de l\'examen est à développement?', calcul: '1 - ({a} + {b})', valeurs: { a: ['1/3', '1/4', '2/5'], b: ['3/8', '1/3', '1/6'] } },
  { niveau: 3, texte: 'Un chat mange {a} d\'une boîte de nourriture par jour. Combien de boîtes mange-t-il en {b} jours?', calcul: '{a} × {b}', unite: 'boîtes', valeurs: { a: ['3/4', '2/3', '5/6', '3/8'], b: ['6', '8', '12', '14'] } },
];

/* ----------------------------------------------------------------
   2) CHAÎNES D'OPÉRATIONS (module 4) — une chaîne par ligne, entre apostrophes.
   Elles s'ajoutent aux chaînes générées automatiquement (environ 3 questions sur 10).
   Niveaux : naturels (nombres naturels et exposants), entiers (nombres négatifs), fractions.
   Ajoute « 1: », « 2: » ou « 3: » au début pour fixer la difficulté (sinon : niveau 2).
   ---------------------------------------------------------------- */
export const CHAINES = {
  naturels: [
    '1: (5 + 3) × 2 - 10',
    '1: 24 ÷ 6 + 4 × 2',
    '2: 4 × 2^2 + 17 - 5 × 2',
    '2: 18 ÷ (12 - 6) + 5',
    '2: 3 × 15 ÷ (5 - 4) + 2^2',
    '3: (2 + 4 × 5) ÷ (12 - 2 × 5)',
    '3: 6 + (10^2 - 45 ÷ (3^2 + 6^2) - 4)',
    '3: 100 - 361 ÷ (5 × 3^2 - 26)',
    '3: (48 - 2 × 5) ÷ (4^2 ÷ 8)',
  ],
  entiers: [
    '2: -450 ÷ 50 + (-103) × (-5) - 1000',
    '3: 314 - (-33 + 20) × 10 - (-1000) × (-1)',
    '2: -15 × 7 + 600 ÷ (-40)',
    '3: (-182) ÷ (-13) - (-3)^2 × 4',
  ],
  fractions: [
    '1: 15/16 - 9/16 + 3/16 - 7/16',
    '2: 5/6 - 3/4 + 1/2 + 2/3',
    '2: 8 1/7 - 3 5/6 + 2 5/21',
    '3: 4/9 + 1/6 × (5 1/3 - 2 1/3)',
    '3: (2/3)^2 + 1/2 ÷ 3/4',
  ],
};
/** Part des questions de chaînes pigées dans la banque ci-dessus (0 = jamais, 1 = toujours). */
export const PART_BANQUE = 0.3;
