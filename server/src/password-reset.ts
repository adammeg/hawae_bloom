import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type { ServerConfig } from "./config";
import type { Db, Queryable } from "./db";
import type { MailMessage, Mailer } from "./newsletter";

export const RESET_CODE_MINUTES = 15;
export const RESET_MAX_ATTEMPTS = 5;
/** Requests per address and per hour. With 8 digits, 25 guesses an hour stay hopeless. */
export const RESET_MAX_REQUESTS = 5;
export const RESET_LANGUAGES = ["fr", "ar", "en", "aeb"] as const;
export type ResetLanguage = (typeof RESET_LANGUAGES)[number];

const TEXTS: Record<ResetLanguage, { subject: string; intro: string; valid: string; ignore: string }> = {
  fr: {
    subject: "Votre code Hawae Bloom",
    intro: "Voici le code pour choisir un nouveau mot de passe :",
    valid: `Il est valable ${RESET_CODE_MINUTES} minutes. Ne le donnez à personne : notre équipe ne vous le demandera jamais.`,
    ignore: "Vous n'avez rien demandé ? Ignorez cet e-mail, votre mot de passe ne change pas.",
  },
  en: {
    subject: "Your Hawae Bloom code",
    intro: "Here is the code to choose a new password:",
    valid: `It is valid for ${RESET_CODE_MINUTES} minutes. Do not give it to anyone: our team will never ask for it.`,
    ignore: "You did not ask for this? Ignore this e-mail, your password does not change.",
  },
  ar: {
    subject: "رمز Hawae Bloom الخاص بكِ",
    intro: "هذا هو الرمز لاختيار كلمة مرور جديدة:",
    valid: `الرمز صالح لمدة ${RESET_CODE_MINUTES} دقيقة. لا تعطيه لأحد: لن يطلبه منكِ فريقنا أبدًا.`,
    ignore: "لم تطلبي شيئًا؟ تجاهلي هذه الرسالة، كلمة مروركِ لم تتغيّر.",
  },
  aeb: {
    subject: "الكود متاعك في Hawae Bloom",
    intro: "هاذا الكود باش تختاري كلمة سرّ جديدة:",
    valid: `يصلح ${RESET_CODE_MINUTES} دقيقة. ما تعطيه لحتى حد: الفريق متاعنا عمرو ما يطلبو منّك.`,
    ignore: "ما طلبتي شي؟ ما تعملي شي، كلمة السرّ متاعك ما تبدّلتش.",
  },
};

export function resetMail(to: string, code: string, language: ResetLanguage): MailMessage {
  const text = TEXTS[language];
  const rtl = language === "ar" || language === "aeb";
  return {
    to,
    subject: text.subject,
    text: [text.intro, code, text.valid, text.ignore, "Hawae Bloom"].join("\n\n"),
    html: `<div dir="${rtl ? "rtl" : "ltr"}" style="font-family:sans-serif;font-size:16px;line-height:1.5;color:#17383a">
<p>${text.intro}</p>
<p dir="ltr" style="font-size:30px;font-weight:bold;letter-spacing:4px">${code}</p>
<p>${text.valid}</p>
<p>${text.ignore}</p>
<p>Hawae Bloom</p></div>`,
  };
}

const hashCode = (config: ServerConfig, userId: string, code: string) =>
  createHmac("sha256", config.jwtSecret).update(`password-reset:${userId}:${code}`).digest("hex");

/**
 * Sends a code if a patient has this address. Team accounts are left out: a
 * mailbox must not be enough to reach the dashboard (an administrator resets them).
 */
export async function sendResetCode(
  db: Db,
  config: ServerConfig,
  mailer: Mailer,
  address: string,
  language: ResetLanguage,
): Promise<void> {
  const [user] = await db.query<{ id: string }>(
    "SELECT id FROM users WHERE lower(email) = $1 AND role = 'patient' AND deleted_at IS NULL",
    [address],
  );
  if (!user) return;
  const code = String(randomInt(100_000_000)).padStart(8, "0");
  await db.query(
    `INSERT INTO password_resets (user_id, code_hash, expires_at) VALUES ($1, $2, now() + make_interval(mins => $3))
     ON CONFLICT (user_id) DO UPDATE SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at, attempts = 0`,
    [user.id, hashCode(config, user.id, code), RESET_CODE_MINUTES],
  );
  await mailer.send(resetMail(address, code, language));
}

/** Counts the attempt first (so that simultaneous guesses all count), then compares. */
export async function checkResetCode(
  db: Queryable,
  config: ServerConfig,
  address: string,
  code: string,
): Promise<{ id: string; firstName: string } | null> {
  const [row] = await db.query<{ id: string; first_name: string; code_hash: string }>(
    `UPDATE password_resets r SET attempts = r.attempts + 1 FROM users u
      WHERE u.id = r.user_id AND lower(u.email) = $1 AND u.role = 'patient' AND u.deleted_at IS NULL
        AND r.expires_at > now() AND r.attempts < $2
      RETURNING u.id, u.first_name, r.code_hash`,
    [address, RESET_MAX_ATTEMPTS],
  );
  if (!row) return null;
  const valid = timingSafeEqual(Buffer.from(row.code_hash), Buffer.from(hashCode(config, row.id, code)));
  return valid ? { id: row.id, firstName: row.first_name } : null;
}
