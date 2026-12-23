# Jardin secret Bloom et étapes de vie — état de l'implémentation

Date : 19/12/2026 · Branche : `claude/mobile-app-audit-3c4436`.

Ce document distingue ce qui est **fait et vérifié**, ce qui est **fait mais non vérifié**, et ce qui **reste à faire**. Aucune fonctionnalité de la liste « reste à faire » n'est simulée dans le code.

## 1. Fait et vérifié

Vérifications passées : typage TypeScript, ESLint, Prettier, tests Jest de l'application, tests Vitest du serveur (29). Parcours vérifiés à la main dans l'aperçu web, en format mobile (375 × 812) :

| Domaine          | Contenu                                                                                                                                                                                                                                                                                                                                                                          | Où                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Moteurs partagés | Sélection des missions (filtres, exclusions, fenêtre anti-répétition), machine à états, validation de complétion, tirage de rareté 60/25/12/3 avec affinités, collections, croissance du jardin, zones                                                                                                                                                                           | `shared/` (testé)                                           |
| Catalogue        | Catalogue « Jardin secret » v2 : 52 objets féeriques, 6 collections (un objet peut être dans plusieurs), 4 objets saisonniers gagnables seulement en leur saison (calendrier de Tunis). Les 38 objets du premier catalogue sont retirés des tirages mais restent visibles et déplaçables chez celles qui les possèdent. 48 missions, 53 fiches Bloom Academy                     | `shared/catalog/`                                           |
| Backend dédié    | Comptes, jetons rotatifs, consentements, export et suppression, jardin versionné, missions du jour, récompenses idempotentes, Academy filtrée, mesures agrégées, administration par rôles                                                                                                                                                                                        | `server/` (testé)                                           |
| Panneau d'admin  | Missions, objets, collections, probabilités, circuit de relecture médicale, statistiques                                                                                                                                                                                                                                                                                         | `server/admin/`                                             |
| Jardin 3D        | Modèles en céramique miniature, style féerique pour le catalogue v2 (cloche de verre, serre, pavillon, lac étoilé…, `garden-fairy.ts`), objets lumineux avec halo le soir ; (une géométrie fusionnée et partagée par objet, terrain en un seul maillage), scène Three.js procédurale, rotation, zoom, mode économie, vue plan 2D accessible, plantation et persistance vérifiées | `components/garden/`, onglet Jardin                         |
| Missions         | Mission du jour, report, abandon sans pénalité, lecture minutée, quiz, révélation de la récompense                                                                                                                                                                                                                                                                               | `app/missions.tsx`                                          |
| Collections      | Progression par collection, objets non découverts masqués                                                                                                                                                                                                                                                                                                                        | `app/collections.tsx`                                       |
| Bloom Academy    | Liste par catégorie, fiche avec signes d'alerte, références et mention « en cours de relecture »                                                                                                                                                                                                                                                                                 | `app/academy/`                                              |
| Accueil          | Carte « Mon jardin secret », entrée « Mes parcours de vie »                                                                                                                                                                                                                                                                                                                      | `components/bloom-home-card.tsx`                            |
| Étapes de vie    | Déclaration par l'utilisatrice dans le profil, sans déduction par l'âge                                                                                                                                                                                                                                                                                                          | `components/life-stage-settings.tsx`                        |
| Ménopause        | Phases, journal (bouffées de chaleur, sommeil, humeur, symptômes génito-urinaires, saignements), alertes, résumé 90 jours, export PDF                                                                                                                                                                                                                                            | `app/journeys/menopause.tsx`, `src/lib/menopause-report.ts` |
| Grossesse        | Datation par la DDR ou par la DPA confirmée par l’équipe (prioritaire), SA + jours et âge embryonnaire, repères de la semaine, journal, questions, signes d’alerte, « J’ai accouché » → post-partum                                                                                                                                                                              | `app/journeys/pregnancy.tsx`                                |
| Post-partum      | Semaines depuis la naissance, journal sans jugement sur l’alimentation du bébé, alerte urgente dès la sélection d’un saignement très abondant, ressources dépression du post-partum, bandeau d’accueil                                                                                                                                                                           | `app/journeys/postpartum.tsx`                               |
| Langues          | Français (référence), arabe, anglais, derja tunisienne ; langue du téléphone par défaut (arabe + Tunisie → derja) ; écriture de droite à gauche et icônes miroir vérifiées dans l’aperçu en derja ; fiches Academy versionnées par langue, chacune relue séparément                                                                                                              | `src/i18n/`, `shared/catalog/translations/`                 |

## 2. Fait mais non vérifié de bout en bout

| Élément                  | Ce qui manque                                                                                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Partage du PDF ménopause | Le bouton apparaît ; l'impression ou le partage n'ont pas été déclenchés.                                                                                                                       |
| Application native       | Rien n'a été lancé sur un téléphone Android ou iOS : rendu `expo-gl`, performances de la scène 3D et SQLCipher sont à valider sur appareil.                                                     |
| Jardin hors ligne        | Les opérations sont appliquées tout de suite et mises en file, puis rejouées sur l’état du serveur en cas de conflit (testé en unitaire) ; la coupure réseau n’a pas été simulée dans l’aperçu. |
| PostgreSQL de production | Le serveur est testé avec PGlite uniquement. Le pilote `postgres` n'a pas été lancé contre un vrai serveur PostgreSQL.                                                                          |

## 3. Reste à faire

### Bloquant avant des utilisatrices réelles

1. **Enregistrer l'approbation médicale.** Les 53 fiches, dont le guide de grossesse, ont été relues par la gynécologue du projet (19/12/2026). L'approbation reste à tracer dans le circuit de relecture (relectrice nommée, date) : tant qu'elle ne l'est pas, les fiches restent au statut `in_review` et invisibles en production.
2. **Hébergement de l'API** : choisir l'hébergeur (déclaration INPDP faite le 19/12/2026, selon l'équipe).
3. **Tests sur appareils** Android et iOS, dont un téléphone d'entrée de gamme pour la 3D.
4. **Service d'e-mail.** La réinitialisation du mot de passe est prête (code à 8 chiffres par e-mail, valable 15 minutes, comptes patientes seulement). Elle ne fonctionne qu'une fois `SMTP_URL`, `MAIL_FROM` et `PUBLIC_URL` renseignés sur le serveur.

### Avant d'ouvrir les langues aux patientes

La derja est ouverte aux patientes par décision du médecin référent (23/12/2026) ; ses fiches ne s'affichent qu'une fois publiées dans le tableau de bord, sinon le français les remplace. L'arabe et l'anglais restent réservés au développement (`SELECTABLE_LANGUAGES` dans `src/i18n/core.ts`). Les textes d'alerte en derja (symptômes, journal, mesures, mouvements et contractions, urgences) ont été validés par le médecin référent le 23/12/2026. Reste à faire pour les autres textes en derja, et avant d'ouvrir les deux autres langues :

1. **Relecture médicale par langue** des textes cliniques traduits avec assistance IA : symptômes et conseils associés, conseils de santé, articles de santé sexuelle, alertes des mesures et des journaux, signes d'alerte, guide de grossesse, les 47 autres fiches Academy et les 48 missions. Chaque fiche traduite est une version `in_review` distincte dans le panneau d'admin (filtre « Langue »).
2. **Relecture juridique** de la politique de confidentialité traduite (la version française prévaut).
3. **Vérification en conditions réelles** des missions traduites (titres, objectifs, quiz) : couvertes par les tests, pas encore parcourues dans l’aperçu avec un compte.
4. Les rapports PDF destinés au médecin restent en français.

### Améliorations prévues

- Modèles 3D réalisés par un·e artiste (glTF), si les formes procédurales ne suffisent plus.
- Notifications de mission (avec désactivation explicite, déjà mesurée par l'événement `notification_opt_out`).
- Messagerie réelle avec l'équipe soignante (l'écran actuel est une démonstration).
- Introduction avec le logo et la mascotte.
- Tableau de bord d'analyse plus riche, toujours à partir d'agrégats.
