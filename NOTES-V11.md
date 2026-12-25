# ÉduNexa — Amélioration espace enseignant (V11)

## Objectif
Éviter la perte accidentelle de saisies dans l'espace enseignant.

## Changements
- Dans la saisie des notes, un avertissement apparaît avant de changer de classe/matière ou de période lorsqu'il existe des modifications non enregistrées.
- Dans le cahier d'appel, un avertissement apparaît avant de changer de classe/matière ou de date lorsqu'un appel a été modifié sans être enregistré.
- Si l'utilisateur annule le changement, les sélections précédentes sont restaurées.
- Si le chargement de la nouvelle sélection échoue, les anciennes sélections sont également restaurées.
- Une sauvegarde acceptée par le mécanisme de file hors-ligne est considérée comme prise en charge localement et ne déclenche plus l'avertissement de modifications non enregistrées.

## Vérifications effectuées
- `node --check public/js/roles/teacher.js` : réussi.
- `npm test` : non exécuté jusqu'au bout ; le lancement s'arrête car `bcryptjs` est absent de l'environnement (`MODULE_NOT_FOUND`).

## Portée
Cette version ne modifie pas le schéma de base de données ni les API métier. Elle ne nécessite pas de réinitialiser la base de données.
