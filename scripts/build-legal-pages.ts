/**
 * Builds the public pages the stores ask for, from the texts shown in the app:
 * - site/privacy.html: the privacy policy (Apple and Google require a public URL);
 * - site/delete-account.html: how to delete the account and the data (Google requires a web page).
 * Run: server/node_modules/.bin/tsx scripts/build-legal-pages.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { PRIVACY_POLICY, PRIVACY_POLICY_VERSION } from "../src/data/privacy-policy";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page(title: string, body: string): string {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} · Hawae Bloom</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #193B3B; background: #FFFBF7; line-height: 1.6; }
  main { max-width: 42rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
  h1 { color: #56364D; font-size: 1.9rem; line-height: 1.2; margin: 0 0 .25rem; }
  h2 { color: #0A5C5C; font-size: 1.15rem; margin: 2rem 0 .5rem; }
  .meta { color: #557070; font-size: .9rem; margin: 0 0 2rem; }
  li { margin-bottom: .5rem; }
</style>
</head>
<body><main>
${body}
</main></body>
</html>
`;
}

const policy = PRIVACY_POLICY.map(
  (section) =>
    `<h2>${escape(section.title)}</h2>\n${section.paragraphs.map((paragraph) => `<p>${escape(paragraph)}</p>`).join("\n")}`,
).join("\n");

const deletion = `<h1>Supprimer votre compte Hawae Bloom</h1>
<p class="meta">Delete your Hawae Bloom account</p>
<h2>Dans l’application</h2>
<ol>
  <li>Ouvrez Hawae Bloom et touchez votre initiale en haut de l’accueil (Profil).</li>
  <li>Touchez « Supprimer mon compte et mes données », puis confirmez avec votre mot de passe.</li>
</ol>
<p>La suppression est immédiate et définitive : les données de santé enregistrées sur le téléphone sont effacées, ainsi que votre compte, votre jardin, vos missions et vos récompenses sur le serveur Hawae Bloom. Rien n’est conservé.</p>
<h2>Sans l’application</h2>
<p>Si vous n’avez plus accès à l’application, écrivez à [adresse e-mail dédiée] depuis l’adresse de votre compte. Votre compte et les données du jardin sont supprimés sous 30 jours ; les données de santé, elles, n’ont jamais quitté votre téléphone.</p>
<h2>In English</h2>
<p>In the app: Profile › “Delete my account and my data”, then confirm with your password. Deletion is immediate and final, on the phone and on the Hawae Bloom server. Without the app, write to [dedicated e-mail address] from your account’s address: the account and garden data are deleted within 30 days.</p>`;

mkdirSync("site", { recursive: true });
writeFileSync(
  "site/privacy.html",
  page(
    "Politique de confidentialité",
    `<h1>Politique de confidentialité</h1>\n<p class="meta">Hawae Bloom · version du ${PRIVACY_POLICY_VERSION}</p>\n${policy}`,
  ),
);
writeFileSync("site/delete-account.html", page("Supprimer votre compte", deletion));
console.log("site/privacy.html and site/delete-account.html written");
