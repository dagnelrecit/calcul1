# Calcul¹ — Arithmétique, 1re secondaire

Application Web d'entraînement (séries courtes, rétroaction immédiate, démarche détaillée) pour pratiquer le **calcul sur les nombres entiers**, les **quatre opérations sur les fractions** et les **chaînes d'opérations** (PFEQ et PDA de mathématique, 1re secondaire), avec un peu de **révision** sur le sens des fractions.
Elle reprend la mécanique d'**Algèbre²** : écoles, comptes enseignants (demande et approbation), NIP des élèves, XP, niveaux et badges, minitests, hors ligne, hub d'entraînement, Loi 25 (aucun nom complet). Elle utilise **sa propre feuille Google**.

---

## 📁 Contenu du dossier

```
index.html            ← application élève
enseignant.html       ← espace enseignant (identifiant + NIP)
css/style.css         ← design (clair/sombre, responsive)
js/config.js          ← ⚠️ LE fichier à modifier (URL du script)
js/app.js             ← logique élève (séries, rétroaction, bilan, pratiques ciblées, minitests)
js/teacher.js         ← espace enseignant
js/storage.js         ← connexion, progression, envoi hors ligne (préfixe « calc1: »)
js/minitest.js        ← tirage des minitests (le même à chaque rechargement)
js/feedback.js        ← ✏️ textes de rétroaction (intentions, indices, erreurs fréquentes)
js/math/              ← moteur de calcul exact (fractions, nombres fractionnaires, priorité des opérations)
js/gen/               ← générateurs des 4 modules, figures de fractions, questions de l'enseignant
data/banque.js        ← ✏️ banque modifiable : problèmes écrits et chaînes d'opérations
lib/katex/            ← affichage mathématique (inclus : fonctionne sur un réseau filtré)
apps-script/Code.gs   ← code à coller dans Google Apps Script
tests/                ← tests automatiques (facultatif, avec Node.js)
```

---

## Étape 1 — Créer la base de données (Google Sheets), environ 10 minutes

> ⚠️ Crée une **nouvelle** feuille Google : ne réutilise ni celle d'Algèbre² ni celle des verbes irréguliers.

1. Va sur <https://sheets.google.com> et crée une **feuille vide**. Nomme-la par exemple « Calcul¹ — résultats ».
2. Menu **Extensions › Apps Script**.
3. Efface le contenu de `Code.gs`, colle **tout** le contenu du fichier `apps-script/Code.gs`, puis clique sur 💾 **Enregistrer**.
4. Retourne dans la feuille et **recharge la page** (F5). Un menu **« Calcul¹ »** apparaît à droite d'« Aide ».
5. Menu **Calcul¹ › 1. Préparer la feuille**. Google demande une autorisation la première fois :
   *Continuer › choisis ton compte › Paramètres avancés › Accéder au projet (non sécurisé) › Autoriser*. C'est normal : c'est ton propre script.
6. Menu **Calcul¹ › 2. Définir ou changer le NIP administrateur**, puis choisis un NIP de **10 à 12 chiffres** (évite les suites faciles et ta date de naissance). Sur le site, tu te connecteras avec l'identifiant **admin** et ce NIP.
7. *(Facultatif)* Menu **Calcul¹ › 3. Courriel pour les demandes de comptes** : choisis l'adresse qui reçoit un courriel quand un enseignant demande un compte. Par défaut, c'est le propriétaire de la feuille.
8. Dans Apps Script : **Déployer › Nouveau déploiement**
   - Type (⚙️) : **Application Web**
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
   - Clique sur **Déployer** et copie l'**URL de l'application Web** (elle se termine par `/exec`).

> 💡 **Test rapide :** colle l'URL suivie de `?action=ping` dans ton navigateur. Tu dois voir `{"ok":true,"message":"Le script fonctionne.", "app":"calcul1", …}`.

> 🛡️ **Sécurité incluse :** limite d'essais de NIP impossible à contourner avec des requêtes simultanées · courriel d'alerte quand quelqu'un se trompe 5 fois sur le NIP admin · courriels de demande de compte sans lien ni texte libre dans l'objet (anti-hameçonnage) · script limité à cette seule feuille (`@OnlyCurrentDoc`) · actions sensibles refusées par simple lien (GET) · export CSV protégé contre les formules Excel piégées · politique de sécurité du contenu (CSP) dans les pages : le navigateur refuse tout script qui ne vient pas du site.
> 💡 Active aussi la **double authentification** sur ton compte GitHub et ton compte Google : quiconque y accède peut modifier le site ou lire la feuille.

> ⚠️ **Si tu modifies `Code.gs` plus tard :** *Déployer › Gérer les déploiements › ✏️ › Version : Nouvelle version › Déployer*. L'URL reste la même.

## Étape 2 — Brancher le site sur la feuille

Ouvre `js/config.js` et remplace `VOTRE_URL_ICI` par ton URL :

```js
export const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfy…/exec";
```

## Étape 3 — Mettre en ligne sur GitHub Pages, environ 5 minutes

1. Connecte-toi à <https://github.com> et clique sur **New repository**. Nom suggéré : `calcul-sec1`. Choisis **Public** et clique sur **Create repository**.
2. Clique sur **uploading an existing file**, glisse **tout le contenu** du dossier (pas le dossier lui-même : `index.html` doit être à la racine), puis **Commit changes**.
3. Va dans **Settings › Pages**. Sous *Branch*, choisis **main** et **/(root)**, puis clique sur **Save**.
4. Après 1 ou 2 minutes, ton site est en ligne à l'adresse `https://TON-NOM.github.io/calcul-sec1/`.
5. L'espace enseignant se trouve à `…/calcul-sec1/enseignant.html` (il y a aussi un lien discret au bas de l'application).

> **Pour mettre le site à jour :** téléverse les fichiers modifiés dans GitHub, puis **change le numéro dans `version.json`** (ex. `2026-12-01.1` → `2026-12-02.1`).
> Dans les 3 minutes, chaque onglet déjà ouvert (élève ou enseignant) affiche le bandeau « ✨ Une nouvelle version d'Calcul¹ est disponible — Recharger ». En attendant le rechargement, cet onglet n'envoie plus la progression de l'élève : une ancienne version ne peut donc pas écraser les nouveautés (XP, badges…). Les réponses, elles, continuent d'être envoyées normalement.
> Pour forcer aussi le renouvellement du cache hors ligne, change `VERSION` dans `sw.js` (ex. `calc1-v2`).

## Étape 4 — Première utilisation (administrateur)

1. Ouvre `enseignant.html` et connecte-toi : identifiant **admin** et ton NIP.
2. Onglet **🏛️ Écoles** : ajoute tes écoles avec un code court (ex. `ESL`) et le nom visible par les élèves.
3. Onglet **🧑‍🏫 Enseignants** : crée les comptes (nom, identifiant, NIP de départ), puis transmets l'identifiant et le NIP.
4. Chaque enseignant crée ses groupes dans **🏫 Mes groupes** en choisissant l'école.

---

---

## 📚 Les 4 modules

| Module | Thèmes (difficulté 1 à 3 dans chacun) |
|---|---|
| 1. Les nombres entiers | comparer et ordonner (<, >, ordre croissant/décroissant, comparer des expressions) *(révision)* · prévoir le signe du résultat · addition · soustraction · multiplication (2 ou 3 facteurs) · division · nombre manquant (−14 + ▢ = 19) |
| 2. Les fractions : sens et écritures | fraction représentée par une figure (cercles, rectangles, parties blanches, plus d'un entier) *(révision)* · simplifier (irréductible) *(révision)* · fractions équivalentes, terme manquant *(révision)* · fraction impropre ↔ nombre fractionnaire · comparer et ordonner des fractions |
| 3. Opérations sur les fractions | addition et soustraction · nombres fractionnaires (avec « emprunt ») · multiplication · division (et inverse d'un nombre) · fraction d'un nombre (et problème inverse) · terme manquant (3/4 + ▢ = 13/12) · problèmes écrits (banque modifiable) |
| 4. Chaînes d'opérations | priorité des opérations avec nombres naturels et exposants · chaînes sur les nombres entiers · chaînes sur les fractions · placer les parenthèses pour que l'égalité soit vraie |

Les types d'exercices reprennent ceux des documents fournis (MathsLibres, documents d'exercices de 1re secondaire, cahier de mise à niveau). Les sujets hors des trois thèmes demandés (plan cartésien, droite numérique, moyenne) ne sont pas inclus.

- **Réponses** : un nombre entier (`-12`), une fraction (`3/4`) ou un nombre fractionnaire (`2 3/4`, avec un espace). Le clavier virtuel a une touche **a/b** et une touche **2 ¾** (espace). Une unité écrite à la fin (`12 cm`, `45 $`) est acceptée.
- **Fractions** : la réponse doit être **irréductible**. Une fraction non simplifiée (ex. 6/8) **ne fait pas perdre d'essai** : l'élève est invité à la simplifier (en minitest, elle compte comme une erreur). Une fraction impropre (9/4) est acceptée, avec un rappel qu'on peut écrire 2 1/4 (sauf quand la question demande précisément une forme).
- **Démarche** : chaque chaîne est calculée **une opération à la fois**, dans l'ordre de priorité (parenthèses, exposants, × et ÷, + et −), avec le résultat en couleur; les fractions montrent le dénominateur commun, l'inverse du diviseur, la simplification. Les nombres négatifs placés après une opération sont toujours entre parenthèses : 14 − (−8).
- Séries de 5, 10, 15 ou 20 questions; difficulté progressive ou fixe; 2 essais, puis la démarche; **défi mixte** orienté vers les thèmes les moins réussis; **M'exercer sur mes erreurs**.

## 💡 Rétroaction (modèle de Hattie et Timperley), version prudente
- **Où vais-je?** L'intention d'apprentissage du thème est affichée pendant la série.
- **Où en suis-je?** Après une erreur, **une seule phrase** : un diagnostic précis *seulement* si la réponse correspond exactement à une erreur fréquente connue, sinon un indice de stratégie. Au 1er essai, « Voir la 1re étape » donne un coup de pouce sans la réponse.
  Erreurs reconnues : signe d'une somme ou d'un produit, valeurs absolues additionnées au lieu de soustraites (et l'inverse), soustraction d'un négatif, opération inverse, fraction équivalente « additive », conversions (entier × dénominateur + numérateur; quotient/reste), numérateurs **et** dénominateurs additionnés, numérateurs non convertis, emprunt dans les nombres fractionnaires, multiplication des parties d'un nombre fractionnaire, division sans inverser, fraction d'un nombre (une seule part), opérations faites de gauche à droite, exposant multiplié, parenthèses ignorées, réponse non simplifiée.
  Les tests vérifient qu'aucun diagnostic n'est donné sur une bonne réponse et que moins de 1 % des réponses fausses « au hasard » reçoivent un diagnostic.
- **Quelle est la suite?** Le bilan propose **une** prochaine étape et un bouton **Pratiquer ce point (5 questions)**.
- Tous les textes sont modifiables dans `js/feedback.js`. Les erreurs reconnues sont envoyées à l'espace enseignant.

## 🏅 Récompenses
XP (10 au 1er essai, 5 au 2e, +2 si difficile; bonus de fin de série), niveaux, série de jours 🔥 et **17 badges** : Premier pas, 10 de suite, Inarrêtable, Sans faute, Constance, Assiduité, Explorateur (4 modules), Centurion, **As des signes** (30 calculs sur les entiers du 1er coup), **Pointe de pizza** (25 opérations sur les fractions du 1er coup), Revanche, Défi relevé, **Sommet** (5 chaînes difficiles du 1er coup) et un badge de maîtrise par module. Aucun classement entre élèves.

## 🎯 Cibler les groupes et les élèves en difficulté
- **👥 Élèves** : réussite par élève, thèmes en difficulté, carte de chaleur groupe × module. Dans la **fiche d'un élève** : ses erreurs fréquentes, ses réponses, et le bouton **📌 Proposer une pratique ciblée** (pré-rempli avec ses thèmes les moins réussis).
- **🔥 Thèmes difficiles** : erreurs fréquentes et thèmes à cibler (filtrables par groupe), avec un bouton **📌** pour proposer une pratique du thème au groupe.
- **📌 Pratiques ciblées** (nouveau) : une courte série (thèmes, nombre de questions, difficulté) proposée à **tout un groupe ou à quelques élèves**. Elle apparaît en haut de l'accueil des élèves visés (« 📌 Proposé par ton enseignant·e ») avec leur progression. L'enseignant voit qui l'a terminée, la réussite et les erreurs fréquentes de chacun. On peut la désactiver ou la supprimer.

## ✏️ Le contenu de l'enseignant (onglet « Mon contenu »)
Chaque enseignant peut ajouter ses propres questions, **sans toucher au code** :
| Type | Ce que l'enseignant écrit | Ce que fait l'application |
|---|---|---|
| 🧮 Calcul | le calcul (ex. `-450 ÷ 50 + (-103) × (-5)`, `3/4 + 2 1/3`, `(2/3)^2 + 1/2 ÷ 3/4`) | calcule la réponse et la démarche |
| ✍️ Question ou problème | l'énoncé et la réponse attendue (nombre, fraction, nombre fractionnaire) | corrige; montre l'explication donnée |
| 🔘 Choix de réponses | l'énoncé, 2 à 4 choix, le bon choix | mélange les choix |

- Dans un énoncé, écrire **entre crochets** affiche en notation mathématique : `Calcule [3/4] de 96`.
- Options : module, difficulté, **groupes visés** (sinon tous ses groupes), **partage avec tous les enseignants**, active ou non. Bouton **👁️ Aperçu** (comme l'élève). Les questions partagées par les autres peuvent être **copiées**.
- Les élèves les trouvent dans le thème **« ⭐ Questions de mon enseignant·e »** du module. Elles peuvent faire partie d'un minitest et d'une pratique ciblée.
- Sécurité : le texte est toujours affiché comme du texte (jamais exécuté); le script vérifie le propriétaire de chaque question; un enseignant ne modifie que ses questions.
- La **banque commune** `data/banque.js` (problèmes écrits avec valeurs au hasard, chaînes d'opérations) reste modifiable dans GitHub; `node tests/banque.test.mjs` vérifie chaque ligne.

## 📝 Minitests (10, 15 ou 20 questions)
Comme dans Algèbre² (le groupe passe en mode minitest, une version par élève, sans correction, envoi hors ligne, résultats et CSV), avec en plus :
- le choix de **thèmes précis** (facultatif) dans les modules choisis;
- l'option **Inclure mes questions** (contenu de l'enseignant).

### Rôles : administrateur et enseignants
| | Administrateur (`admin`) | Enseignant |
|---|---|---|
| Résultats visibles | tous les groupes | **ses groupes seulement** |
| Créer / supprimer des groupes | tous | les siens |
| Comptes enseignants (ajouter, désactiver, nouveau NIP) | ✅ | ❌ |
| Réattribuer un groupe, gérer les résultats « orphelins » | ✅ | ❌ |
| Gérer les écoles (ajouter, renommer, désactiver) | ✅ | ❌ |
| Réinitialiser le NIP d'un élève | tous | ses élèves |
| Export CSV, changer son NIP | ✅ | ✅ |

- Dans une même école, un numéro de groupe n'appartient qu'à un seul enseignant, mais deux écoles peuvent chacune avoir un groupe 201.
- Un élève qui entre un groupe qui n'existe pas est bloqué avec un message.
- Le tri des données se fait dans le script Google : un enseignant ne reçoit jamais les résultats des autres groupes.
- Les NIP sont hachés (jamais en clair). Après 5 essais ratés, l'identifiant est bloqué 5 minutes. La session enseignant expire après 6 heures d'inactivité ou à la fermeture de l'onglet.

### Demandes de comptes enseignants (approbation par l'administrateur)
1. Sur la page de connexion de l'espace enseignant, l'enseignant clique sur **« Demander un compte enseignant »**. Il remplit son nom, son école (liste des écoles actives), un identifiant, un NIP et, s'il le veut, son courriel.
2. Le compte est créé **inactif**. L'administrateur reçoit un **courriel** avec le nom, l'identifiant et l'école. Tant que la demande n'est pas approuvée, l'enseignant voit « Ta demande est en attente d'approbation ».
3. Dans l'espace enseignant (`admin`), un compteur 📨 apparaît sur l'onglet **🧑‍🏫 Enseignants**. La section **Demandes en attente** propose **✓ Approuver** ou **Refuser**.
4. À l'approbation, le compte s'active. Si l'enseignant a donné son courriel, il reçoit un message de confirmation. Il crée ensuite lui-même ses groupes.
- Anti-pourriel : au plus 10 demandes par heure. Un identifiant déjà utilisé est refusé.
- Les courriels passent par le compte Google propriétaire de la feuille. La limite est d'environ 100 courriels par jour avec un compte personnel et de 1500 avec un compte scolaire Google Workspace.

### Pour l'enseignant (identifiant + NIP)
Onglets : 👥 Élèves · 🔥 Thèmes difficiles · 📌 Pratiques ciblées · 📝 Minitests · ✏️ Mon contenu · 🏫 Mes groupes · ⚙️ Mon compte (export CSV, changer son NIP) · 🏛️ Écoles et 🧑‍🏫 Enseignants (administrateur). Sur cellulaire, les onglets défilent horizontalement.

## 🔐 Loi 25 et sécurité (résumé)
Aucun nom d'élève : école + groupe + initiales et NIP haché. Données dans la feuille Google de l'organisation. Script limité à sa feuille (`@OnlyCurrentDoc`), NIP hachés et salés, limite d'essais, sessions qui expirent, actions sensibles refusées par lien, export CSV protégé contre les formules, politique de sécurité du contenu (aucun script externe, aucun `eval`). Le stockage local utilise le préfixe `calc1:` : aucun mélange avec Algèbre² ou les verbes, même sur le même site GitHub Pages.

## ⚙️ Réglages (`js/config.js`)
| Réglage | Par défaut | Effet |
|---|---|---|
| `QUESTIONS_PAR_SERIE` | 10 | Choix proposé par défaut |
| `ESSAIS_PAR_QUESTION` | 2 | Essais avant d'afficher la démarche |
| `NIP_LOCAL` | 2468 | NIP de l'espace enseignant en **mode local** seulement |
| `ECOLES_LOCALES` | vide | Écoles proposées en mode local seulement |

## ✅ Vérifier (facultatif, avec Node.js)
```bash
node tests/generators.test.mjs   # génère 10 000 questions et vérifie chaque réponse et démarche
node tests/feedback.test.mjs     # fiabilité des diagnostics
node tests/badges.test.mjs       # XP, niveaux, badges
node tests/banque.test.mjs       # data/banque.js
node tests/appsscript.test.cjs   # script Google (simulé)
node tests/minitest.test.cjs     # minitests
node tests/contenu.test.cjs      # contenu des enseignants, pratiques ciblées, minitests par thèmes
node tests/hub.test.cjs          # connexion par le hub
```

## ❓ Dépannage
| Problème | Solution |
|---|---|
| « 📴 Local » s'affiche et le champ **École** n'apparaît pas | L'URL n'est pas configurée (ou est mal copiée) dans `js/config.js`. La liste des écoles vient de la feuille Google : sans elle, le champ est masqué. Pour essayer l'application sans feuille Google, tu peux définir des écoles dans `ECOLES_LOCALES` (`js/config.js`). |
| Le champ École affiche « Aucune école n'est encore créée » | Connecte-toi en `admin` dans l'espace enseignant et ajoute les écoles (onglet 🏛️ Écoles). |
| « Le NIP administrateur doit maintenant contenir de 10 à 12 chiffres » | Dans la feuille : menu *Calcul¹ › 2. Définir ou changer le NIP administrateur*, puis reconnecte-toi. |
| Dans le CSV ouvert dans Excel, des réponses commencent par une apostrophe (ex. `'-2x+3`) | C'est voulu : une cellule qui commence par `=`, `+`, `-` ou `@` serait sinon exécutée comme une formule par Excel. |
| « Aucun NIP administrateur » | Dans la feuille : menu *Calcul¹ › Définir ou changer le NIP administrateur*. |
| Aucun courriel n'arrive pour les demandes de comptes | Lance une fois **Calcul¹ › 1. Préparer la feuille** pour autoriser l'envoi de courriels, puis publie une nouvelle version du déploiement. Vérifie l'adresse avec le menu 3 et regarde dans les courriels indésirables. La demande apparaît quand même dans l'onglet Enseignants. |
| Un enseignant a oublié son NIP | L'administrateur entre un nouveau NIP dans l'onglet Enseignants. |
| L'administrateur a oublié son NIP | Dans la feuille : menu *Calcul¹ › Définir ou changer le NIP administrateur*. |
| « Ce groupe n'existe pas dans cette école » | L'enseignant doit d'abord créer ce groupe dans **Mes groupes**, dans la bonne école. |
| Un élève a oublié son NIP | Dans la fiche de l'élève : **Réinitialiser le NIP**. L'élève en choisit un nouveau, et sa progression est conservée. |
| « Ce code a déjà un NIP » à la première connexion | Un autre élève du groupe a les mêmes initiales : ajouter un chiffre (ex. AB2). |
| 🔑 « Reconnecte-toi » | La session de l'élève a expiré (après 180 jours ou une réinitialisation du NIP). Il se reconnecte avec son NIP, et les réponses en attente partent automatiquement. |
| Les résultats n'arrivent pas | Vérifie que le déploiement est bien « Qui a accès : **Tout le monde** » et que l'URL se termine par `/exec`. |
| Une modification de `Code.gs` ne s'applique pas | Publie une **nouvelle version** du déploiement (voir l'étape 1). |

---

## 🔗 Utilisation avec le hub d'entraînement (connexion unique)

Cette version peut recevoir ses élèves et ses enseignants **depuis le hub** : ils arrivent déjà connectés (jeton signé dans l'adresse, `#hub=…`), sans retaper leur NIP. L'ancienne connexion reste disponible tant que `HUB_OBLIGATOIRE` vaut `false`.

* **Script** (`apps-script/Code.gs`) : identifiant d'application `HUB_APP_ID = 'calcul1'`; menu **🔗 Coller le secret du hub** et **🔗 Exporter les comptes pour le hub**.
* **Site** (`js/config.js`) : `HUB_URL` (adresse du hub) et `HUB_OBLIGATOIRE`.
* Avec le hub, les écoles, les groupes, les comptes enseignants et les NIP se gèrent dans le **hub**; ici, on garde les résultats, la progression et le contenu propre à Calcul¹.
* Procédure complète : **`MIGRATION.md` du dossier du hub**.

* ⚠️ Le hub doit connaître cette nouvelle application : ajoute-la dans le hub avec l'identifiant **`calcul1`** et l'adresse du site, puis colle le secret du hub dans cette feuille (menu 🔗). Dans le jeton élève, le champ `ens` (enseignant du groupe) sert à offrir les questions de son enseignant·e.
