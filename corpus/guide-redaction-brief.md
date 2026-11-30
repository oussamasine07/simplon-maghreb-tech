---
titre: Guide de rédaction d'un brief projet (Simplon)
type: guide
source: Équipe pédagogique Simplon Maghreb
---

# Guide de rédaction d'un brief projet

Ce guide décrit la structure obligatoire d'un brief projet utilisé dans les parcours Simplon (DWWM, CDA, MERN et Laravel / React). Tout brief, qu'il soit rédigé par un formateur ou généré avec l'aide d'un outil, doit respecter ces règles avant d'être publié sur Simplonline.

## 1. Structure obligatoire d'un brief

Un brief contient, dans cet ordre :

1. **Titre** : court, orienté métier (ex. « Plateforme de réservation d'ateliers pour une association locale »).
2. **Contexte du projet** : le client fictif, son problème, pourquoi l'application est nécessaire. Le contexte est écrit à la deuxième personne (« Tu es développeur dans… »).
3. **User stories** : entre 4 et 10 user stories au format « En tant que [rôle], je veux [action] afin de [bénéfice] ».
4. **Modalités pédagogiques** : individuel ou en groupe, durée en jours, date de lancement, date de rendu.
5. **Livrables attendus** : liste précise et vérifiable (lien GitHub, README, maquettes, collection Postman, URL déployée…).
6. **Critères de performance** : entre 4 et 8 critères observables et vérifiables (« Les routes protégées renvoient 401 sans token » plutôt que « Le code est sécurisé »).
7. **Modalités d'évaluation** : durée de la soutenance, déroulé (démo, présentation du code, mise en situation, questions).
8. **Compétences visées** : liste de codes du référentiel avec leur niveau (ex. C3 N2). Seuls des codes existant dans le référentiel du parcours sont autorisés.

## 2. Règles sur les compétences et les niveaux

- Les niveaux sont N1 (Imiter), N2 (Adapter) et N3 (Transposer).
- **Pendant la première année, ne pas viser le niveau 3 pour les compétences techniques** (C1 à C11). Le niveau 3 n'est autorisé que pour les compétences transversales (CT1 à CT9) et uniquement à partir du troisième sprint.
- Un brief vise **au maximum 6 compétences techniques**.
- Un brief de moins de 5 jours ne vise pas plus de 3 compétences techniques.
- Chaque compétence visée doit être observable dans au moins un critère de performance.

## 3. Durées

- Un brief dure entre 2 et 10 jours ouvrés.
- Un sprint contient 2 à 5 briefs.
- La veille technologique (1 h par semaine) et le daily (15 min) sont hors brief.

## 4. Règles sur l'usage de l'IA dans les briefs

- L'apprenant peut utiliser un assistant de code (Copilot, Cursor, Claude Code, OpenCode…) **sauf mention contraire dans le brief**.
- Il doit pouvoir **expliquer chaque ligne livrée**. Un projet fonctionnel mais non expliqué n'est pas validé.
- Les clés d'API ne sont jamais versionnées et ne sont jamais exposées côté frontend.
- Quand une fonctionnalité d'IA est demandée, elle doit apporter une vraie valeur : si on la retire et que l'application garde tout son sens, c'était un gadget.

## 5. Ton et langue

- Le brief est rédigé en français, en tutoyant l'apprenant.
- Les termes techniques restent en anglais quand c'est l'usage (endpoint, middleware, prompt, embedding…).
- Pas de jargon inutile : un apprenant de niveau débutant doit comprendre ce qui est attendu.
