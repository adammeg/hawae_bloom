# HawaeMD Patiente

Application mobile Expo destinée aux patientes. Cette première version fonctionne avec des données locales et statiques.

## Fonctionnalités

- tableau de bord personnel ;
- onboarding de première ouverture avec prénom et dernier début de règles ;
- calendrier menstruel avec règles, prochaine période, fenêtre fertile et ovulation estimées ;
- préférences de cycle conservées localement ;
- annuaire statique de médecins HawaeMD, prêt à être remplacé par une API ;
- conseils grossesse filtrés par trimestre ;
- interface HawaeMD féminine, moderne et accessible.

## Lancer l'application

Les données de santé sont stockées dans une base SQLite **chiffrée** (SQLCipher). SQLCipher n'existe pas dans Expo Go : l'application mobile se lance dans un **build de développement**.

```powershell
npm.cmd install
```

Build de développement local (Android Studio ou Xcode requis) :

```powershell
npm.cmd run android
```

Ou build de développement dans le cloud avec EAS (compte Expo requis), à installer une fois sur le téléphone :

```powershell
npx eas-cli build --profile development --platform android
```

Ensuite, à chaque session :

```powershell
npm.cmd start
```

Dans Expo Go, l'application refuse volontairement de lire ou d'écrire des données de santé (écran « Vos données n'ont pas pu être lues »).

Aperçu web : `npm.cmd run web`. Sur le web, les données restent dans le `localStorage` du navigateur, **non chiffrées** : ne l'utilisez jamais avec de vraies données de patientes.

## Stockage et sécurité

| Donnée                                                   | Mobile                                               | Web (aperçu)   |
| -------------------------------------------------------- | ---------------------------------------------------- | -------------- |
| Cycle, grossesse, PMA, symptômes, mesures, rappels, RDV… | SQLite chiffré SQLCipher (`src/lib/health-store.ts`) | `localStorage` |
| Clé de chiffrement (256 bits, générée sur le téléphone)  | Keychain / Keystore via SecureStore                  | —              |
| Compte local (mot de passe haché), session, préférences  | SecureStore                                          | `localStorage` |

- Les données sont validées (zod) et versionnées à chaque lecture (`src/lib/persisted-state.ts`). Une lecture en échec n'écrase jamais les données.
- Les données des versions précédentes, stockées dans SecureStore, sont déplacées automatiquement dans la base chiffrée à la première lecture.

## Vérifications

```powershell
npm.cmd run typecheck
```

```powershell
npm.cmd run lint
```

```powershell
npm.cmd test
```

Ces trois vérifications tournent aussi en CI (`.github/workflows/ci.yml`).

## Jardin secret Bloom et étapes de vie

L'onglet **Jardin** et les écrans Missions, Collections, Bloom Academy et Mes parcours de vie (grossesse, post-partum, ménopause) s'appuient sur une API dédiée, dans `server/`. Les données de santé ne quittent pas le téléphone : le serveur ne détient que le compte, les consentements, le jardin, les missions et les récompenses.

```powershell
npm.cmd --prefix server install
```

```powershell
npm.cmd --prefix server run dev
```

Puis ajoutez `EXPO_PUBLIC_API_URL=http://localhost:3000` dans `.env`. Documentation :

- `docs/secret-garden/01-architecture.md` : conception ;
- `docs/secret-garden/02-api-et-deploiement.md` : API, déploiement, revue de sécurité ;
- `docs/secret-garden/03-etat-implementation.md` : ce qui est fait, vérifié, et ce qui reste à faire.

Les fiches médicales ne sont pas encore relues : elles ne sont visibles qu'en développement.

## Langues

L'application est disponible en français (référence), arabe, anglais et derja tunisienne. Elle s'ouvre dans la langue du téléphone ; un changement de langue relance l'application. Les textes sont dans `src/i18n/texts/` (mêmes clés imposées par TypeScript dans chaque langue) et les fiches traduites dans `shared/catalog/translations/`. Chaque fiche traduite est relue séparément : tant que sa version n'est pas publiée, la patiente voit la version française publiée. Le choix de la langue n'est proposé qu'en développement jusqu'à la relecture des traductions cliniques.

## Préparer l'API

Les écrans ne lisent pas directement des constantes :

- `src/data/doctors.ts` expose `listDoctors()` ;
- `src/data/care-content.ts` expose `tipsForMode()` ;
- `.env.example` prépare `EXPO_PUBLIC_API_URL`.

Lorsque le contrat API sera fourni, ces fonctions pourront être remplacées par un client HTTP sans modifier les composants visuels.

## Avertissement

Les estimations du cycle et les conseils sont informatifs. L'application ne remplace pas une consultation médicale, une contraception ou une prise en charge d'urgence.
