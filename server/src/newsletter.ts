import { createHmac, timingSafeEqual } from "node:crypto";
import { createTransport } from "nodemailer";
import type { ServerConfig } from "./config";
import type { Db, Queryable } from "./db";
import { audit } from "./services";

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
  headers?: Record<string, string>;
};
export type Mailer = { send: (message: MailMessage) => Promise<void> };

/** Any provider with SMTP access works (Brevo, Mailjet, OVH, the practice's own mailbox…). */
export function createMailer(mail: NonNullable<ServerConfig["mail"]>): Mailer {
  const transport = createTransport(mail.smtpUrl);
  return {
    send: async (message) => {
      await transport.sendMail({ from: mail.from, ...message });
    },
  };
}

// ---------------------------------------------------------------- Text of a newsletter
export type Block = { type: "heading" | "paragraph"; text: string } | { type: "list"; items: string[] };

/** Simple text: a blank line starts a paragraph, "## " a heading, "- " a list. */
export function parseBody(body: string): Block[] {
  return body
    .replaceAll("\r\n", "\n")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap((part): Block[] => {
      const lines = part.split("\n").map((line) => line.trim());
      if (lines.every((line) => line.startsWith("- "))) return [{ type: "list", items: lines.map((l) => l.slice(2)) }];
      if (!lines[0]!.startsWith("## ")) return [{ type: "paragraph", text: lines.join("\n") }];
      const rest = lines.slice(1).join("\n");
      return [{ type: "heading", text: lines[0]!.slice(3) }, ...(rest ? parseBody(rest) : [])];
    });
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const inline = (value: string) =>
  escapeHtml(value)
    .replace(/https:\/\/[^\s<]*[^\s<.,;:!?)]/g, (url) => `<a href="${url}" style="color:#0a5c5c">${url}</a>`)
    .replaceAll("\n", "<br>");

export const NEWSLETTER_LANGUAGES = ["fr", "ar", "en", "aeb"] as const;
export type NewsletterLanguage = (typeof NEWSLETTER_LANGUAGES)[number];
export type NewsletterText = { subject: string; body: string };
export type Newsletter = NewsletterText & { translations?: Partial<Record<NewsletterLanguage, NewsletterText>> };

/** The issue in her language; the French one when it was not translated. */
export function textFor(
  newsletter: Newsletter,
  language: NewsletterLanguage,
): NewsletterText & { language: NewsletterLanguage } {
  const translated = language === "fr" ? undefined : newsletter.translations?.[language];
  return translated
    ? { ...translated, language }
    : { subject: newsletter.subject, body: newsletter.body, language: "fr" };
}

export const isRtl = (language: NewsletterLanguage) => language === "ar" || language === "aeb";

const FOOTER: Record<NewsletterLanguage, { why: string; stop: string }> = {
  fr: {
    why: "Vous recevez cet e-mail parce que vous avez accepté la newsletter dans l'application Hawae Bloom.",
    stop: "Se désinscrire",
  },
  ar: { why: "تصلكِ هذه الرسالة لأنكِ وافقتِ على النشرة الإخبارية في تطبيق Hawae Bloom.", stop: "إلغاء الاشتراك" },
  en: {
    why: "You receive this e-mail because you accepted the newsletter in the Hawae Bloom app.",
    stop: "Unsubscribe",
  },
  aeb: { why: "وصلك الإيمايل هذا خاطرك قبلت النيوزليتر في تطبيقة Hawae Bloom.", stop: "وقّف النيوزليتر" },
};

export function renderNewsletter(
  newsletter: NewsletterText,
  unsubscribeUrl: string,
  language: NewsletterLanguage = "fr",
): Pick<MailMessage, "subject" | "text" | "html"> {
  const { why, stop } = FOOTER[language];
  const rtl = isRtl(language);
  const blocks = parseBody(newsletter.body)
    .map((block) =>
      block.type === "list"
        ? `<ul style="margin:0 0 16px;padding-${rtl ? "right" : "left"}:20px">${block.items.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`
        : block.type === "heading"
          ? `<h2 style="margin:24px 0 8px;font-size:19px;color:#0a5c5c">${inline(block.text)}</h2>`
          : `<p style="margin:0 0 16px">${inline(block.text)}</p>`,
    )
    .join("\n");
  return {
    subject: newsletter.subject,
    text: `${newsletter.body.trim()}\n\n--\n${why}\n${stop} : ${unsubscribeUrl}\n`,
    html: `<!doctype html><html lang="${language}" dir="${rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:24px;background:#f7f5f0;color:#193b3b;font-family:Arial,sans-serif;font-size:${rtl ? 18 : 16}px;line-height:${rtl ? 1.75 : 1.55}">
<div dir="${rtl ? "rtl" : "ltr"}" style="max-width:600px;margin:0 auto;padding:28px;background:#ffffff;border-radius:16px;text-align:${rtl ? "right" : "left"}">
<p style="margin:0 0 20px;font-weight:bold;color:#a94866">Hawae Bloom</p>
<h1 style="margin:0 0 20px;font-size:24px;line-height:1.25">${escapeHtml(newsletter.subject)}</h1>
${blocks}
<p style="margin:28px 0 0;padding-top:16px;border-top:1px solid #e5ece9;font-size:13px;color:#566b6b">${why}<br><a href="${escapeHtml(unsubscribeUrl)}" style="color:#566b6b">${stop}</a></p>
</div></body></html>`,
  };
}

// ---------------------------------------------------------------- Unsubscribe links
const signature = (config: ServerConfig, userId: string) =>
  createHmac("sha256", config.jwtSecret).update(`newsletter-unsubscribe:${userId}`).digest("base64url");

export function unsubscribeUrl(config: ServerConfig, userId: string, language: NewsletterLanguage = "fr"): string {
  return `${config.mail?.publicUrl ?? ""}/newsletter/unsubscribe?u=${userId}&l=${language}&s=${signature(config, userId)}`;
}

export function isValidUnsubscribe(config: ServerConfig, userId: string, given: string): boolean {
  const expected = Buffer.from(signature(config, userId));
  const received = Buffer.from(given);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

// ---------------------------------------------------------------- Recipients and sending
/** Latest choice of each patient: explicit opt-in only, and never someone who declared being a minor. */
export const SUBSCRIBERS = `
  SELECT u.id, u.email, u.newsletter_language AS language FROM users u
  JOIN LATERAL (SELECT granted FROM consents c WHERE c.user_id = u.id AND c.kind = 'newsletter'
                ORDER BY c.created_at DESC, c.id DESC LIMIT 1) choice ON choice.granted
  LEFT JOIN profiles p ON p.user_id = u.id
  WHERE u.deleted_at IS NULL AND p.age_range IS DISTINCT FROM '13-17'`;

export async function countSubscribers(db: Queryable): Promise<number> {
  return (await db.query<{ count: number }>(`SELECT count(*)::int AS count FROM (${SUBSCRIBERS}) s`))[0]!.count;
}

const BATCH = 20;
/** Consecutive failures after which the mail server is considered down: sending stops and can be resumed. */
const MAX_CONSECUTIVE_FAILURES = 5;

export type NewsletterSender = { run: () => Promise<void>; stop: () => Promise<void> };

/** Sends the queued e-mails in the background, one after the other. Safe to call at any time. */
export function createSender(db: Db, config: ServerConfig, mailer: Mailer): NewsletterSender {
  let running: Promise<void> | null = null;
  let again = false;
  let stopped = false;

  async function sendOne(id: string, newsletter: Newsletter): Promise<void> {
    let failures = 0;
    while (!stopped) {
      const batch = await db.query<{ user_id: string }>(
        `UPDATE newsletter_deliveries SET status = 'sending', updated_at = now()
         WHERE newsletter_id = $1 AND user_id IN (
           SELECT user_id FROM newsletter_deliveries WHERE newsletter_id = $1 AND status = 'pending' LIMIT ${BATCH} FOR UPDATE SKIP LOCKED)
         RETURNING user_id`,
        [id],
      );
      if (!batch.length) {
        const done = await db.query(
          "UPDATE newsletters SET status = 'sent', sent_at = now(), updated_at = now() WHERE id = $1 AND status = 'sending' RETURNING id",
          [id],
        );
        if (done.length) await audit(db, null, "newsletter.sent", id);
        return;
      }
      const mark = (userId: string, status: string) =>
        db.query(
          "UPDATE newsletter_deliveries SET status = $3, updated_at = now() WHERE newsletter_id = $1 AND user_id = $2",
          [id, userId, status],
        );
      for (const [index, { user_id: userId }] of batch.entries()) {
        // Checked again just before sending: she may have unsubscribed or deleted her account meanwhile.
        const [recipient] = await db.query<{ email: string; language: NewsletterLanguage }>(
          `SELECT email, language FROM (${SUBSCRIBERS}) s WHERE id = $1`,
          [userId],
        );
        if (!recipient) {
          await mark(userId, "skipped");
          continue;
        }
        const text = textFor(newsletter, recipient.language);
        const url = unsubscribeUrl(config, userId, text.language);
        try {
          await mailer.send({
            to: recipient.email,
            ...renderNewsletter(text, url, text.language),
            headers: { "List-Unsubscribe": `<${url}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
          });
          failures = 0;
          await mark(userId, "sent");
        } catch {
          failures += 1;
          await mark(userId, "failed");
        }
        if (failures >= MAX_CONSECUTIVE_FAILURES || stopped) {
          // Nothing was sent to the rest of the batch: back in the queue.
          for (const rest of batch.slice(index + 1)) await mark(rest.user_id, "pending");
          if (failures >= MAX_CONSECUTIVE_FAILURES)
            await db.query("UPDATE newsletters SET status = 'paused', updated_at = now() WHERE id = $1", [id]);
          return;
        }
      }
    }
  }

  async function sendAll() {
    do {
      again = false;
      const queue = await db.query<Newsletter & { id: string }>(
        "SELECT id, subject, body, translations FROM newsletters WHERE status = 'sending' ORDER BY updated_at",
      );
      for (const newsletter of queue) if (!stopped) await sendOne(newsletter.id, newsletter);
    } while (again && !stopped);
  }

  return {
    run: () => {
      if (running) again = true;
      running ??= sendAll().finally(() => (running = null));
      return running;
    },
    stop: async () => {
      stopped = true;
      await running?.catch(() => undefined);
    },
  };
}

/** Subscribers per language, for the administrator who decides what to translate. */
export async function subscribersByLanguage(db: Queryable): Promise<Partial<Record<NewsletterLanguage, number>>> {
  const rows = await db.query<{ language: NewsletterLanguage; count: number }>(
    `SELECT language, count(*)::int AS count FROM (${SUBSCRIBERS}) s GROUP BY language`,
  );
  return Object.fromEntries(rows.map((row) => [row.language, row.count]));
}
