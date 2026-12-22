import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createAdmin, openTerminal } from "./create-admin";
import { hashPassword, ROLES, type Role } from "./auth";
import { seedCatalog } from "./catalog";
import { loadConfig } from "./config";
import { migrate, openPglite, openPostgres } from "./db";
import { exportReviews, importReviews, type ReviewsFile } from "./reviews";
import { audit } from "./services";
import { resetTwoFactor } from "./two-factor";

/**
 * Operations CLI:
 *   migrate                                       apply pending migrations
 *   seed                                          insert the catalogue (never overwrites reviewed content)
 *   create-admin                                  create the administrator's account (asks for everything)
 *   reset-2fa <email>                             lost phone: the 6-digit code is set up again at the next sign-in
 *   create-user <email> <role> <firstName>        create a staff account (password from HAWAE_NEW_PASSWORD)
 *   set-role <email> <role>                       change the role of an existing account
 *   export-reviews <file>                         write the medical reviews (approved, published) to a file
 *   import-reviews <file>                         apply them to this database, only where the text is identical
 */
const [command, ...args] = process.argv.slice(2);
const config = loadConfig();
const db = config.databaseUrl ? await openPostgres(config.databaseUrl) : await openPglite(config.pgliteDir);

try {
  if (command === "migrate") {
    console.log("Migrations appliquées :", await migrate(db));
  } else if (command === "seed") {
    await migrate(db);
    console.log("Catalogue :", await seedCatalog(db));
  } else if (command === "create-admin") {
    await migrate(db);
    const terminal = openTerminal();
    try {
      console.log(await createAdmin(db, terminal.ask));
      console.log(`Lancez le serveur, puis ouvrez http://localhost:${config.port}/admin/`);
    } finally {
      terminal.close();
    }
  } else if (command === "reset-2fa") {
    const [user] = await db.query<{ id: string }>("SELECT id FROM users WHERE lower(email) = $1", [
      (args[0] ?? "").toLowerCase(),
    ]);
    if (!user) throw new Error("Usage : reset-2fa <email> (aucun compte avec cette adresse)");
    await resetTwoFactor(db, user.id, null);
    console.log("Le code à 6 chiffres sera configuré de nouveau à la prochaine connexion.");
  } else if (command === "create-user") {
    const [email, role, firstName] = args;
    const password = process.env.HAWAE_NEW_PASSWORD;
    if (!email || !role || !firstName || !ROLES.includes(role as Role))
      throw new Error(`Usage : create-user <email> <${ROLES.join("|")}> <prénom>`);
    if (!password || password.length < 12)
      throw new Error(
        "Définissez HAWAE_NEW_PASSWORD (12 caractères minimum) : le mot de passe ne passe jamais en argument.",
      );
    await migrate(db);
    const id = randomUUID();
    await db.query("INSERT INTO users (id, email, password_hash, first_name, role) VALUES ($1, $2, $3, $4, $5)", [
      id,
      email.toLowerCase(),
      await hashPassword(password),
      firstName,
      role,
    ]);
    await audit(db, null, "admin.user.created", id, { role });
    console.log(`Compte ${role} créé : ${email}`);
  } else if (command === "set-role") {
    const [email, role] = args;
    if (!email || !ROLES.includes(role as Role)) throw new Error(`Usage : set-role <email> <${ROLES.join("|")}>`);
    await migrate(db);
    const [user] = await db.query<{ id: string }>(
      "UPDATE users SET role = $2, updated_at = now() WHERE lower(email) = $1 AND deleted_at IS NULL RETURNING id",
      [email.toLowerCase(), role],
    );
    if (!user) throw new Error("Aucun compte avec cette adresse.");
    await audit(db, null, "admin.team.role", user.id, { role });
    console.log(`${email} : rôle ${role}`);
  } else if (command === "export-reviews" || command === "import-reviews") {
    const [path] = args;
    if (!path) throw new Error(`Usage : ${command} <fichier.json>`);
    await migrate(db);
    await seedCatalog(db);
    if (command === "export-reviews") {
      const file = await exportReviews(db);
      await writeFile(path, JSON.stringify(file, null, 2), "utf8");
      console.log(`${file.contents.length} validation(s) exportée(s) dans ${path}`);
    } else {
      const report = await importReviews(db, JSON.parse(await readFile(path, "utf8")) as ReviewsFile);
      console.log(`Appliquées : ${report.applied.length} · déjà à jour : ${report.unchanged.length}`);
      if (report.different.length) console.log("Texte différent, à relire :", report.different.join(", "));
      if (report.missing.length) console.log("Absentes de cette base :", report.missing.join(", "));
    }
  } else {
    console.log(
      "Commandes : migrate | seed | create-admin | reset-2fa <email> | create-user <email> <role> <prénom> | set-role <email> <role> | export-reviews <fichier> | import-reviews <fichier>",
    );
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.close();
}
