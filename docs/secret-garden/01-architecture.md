# Hawae Bloom — Secret Garden & Life Stages · Audit et conception technique

Date : 19/12/2026 · Branche : `claude/mobile-app-audit-3c4436` · Statut : **conception validée, implémentation en cours** (voir `03-etat-implementation.md`).

## 1. Audit de l'existant (phase 1)

| Domaine                      | Constat                                                                                                                                                                                                                                              |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application                  | Expo SDK 57, React Native 0.86, React 19, TypeScript strict, Expo Router (onglets + pile). Build de développement obligatoire (SQLCipher).                                                                                                           |
| État                         | Contextes React : `AuthProvider`, `CycleProvider` (mode d'accompagnement, cycle, grossesse, PMA), `PatientDataProvider` (RDV, rappels, symptômes, mesures, messages, consentement), `PreferencesProvider` (thème, pays d'urgence).                   |
| Stockage                     | Données de santé dans SQLite chiffré SQLCipher (`src/lib/health-store.ts`), validées par zod et versionnées (`src/lib/persisted-state.ts`). Compte, session, consentement et préférences dans SecureStore. Web : `localStorage` (aperçu uniquement). |
| Authentification             | Compte **local** unique par téléphone (mot de passe haché). Aucun serveur.                                                                                                                                                                           |
| Backend / API / base serveur | **Aucun.** `EXPO_PUBLIC_API_URL` est prévu dans `.env.example` mais inutilisé.                                                                                                                                                                       |
| Navigation                   | 6 onglets visibles : Accueil, Suivi, Journal, RDV, Messages (démonstration), Intimité ; écrans masqués : profil, médecins, conseils ; pile : réglages, rappels, mesures, dossier, consentement, confidentialité.                                     |
| Design system                | `components/ui.tsx` (Page, Card, Eyebrow, ActionButton, DemoNotice…), `src/theme/colors.ts` (palette clair/sombre, contrastes AA), icônes Ionicons, cartes arrondies, typographie système très grasse.                                               |
| Profil disponible            | Prénom, mode d'accompagnement (cycle / grossesse / PMA), historique des règles, DDR de grossesse, protocole PMA. Pas d'âge ni de tranche d'âge.                                                                                                      |
| Contenus santé               | Conseils par mode (`care-content.ts`), sexologie (`sexual-health.ts`), triage des symptômes (`symptoms.ts`), tous sourcés (HAS, ACOG, ESHRE…).                                                                                                       |
| Tests et outillage           | Jest + jest-expo (85 tests), ESLint, Prettier, CI GitHub Actions (typecheck, lint, format, tests). Pas de build natif en CI.                                                                                                                         |
| Déploiement                  | Builds EAS (`eas.json`), aucun serveur déployé.                                                                                                                                                                                                      |
| Moteur 3D                    | Aucun.                                                                                                                                                                                                                                               |
| Projet voisin                | `haouaweb` (plateforme médecins, Next.js + MongoDB) : écarté par décision produit, le backend patient est **dédié**.                                                                                                                                 |

### Écarts entre l'existant et la spécification

1. La spécification exige une persistance et un tirage **côté serveur** : il faut créer un backend.
2. L'authentification locale doit devenir une authentification serveur **sans créer un second système** : le compte local est migré vers le compte serveur, et l'écran de connexion reste le même.
3. Il n'y a ni tranche d'âge ni étape de vie dans le profil : à ajouter, en **facultatif**.
4. Aucun contenu éducatif n'a de cycle de relecture (relecteur, dates, version, statut) : à créer.

## 2. Décisions d'architecture (phase 2)

### 2.1 Backend dédié — `server/`

- **Node.js 22 + Fastify 5 + PostgreSQL**, ORM **Drizzle** (migrations SQL versionnées), validation **zod** (déjà utilisée par l'app).
- **PGlite** (PostgreSQL en WebAssembly) pour le développement local et les tests : aucune dépendance à Docker.
- Authentification : mots de passe **Argon2id**, jeton d'accès JWT court (15 min, `jose`) et jeton de rafraîchissement opaque, haché en base et renouvelé à chaque usage (révocable).
- Contrôle d'accès par rôles : `patient`, `game_admin` (missions, objets, rareté, collections), `medical_reviewer` (seul habilité à valider et publier un contenu médical), `analyst` (statistiques agrégées).
- Toutes les routes patientes déduisent l'utilisatrice **du jeton** : aucun identifiant d'utilisatrice dans les URL, donc aucune IDOR possible.
- Même dépôt, dossier `server/` avec son propre `package.json` (l'app Expo n'embarque aucune dépendance serveur).

### 2.2 Code métier partagé — `shared/`

Les moteurs sont écrits en **TypeScript pur**, sans React ni dépendance native, et utilisés à la fois par le serveur (source de vérité) et par l'app (affichage hors ligne, aperçu) :
`life-stage-engine`, `mission-engine` (éligibilité, sécurité, temps de repos, tirage, machine à états), `reward-engine` (rareté, doublons, alternatives), `garden-engine` (génération à partir d'une graine, placement, croissance, zones), `random` (générateur pseudo-aléatoire à graine, testable), ainsi que le catalogue (missions, contenus, objets, collections).

### 2.3 Répartition des données : minimisation

| Donnée                                                                                                                           | Où                                                                                                                     | Pourquoi                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Symptômes, mesures, humeur, journaux grossesse / post-partum / ménopause, DDR, règles                                            | **Téléphone uniquement** (SQLCipher)                                                                                   | Données de santé : jamais envoyées au serveur.                                               |
| Compte, consentements (version, date)                                                                                            | Serveur                                                                                                                | Authentification.                                                                            |
| Centres d'intérêt « étapes de vie » choisis (ex. `pregnancy`, `menopause`), tranche d'âge facultative, préférences de catégories | Serveur, **sous forme d'indicateurs d'éligibilité**, uniquement avec le consentement « personnalisation des missions » | Nécessaire au tirage côté serveur. Révocable à tout moment, ce qui supprime les indicateurs. |
| Jardin, inventaire, missions, récompenses, collections                                                                           | Serveur (cache local hors ligne)                                                                                       | Exigence de persistance. Ne révèle aucun état de santé.                                      |
| Analytique                                                                                                                       | Serveur, agrégats quotidiens                                                                                           | Aucun identifiant ni donnée de santé transmis à un tiers.                                    |

La semaine de grossesse sert à adapter le contenu **sur le téléphone** : le serveur ne reçoit que l'indicateur d'intérêt « grossesse », jamais la date ni le terme.

### 2.4 3D — `@react-three/fiber/native` + `three` + `expo-gl`

- Reste dans l'écosystème React de l'app, sans moteur externe (Unity ou Godot imposeraient une seconde application embarquée, des dizaines de Mo et un autre langage).
- Objets 3D **générés par code** (géométries basses, instanciées) : aucun gros fichier à télécharger. Chargement progressif par zone.
- Caméra isométrique avec rotation douce et zoom limité, sélection par toucher, mode économie (pas d'ombres, géométries simplifiées, 30 i/s).
- **Repli 2D** (vue en plan, même état) si le rendu 3D est indisponible, si le mode « réduire les animations » est actif, ou sur le web. Le jardin ne bloque jamais l'accès aux fonctions de santé.

### 2.5 Navigation

L'onglet « Messages » (démonstration) cède sa place à l'onglet **Jardin** ; la messagerie reste accessible depuis l'accueil et le profil. Six onglets au total : Accueil, Suivi, Journal, **Jardin**, RDV, Intimité. Missions, Collections et Bloom Academy sont des écrans de la pile, ouverts depuis le Jardin et l'Accueil. L'accueil affiche un aperçu compact du jardin et la mission du jour.

### 2.6 Validation médicale

Chaque contenu éducatif porte : identifiant, version, catégorie, population cible, références, auteur, relecteur, date de validation, date de prochaine relecture et statut (`draft` → `in_review` → `approved` → `published` → `archived`). Seul un `medical_reviewer` peut passer un contenu à `approved`, et la publication exige ce statut. Une mission n'est **tirable que si son contenu est publié et que sa date de relecture n'est pas dépassée**. Les contenus livrés dans ce dépôt sont des **projets** (`in_review`) : en production, aucune mission n'est proposée tant qu'une relectrice ne les a pas validés dans l'admin. En développement, `ALLOW_UNREVIEWED_CONTENT=true` les rend visibles, avec un bandeau « contenu non relu ».

## 3. Modules

```
shared/
  random.ts                 PRNG à graine (mulberry32), tirage pondéré
  life-stages.ts            7 étapes de vie, chevauchements, éligibilité
  missions/engine.ts        filtres, temps de repos, tirage, machine à états
  rewards/engine.ts         rareté configurable, doublons, alternatives
  garden/engine.ts          graine, terrain, zones, placement, croissance
  catalog/*.ts              missions, contenus éducatifs, objets, collections
server/
  src/db/schema.ts          tables Drizzle
  drizzle/*.sql             migrations
  src/auth/*                inscription, connexion, rafraîchissement, rôles
  src/routes/*              API patiente, admin, analytique
  admin/                    interface d'administration minimale (HTML)
app (Expo)
  src/lib/api-client.ts     client HTTP authentifié, file hors ligne
  src/state/bloom-context.tsx   jardin, missions, inventaire, synchro
  app/(tabs)/garden.tsx     jardin 3D / repli 2D
  app/missions.tsx · app/collections.tsx · app/academy/*
  app/journeys/*            grossesse, post-partum, ménopause
```

## 4. Modèle de données (PostgreSQL)

| Table                              | Rôle                                                                                               | Contraintes principales                                          |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `users`                            | Compte (e-mail, hachage Argon2id, rôle, dates)                                                     | e-mail unique (insensible à la casse)                            |
| `refresh_tokens`                   | Sessions révocables                                                                                | hachage unique, FK `users`, index `user_id`                      |
| `consents`                         | Consentements versionnés (confidentialité, personnalisation)                                       | FK, index `(user_id, kind)`                                      |
| `profiles`                         | Tranche d'âge, centres d'intérêt « étapes de vie », préférences de catégories, sujets exclus       | PK = `user_id` (1-1, jamais dupliqué)                            |
| `education_contents`               | Contenus médicaux versionnés et leur cycle de relecture                                            | `(slug, version)` unique                                         |
| `missions`                         | Catalogue : catégorie, éligibilité, exclusions, temps de repos, critère de complétion, contenu lié | `slug` unique, FK contenu                                        |
| `garden_objects`                   | Catalogue des objets 3D (type, rareté, collection, zone, étapes de croissance)                     | `slug` unique                                                    |
| `collections` / `collection_items` | Collections thématiques                                                                            | FK, unique `(collection_id, object_id)`                          |
| `reward_config`                    | Probabilités de rareté, plafond de doublons                                                        | une ligne active                                                 |
| `gardens`                          | Un jardin par utilisatrice : graine, version, zones débloquées                                     | **unique `user_id`**                                             |
| `garden_items`                     | Objets placés (position, rotation, croissance)                                                     | FK jardin, index                                                 |
| `inventory`                        | Objets possédés et non placés, quantité                                                            | unique `(user_id, object_id)`                                    |
| `user_missions`                    | Missions proposées et leur état                                                                    | index `(user_id, state)`, unique partiel « une mission du jour » |
| `reward_transactions`              | Journal des récompenses                                                                            | **unique `(user_id, idempotency_key)`**                          |
| `audit_log`                        | Opérations sensibles (connexion, consentements, publication médicale, export, suppression)         | index `(actor_id, created_at)`                                   |
| `analytics_daily`                  | Agrégats quotidiens anonymes                                                                       | unique `(day, metric, dimension)`                                |

## 5. Algorithmes clés

**Tirage de mission** (serveur, testable par graine) : profil et consentements → missions publiées dont le contenu est valide → éligibilité (étapes de vie, tranche d'âge) → exclusions de sécurité (ex. aucune mission de grossesse sans l'intérêt « grossesse » ; aucun sujet exclu par l'utilisatrice) → temps de repos → préférences (pondération, jamais d'exclusion forcée) → tirage uniforme pondéré → proposition. Passer ou reporter une mission n'a **aucune** conséquence.

**Machine à états** : `AVAILABLE → OFFERED → ACCEPTED → IN_PROGRESS → COMPLETED` ; `OFFERED|ACCEPTED|IN_PROGRESS → SKIPPED` ; `OFFERED|ACCEPTED|IN_PROGRESS → EXPIRED`. Toute autre transition est refusée et chaque transition est horodatée.

**Récompense** : tirage de la rareté selon `reward_config` (60 / 25 / 12 / 3 par défaut), puis d'un objet non possédé de cette rareté ; si tout est possédé, rareté voisine ; sinon récompense éducative ou graine alternative. L'attribution se fait dans **une transaction** et la clé d'idempotence (`mission:<id>`) rend toute répétition sans effet.

**Validation de complétion** : le serveur vérifie le critère de la mission (lecture du contenu pendant une durée minimale, réponses au quiz, ou déclaration volontaire pour les missions d'action comme la respiration). Aucune complétion ne dépend d'une donnée de santé.

## 6. Ce que la gamification ne fait jamais

Récompenser une mesure, un résultat d'examen, une croissance fœtale, l'absence de complication ou la divulgation d'une information sensible ; afficher un état de santé dans le jardin ; bloquer une information de santé essentielle derrière une mission ; culpabiliser (pas de série perdue, pas de pénalité, pas de compte à rebours) ; vendre des récompenses aléatoires.
