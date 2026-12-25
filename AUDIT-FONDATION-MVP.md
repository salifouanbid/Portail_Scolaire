# ÉduNexa — Audit de fondation MVP

Date : 21 décembre 2026  
Base examinée : archive `Edunexa-DataSaver-V7.zip`  
Périmètre : architecture serveur, configuration, authentification, isolation multi-établissements, stockage, cache réseau, interface publique et organisation CSS/JS.

## Décisions produit

- Le MVP reste une application web responsive : pas de développement d'application mobile native.
- L'assistant IA est hors périmètre jusqu'à stabilisation du socle.
- Aucune refonte générale du framework frontend n'est engagée à ce stade.
- Les fonctionnalités existantes sont préservées ; les améliorations doivent être progressives et testées.

## Constats de l'audit initial

### Points déjà présents

- Architecture Node.js / Express avec séparation routes, services, middleware et persistance.
- Authentification par cookie `HttpOnly`, `SameSite`, `Secure` en production et JWT de durée limitée.
- Contrôle des rôles au niveau des groupes de routes.
- Vérification du compte et de l'établissement à chaque requête authentifiée.
- Limiteur dédié à la connexion et hachage bcrypt.
- Contrôles d'appartenance `school_id` présents dans de nombreuses requêtes métier.
- Tests de fumée existants, annoncés dans la documentation comme couvrant 133 vérifications.
- Compression HTTP, cache des ressources statiques et service worker limité aux ressources statiques.
- Images secondaires en chargement différé et plusieurs points de rupture CSS pour la page publique.

### Points à traiter en priorité

1. **Persistance en production sur Vercel — critique.** La configuration possédait un repli SQLite vers `/tmp` si `DATABASE_URL` était absent. Ce stockage est éphémère et peut perdre des données. La configuration refuse désormais ce démarrage en production Vercel sans PostgreSQL.
2. **Confidentialité des réponses API — élevée.** Les réponses API n'avaient pas de directive explicite de non-cache. Le serveur ajoute désormais `Cache-Control: no-store, private` et `Pragma: no-cache` à toutes les routes `/api`.
3. **Stockage des fichiers en environnement serverless — élevé.** Le dossier local `/tmp` n'est pas persistant. Avant d'utiliser les uploads en production Vercel, vérifier que Supabase Storage (ou un stockage objet persistant équivalent) est configuré et que les téléchargements passent tous par les contrôles d'accès applicatifs.
4. **Isolation multi-établissements — critique.** Les routes semblent largement filtrer par `school_id`, mais il faut exécuter la suite complète et auditer systématiquement chaque route de lecture, écriture, export et téléchargement. Les politiques RLS PostgreSQL initiales sont volontairement incomplètes pour les rôles métier ; l'accès à la base doit rester exclusivement serveur et les clés privilégiées ne doivent jamais être exposées au navigateur.
5. **Tests — bloquant pour toute livraison sensible.** La suite n'a pas pu être exécutée dans l'environnement d'audit : l'installation des dépendances a expiré et `bcryptjs` était absent. Aucun résultat de test global ne doit donc être présenté comme validé.
6. **Cohérence commerciale — moyenne.** Les tarifs publics mentionnaient des fonctions encore en développement. Les mentions WhatsApp non opérationnelles et personnalisation en développement ont été retirées ; la notification e-mail est présentée avec sa condition de configuration.
7. **CSS et expérience mobile — moyenne.** La feuille `landing.css` contient plusieurs blocs de media queries successifs et des règles qui se recouvrent. Il faut d'abord établir une matrice de tests d'écran et corriger les débordements/gestes réels, puis seulement refactoriser les styles en petits lots.

## Changements appliqués dans cette livraison

- Refus de démarrer sur Vercel en production sans `DATABASE_URL` persistant.
- Ajout de directives `no-store` aux réponses API afin d'éviter la mise en cache de données scolaires personnelles.
- Nettoyage de deux formulations de tarifs qui pouvaient laisser croire que des fonctions non finalisées étaient déjà disponibles.
- Aucun changement de schéma de base de données et aucune nouvelle fonctionnalité métier.

## Plan de consolidation recommandé

### Lot 1 — Sécurité et persistance

- Vérifier les variables de production : `DATABASE_URL`, `DATABASE_SSL_CA`, `JWT_SECRET`, `APP_URL`, paramètres de stockage objet et SMTP.
- Vérifier que `SUPABASE_SERVICE_ROLE_KEY` n'est utilisé que côté serveur.
- Tester les téléchargements de fichiers entre deux établissements.
- Vérifier les politiques RLS et les privilèges du rôle SQL réellement utilisé par le backend.
- Tester les sauvegardes et une restauration réelle.

### Lot 2 — Tests de non-régression

- Installer les dépendances avec `npm ci` dans l'environnement du développeur/CI.
- Exécuter `npm test` et conserver le résultat dans le journal de livraison.
- Ajouter des tests ciblés pour les en-têtes `no-store`, l'absence de `DATABASE_URL` sur Vercel et les parcours de connexion.
- Ajouter une matrice d'accès croisé entre établissements pour chaque rôle.

### Lot 3 — Performance et économie de données

- Mesurer le poids réel du premier chargement et des visites suivantes avec le panneau Network du navigateur.
- Vérifier le cache des ressources et la mise à jour du service worker après déploiement.
- Réduire les appels API redondants et paginer les listes volumineuses.
- Vérifier les tailles d'images, le chargement différé et les polices locales.
- Ne jamais mettre en cache les réponses contenant des données personnelles.

### Lot 4 — Responsive sans surdévelopper le mobile

- Conserver une seule application web.
- Vérifier les largeurs 360, 390, 768, 1024 et 1440 px.
- Corriger les tableaux, formulaires, modales, menus et boutons tactiles.
- Privilégier la lisibilité et les actions essentielles ; éviter d'ajouter des écrans mobiles spécifiques sans besoin métier.

### Lot 5 — Maintenabilité

- Découper progressivement les gros modules de routes, sans réécriture globale.
- Extraire les validations et règles métier réutilisées.
- Ajouter des tests unitaires aux services critiques (calculs de notes, bulletins, permissions).
- Documenter les variables d'environnement et les procédures d'exploitation.

## Critères de sortie du MVP

- Les tests automatisés passent dans un environnement propre.
- Aucun utilisateur d'un établissement ne peut lire, modifier ou télécharger les données d'un autre.
- Les données et fichiers persistent après redémarrage/redéploiement.
- Les parcours direction, enseignant, parent et élève sont vérifiés sur ordinateur et téléphone.
- Les réponses API personnelles ne sont pas mises en cache.
- Une sauvegarde peut être restaurée avec succès.
- Les tarifs et pages publiques ne promettent que des fonctions réellement disponibles.

## Limites de cet audit

Cet audit est une première revue statique de l'archive fournie. Il ne constitue pas un audit de sécurité indépendant, ne prouve pas l'absence de vulnérabilités et ne remplace pas les tests dynamiques. Les tests automatisés n'ont pas pu être exécutés faute de dépendances installées dans l'environnement utilisé.
