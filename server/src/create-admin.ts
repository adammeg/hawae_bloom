import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { z } from "zod";
import { hashPassword } from "./auth";
import type { Db } from "./db";
import { audit } from "./services";

type Ask = (question: string, options?: { hidden?: boolean }) => Promise<string>;

/** Questions in the terminal; a password is never displayed nor passed as an argument. */
export function openTerminal(): { ask: Ask; close: () => void } {
  let hidden = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  });
  const terminal = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
  const lines = terminal[Symbol.asyncIterator]();
  return {
    ask: async (question, options) => {
      process.stdout.write(question);
      hidden = options?.hidden ?? false;
      const line = await lines.next();
      if (hidden) process.stdout.write("\n");
      hidden = false;
      if (line.done) throw new Error("Saisie interrompue : rien n'a été enregistré.");
      return line.value.trim();
    },
    close: () => terminal.close(),
  };
}

/** Creates the administrator's account, or gives full access to an existing one (its password is kept). */
export async function createAdmin(db: Db, ask: Ask): Promise<string> {
  const email = (await ask("Adresse e-mail : ")).toLowerCase();
  if (!z.string().email().max(254).safeParse(email).success) throw new Error("Cette adresse e-mail n'est pas valide.");
  const [existing] = await db.query<{ id: string }>(
    "SELECT id FROM users WHERE lower(email) = $1 AND deleted_at IS NULL",
    [email],
  );
  if (existing) {
    await db.query("UPDATE users SET role = 'admin', updated_at = now() WHERE id = $1", [existing.id]);
    await audit(db, null, "admin.team.role", existing.id, { role: "admin" });
    return `${email} a maintenant l'accès complet, avec son mot de passe actuel.`;
  }
  const firstName = await ask("Prénom : ");
  if (firstName.length < 1 || firstName.length > 40) throw new Error("Le prénom doit faire de 1 à 40 caractères.");
  const password = await ask("Mot de passe (12 caractères minimum, il ne s'affiche pas) : ", { hidden: true });
  if (password.length < 12 || password.length > 200)
    throw new Error("Le mot de passe doit faire au moins 12 caractères.");
  if ((await ask("Encore une fois : ", { hidden: true })) !== password)
    throw new Error("Les deux mots de passe sont différents.");
  const id = randomUUID();
  await db.query("INSERT INTO users (id, email, password_hash, first_name, role) VALUES ($1, $2, $3, $4, 'admin')", [
    id,
    email,
    await hashPassword(password),
    firstName,
  ]);
  await audit(db, null, "admin.user.created", id, { role: "admin" });
  return `Compte créé pour ${email}, avec l'accès complet.`;
}
