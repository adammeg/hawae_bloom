# Jardin secret Bloom — API, déploiement et sécurité

Date : 19/12/2026 · Branche : `claude/mobile-app-audit-3c4436`. Voir aussi `01-architecture.md` (conception) et `03-etat-implementation.md` (ce qui est fait et ce qui reste à faire).

## 1. Lancer en local

Le backend « Bloom API » est dans `server/` : Node 22+, Fastify 5, PostgreSQL. En local, PostgreSQL tourne en WebAssembly (PGlite), sans rien installer.

```powershell
cd server; npm.cmd install; Copy-Item .env.example .env
```

```powershell
npm.cmd --prefix server run dev
```

L'API écoute sur `http://localhost:3000`. Le panneau d'administration se trouve sur `http://localhost:3000/admin/`. Les migrations et le catalogue (objets, collections, missions, fiches) sont appliqués au démarrage.

L'application lit l'adresse de l'API dans `EXPO_PUBLIC_API_URL` (fichier `.env` à la racine, non versionné) :

```text
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Sur un téléphone, remplacez `localhost` par l'adresse IP du poste.

Créer un compte d'équipe, **serveur arrêté** (la base locale ne s'ouvre que dans un seul processus à la fois). Le mot de passe (12 caractères minimum) est lu dans une variable d'environnement, jamais en argument :

```powershell
$secret = Read-Host "Mot de passe" -AsSecureString; $env:HAWAE_NEW_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret))
```

```powershell
npm.cmd --prefix server run create-user -- relectrice@exemple.tn medical_reviewer Prénom
```

```powershell
Remove-Item Env:HAWAE_NEW_PASSWORD
```

Relecture dans le panneau : filtrez sur `in_review`, lisez chaque fiche (« Lire »), cochez celles que vous validez, puis « Valider la sélection » (nom et qualité saisis une fois, une entrée d'audit par fiche) et « Publier la sélection ». Les repères de grossesse semaine par semaine sont la fiche `pregnancy-weekly-guide` : l'application ne retire la mention « en relecture » que si le texte publié est identique à celui qu'elle contient.

Transférer les validations de la base locale vers la production, sans les refaire. Sur l'ordinateur de la relectrice, **serveur arrêté** :

```powershell
npm.cmd --prefix server run export-reviews -- validations.json
```

Puis, avec `DATABASE_URL` pointant vers la production :

```powershell
npm.cmd --prefix server run import-reviews -- validations.json
```

Le nom de la relectrice, la date de validation et la date de relecture prévue sont conservés. Une validation n'est appliquée que si le texte est identique ; sinon la fiche est listée « à relire » et reste inchangée. Relancer l'import est sans effet. Le chemin du fichier part du dossier `server`.

Les rôles disponibles sont `medical_reviewer` (validation scientifique) et `game_admin` (missions, objets, probabilités). Les deux permissions sont distinctes.

## 2. Comptes et liaison avec l'application

L'application garde son compte local, inchangé. À l'inscription ou à la connexion, elle crée ou ouvre un compte Bloom avec le même e-mail et le même mot de passe (`src/lib/api-client.ts`, `linkServerAccount`). Il n'existe donc pas de second parcours d'authentification pour l'utilisatrice.

- Jeton d'accès : JWT HS256, valable 15 minutes.
- Jeton de rafraîchissement : rotatif, stocké haché côté serveur. S'il est réutilisé, toute la famille de jetons est révoquée. Exception : pendant 24 h, si le jeton suivant n'a jamais servi (réponse perdue sur un réseau instable), ce dernier est annulé et un nouveau est émis.
- Mots de passe : hachés avec Argon2id.
- Côté téléphone, les jetons sont rangés dans SecureStore.

Si l'API est injoignable, le jardin et les missions affichent un état indisponible. Le reste de l'application (cycle, journaux, rendez-vous) continue de fonctionner.

## 3. Points d'accès

Toutes les routes `/v1` sauf l'authentification exigent `Authorization: Bearer <jeton d'accès>`. Les corps de requête sont validés strictement (zod `.strict()`) : un champ inconnu est refusé.

### Compte et confidentialité

| Méthode | Route                                     | Rôle                                                                         |
| ------- | ----------------------------------------- | ---------------------------------------------------------------------------- |
| POST    | `/v1/auth/register`, `/login`, `/refresh` | Inscription, connexion, rotation des jetons (limitées en débit)              |
| POST    | `/v1/auth/logout`                         | Révoque le jeton de rafraîchissement                                         |
| GET     | `/v1/me`                                  | Compte, consentements, rôles                                                 |
| POST    | `/v1/me/consents`                         | Enregistre ou retire un consentement (horodaté, versionné)                   |
| GET     | `/v1/me/export`                           | Export de toutes les données détenues par le serveur (droit d'accès, INPDP)  |
| DELETE  | `/v1/me`                                  | Suppression définitive du compte (mot de passe exigé)                        |
| GET/PUT | `/v1/profile`                             | Étapes de vie et centres d'intérêt, déclarés par l'utilisatrice, facultatifs |
| POST    | `/v1/profile/sections/:section/complete`  | Section de profil complétée : récompense **toujours commune**                |

### Jardin, missions, récompenses

| Méthode | Route                                           | Rôle                                                                                  |
| ------- | ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| GET     | `/v1/garden`                                    | Jardin, inventaire, zones ouvertes                                                    |
| POST    | `/v1/garden/operations`                         | Poser, déplacer ou ranger un objet (versionné : un conflit renvoie 409)               |
| GET     | `/v1/missions/today`                            | Mission du jour, tirée côté serveur une fois par jour                                 |
| POST    | `/v1/missions/extra`                            | Une découverte supplémentaire, sans récompense                                        |
| GET     | `/v1/missions`                                  | Historique                                                                            |
| POST    | `/v1/missions/:id/accept`, `/postpone`, `/skip` | Transitions de la machine à états, sans pénalité                                      |
| POST    | `/v1/missions/:id/complete`                     | Validation (durée de lecture, quiz ou déclaration) puis tirage, avec `idempotencyKey` |
| GET     | `/v1/rewards`                                   | Historique des récompenses et progression des collections                             |
| GET     | `/v1/academy`, `/v1/academy/:slug`              | Fiches **publiées** uniquement, filtrées selon les étapes de vie                      |
| POST    | `/v1/events`                                    | Mesures d'usage agrégées : liste fermée d'événements, aucune donnée de santé          |

Les récompenses sont tirées **sur le serveur** avec la grille 60 / 25 / 12 / 3 (commun / rare / épique / légendaire), modifiable par l'administration. Une même `idempotencyKey` renvoie la même récompense. Une mission ne peut être récompensée qu'une fois (contrainte unique en base). Rien ne s'achète : il n'existe aucune récompense aléatoire payante.

### Administration (`/v1/admin/*`)

| Rôle               | Peut                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `game_admin`       | Missions (créer, modifier, activer), objets, collections, probabilités, statistiques agrégées |
| `medical_reviewer` | Relire, renvoyer, **approuver**, publier, archiver les fiches                                 |

Une fiche suit le cycle `draft → in_review → approved → published`. Seul un `medical_reviewer` peut approuver puis publier. Chaque version conserve l'auteur, la relectrice, les dates et les références.

## 4. Déployer

```powershell
npm.cmd --prefix server run build
```

```powershell
npm.cmd --prefix server start
```

Variables d'environnement obligatoires en production (`NODE_ENV=production`) :

| Variable                   | Exigence                                                         |
| -------------------------- | ---------------------------------------------------------------- |
| `DATABASE_URL`             | PostgreSQL 15+ ; obligatoire, le serveur refuse de démarrer sans |
| `JWT_SECRET`               | 32 caractères aléatoires ou plus                                 |
| `ANALYTICS_SALT`           | Sel secret pour les identifiants de mesure                       |
| `CORS_ORIGINS`             | Liste exacte des origines autorisées                             |
| `TRUSTED_PROXY_HOPS`       | Nombre de proxys devant l'API (1 par défaut)                     |
| `ALLOW_UNREVIEWED_CONTENT` | Interdit : le serveur refuse de démarrer s'il vaut `true`        |

Hébergement : les données de compte sont des données personnelles liées à la santé (étapes de vie déclarées). L'hébergement et le traitement doivent être déclarés à l'INPDP (loi organique 2004-63) avant toute mise en service avec de vraies utilisatrices. Placez l'API derrière HTTPS, avec un reverse proxy qui transmet l'adresse IP réelle, sinon la limitation de débit perd son effet. `TRUSTED_PROXY_HOPS` doit être le nombre exact de proxys : trop haut, un client pourrait choisir son adresse.

Limites réglables : `AUTH_RATE_LIMIT_PER_MINUTE` (10 connexions par minute et par IP), `REFRESH_RATE_LIMIT_PER_MINUTE` (300 renouvellements), `MAX_FAILED_LOGINS` (10 échecs par compte en 15 minutes). `/health` répond 503 si la base ne répond pas.

## 5. Revue de sécurité

| Sujet           | Mesure en place                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Minimisation    | Cycles, symptômes, grossesse, journaux et mesures restent sur le téléphone (SQLCipher). Le serveur n'en reçoit aucun.                                   |
| Couche ludique  | Aucune mission ne récompense un résultat clinique ou la déclaration d'une information sensible. La complétion de profil donne toujours un objet commun. |
| Étapes de vie   | Déclarées et modifiables par l'utilisatrice ; jamais déduites de l'âge. Les suggestions demandent une confirmation.                                     |
| Accès           | Contrôle de propriété sur chaque ressource (mission, jardin) ; rôles d'équipe vérifiés à chaque route d'administration.                                 |
| Injection       | SQL paramétré uniquement ; validation stricte des entrées.                                                                                              |
| Session         | Jetons courts, rotation, détection de réutilisation, révocation à la déconnexion et à la suppression.                                                   |
| Abus            | Limitation de débit par IP et par compte sur l'authentification et la suppression.                                                                      |
| En-têtes        | Helmet (CSP stricte sur le panneau d'administration), CORS restreint.                                                                                   |
| Mesures d'usage | Agrégats quotidiens par événement, identifiant salé ; aucun service d'analyse tiers.                                                                    |
| Contenu médical | Publication impossible sans approbation d'une relectrice ; mode « non relu » interdit en production.                                                    |
| Erreurs         | Messages génériques côté client ; détails uniquement dans les journaux serveur.                                                                         |

## 6. Vérifications

```powershell
npm.cmd --prefix server run typecheck
```

```powershell
npm.cmd --prefix server test
```

Les deux tournent aussi en CI (job « Bloom API »), avec le build de production.
