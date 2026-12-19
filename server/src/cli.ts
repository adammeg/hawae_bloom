import { randomUUID } from "node:crypto";
import { hashPassword, ROLES, type Role } from "./auth";
import { seedCatalog } from "./catalog";
import { loadConfig } from "./config";
import { migrate, openPglite, openPostgres } from "./db";
import { audit } from "./services";

/**
 * Operations CLI:
 *   migrate                                       apply pending migrations
 *   seed                                          insert the catalogue (never overwrites reviewed content)
 *   create-user <email> <role> <firstName>        create a staff account (password from HAWAE_NEW_PASSWORD)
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
  } else {
    console.log("Commandes : migrate | seed | create-user <email> <role> <prénom>");
  }
} finally {
  await db.close();
}
