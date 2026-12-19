# Publication sur l'App Store et Google Play — liste de contrôle

État au 19/12/2026. ✅ fait dans le code · ⬜ à faire par l'équipe.

## Avant toute soumission

- ⬜ **Relecture médicale** par une gynécologue exerçant en Tunisie : contenus, signes d'alerte du journal (`src/data/symptoms.ts`), seuils d'alerte des mesures (`src/lib/measurement-alerts.ts`), facteurs de conversion (`src/lib/lab-units.ts`), numéros d'urgence (`src/data/emergency-numbers.ts`).
- ⬜ **Relecture juridique** de la politique de confidentialité (`src/data/privacy-policy.ts`) et complétion des champs entre crochets (raison sociale, contact). Toute modification importante : changer `PRIVACY_POLICY_VERSION` pour redemander l'accord.
- ⬜ **Déclaration INPDP** (Tunisie, loi organique n° 2004-63) : le traitement de données de santé est soumis à autorisation préalable.
- ⬜ **Qualification réglementaire** : le journal oriente vers les urgences selon les symptômes. Selon les marchés visés et la façon dont l'app est présentée, il peut s'agir d'un dispositif médical logiciel (classe IIa en Europe). À trancher avant toute communication.
- ⬜ Héberger la politique de confidentialité à une **URL publique** (exigée par les deux stores).
- ⬜ Tester un **build de développement** sur iPhone et Android : base chiffrée, migration depuis la version 0.1, notifications écran verrouillé, export PDF.

## Fait dans l'application

- ✅ Icône, icône adaptative Android (avec couche monochrome), écran de démarrage clair et sombre (`assets/images`, générés depuis le logo — à remplacer par les fichiers du graphiste si besoin).
- ✅ Suppression du compte et de toutes les données dans l'app (Profil › Supprimer mon compte et mes données) — exigence Apple 5.1.1(v).
- ✅ Consentement explicite à la politique à l'inscription, et pour les comptes existants à la prochaine ouverture.
- ✅ Données de santé chiffrées sur l'appareil (SQLCipher), aucune donnée envoyée à un serveur.
- ✅ Aucune permission inutile (la permission Photos, jamais utilisée, a été retirée).
- ✅ Sauvegarde Android désactivée (`allowBackup: false`) : la clé du Keystore n'étant pas sauvegardée, une base restaurée sur un autre téléphone serait illisible.
- ✅ iPhone uniquement (`supportsTablet: false`) tant que l'interface n'est pas adaptée aux tablettes.
- ✅ Profils de build EAS (`eas.json`).

## App Store Connect — « Confidentialité de l'app »

Tant que l'app ne communique avec aucun serveur, les données restent sur l'appareil : Apple ne les considère pas comme « collectées ». Réponse : **Données non collectées**. À revoir dès la connexion à l'API HawaeMD (Santé et forme, Coordonnées, Identifiants, liées à l'identité, non utilisées pour le suivi publicitaire).

- Catégorie : Médecine ou Santé et forme.
- Classification d'âge : contenus médicaux et sexualité (onglet Sexologie) — répondre en conséquence (probablement 17+).
- Notes de révision : expliquer que la messagerie, la prise de RDV et le partage sont des démonstrations clairement signalées dans l'app, et fournir un compte de test.

## Google Play — « Sécurité des données »

- Collecte : **aucune donnée collectée ni partagée** tant qu'aucun serveur n'est utilisé (même raisonnement). À revoir avec l'API.
- Formulaire **Applications de santé** (obligatoire) : déclarer les fonctionnalités (suivi du cycle, grossesse, PMA, symptômes, rappels de médicaments).
- Permission notifications (Android 13+) : demandée au moment où la patiente active les rappels.
- Public cible : adultes.

## Points techniques restants

- ⬜ Passage au SDK Expo 57 vérifié sur appareil (correction d'une régression mémoire du moteur Hermes dans le SDK 56).
- ⬜ Mode sombre : quelques couleurs codées en dur ne suivent pas le thème sombre.
- ⬜ Traductions arabe et anglaise complètes et relues (l'app est en français uniquement pour l'instant).
