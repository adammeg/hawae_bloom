import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { dayIn } from "../../shared/day";
import {
  AGE_RANGES,
  COLLECTION_SLUGS,
  CONTENT_LANGUAGES,
  LIFE_STAGES,
  MISSION_CATEGORIES,
  RARITIES,
  SENSITIVE_TOPICS,
} from "../../shared/types";
import { parse, requireAuth, userOf, type AppContext } from "./app";
import { hashPassword, STAFF_ROLES } from "./auth";
import {
  countSubscribers,
  isRtl,
  isValidUnsubscribe,
  type Newsletter,
  NEWSLETTER_LANGUAGES,
  type NewsletterLanguage,
  type NewsletterSender,
  type NewsletterText,
  parseBody,
  renderNewsletter,
  SUBSCRIBERS,
  subscribersByLanguage,
  textFor,
  unsubscribeUrl,
} from "./newsletter";
import { NEWSLETTER_TEMPLATES } from "./newsletter-templates";
import { audit, HttpError } from "./services";
import { resetTwoFactor } from "./two-factor";

/** Contact details of the practice, shown in the app's settings. */
const SETTINGS = {
  contactName: z.string().trim().max(120),
  contactEmail: z.union([z.literal(""), z.string().trim().email().max(254)]),
  contactPhone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[0-9+ ().-]*$/, "Numéro invalide"),
  contactAddress: z.string().trim().max(300),
  openingHours: z.string().trim().max(300),
  website: z.union([
    z.literal(""),
    z.string().trim().url().startsWith("https://", "Le lien doit commencer par https://").max(300),
  ]),
} as const;

const text = z.object({ title: z.string().trim().min(3).max(120), body: z.string().trim().min(3).max(1500) }).strict();
const isoDate = z.string().date();
const idParams = z.object({ id: z.string().uuid() });
const newsletterText = z
  .object({
    // One line only: a line break in a subject could add e-mail headers.
    subject: z
      .string()
      .trim()
      .min(3)
      .max(150)
      .regex(/^[^\r\n]*$/, "L'objet tient sur une ligne"),
    body: z.string().trim().min(10).max(20_000),
  })
  .strict();
const newsletterBody = newsletterText
  .extend({
    translations: z
      .object({ ar: newsletterText.optional(), en: newsletterText.optional(), aeb: newsletterText.optional() })
      .strict()
      .default({}),
  })
  .strict();

async function loadSettings(db: AppContext["db"]): Promise<Record<string, string>> {
  const rows = await db.query<{ key: string; value: string }>("SELECT key, value FROM app_settings");
  const stored = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return Object.fromEntries(Object.keys(SETTINGS).map((key) => [key, stored[key] ?? ""]));
}

const UNSUBSCRIBE_TEXTS: Record<
  NewsletterLanguage,
  Record<"title" | "explain" | "confirm" | "invalid" | "inApp" | "done" | "doneText", string>
> = {
  fr: {
    title: "Se désinscrire",
    explain: "Vous ne recevrez plus la newsletter. Votre compte et votre jardin sont conservés.",
    confirm: "Confirmer la désinscription",
    invalid: "Lien invalide",
    inApp: "Vous pouvez aussi arrêter la newsletter dans l'application : Réglages.",
    done: "C'est fait",
    doneText: "Vous ne recevrez plus la newsletter.",
  },
  ar: {
    title: "إلغاء الاشتراك",
    explain: "لن تصلكِ النشرة الإخبارية بعد الآن. يبقى حسابكِ وحديقتكِ محفوظين.",
    confirm: "تأكيد إلغاء الاشتراك",
    invalid: "رابط غير صالح",
    inApp: "يمكنكِ أيضًا إيقاف النشرة من التطبيق: الإعدادات.",
    done: "تم",
    doneText: "لن تصلكِ النشرة الإخبارية بعد الآن.",
  },
  en: {
    title: "Unsubscribe",
    explain: "You will no longer receive the newsletter. Your account and your garden are kept.",
    confirm: "Confirm",
    invalid: "Invalid link",
    inApp: "You can also stop the newsletter in the app: Settings.",
    done: "Done",
    doneText: "You will no longer receive the newsletter.",
  },
  aeb: {
    title: "وقّف النيوزليتر",
    explain: "ما عادش توصلك النيوزليتر. الكونت والجنينة متاعك يقعدو كيما هوما.",
    confirm: "أكّد",
    invalid: "الرابط ما يصلحش",
    inApp: "تنجّم زادة توقّف النيوزليتر من التطبيقة: الإعدادات.",
    done: "تمّت",
    doneText: "ما عادش توصلك النيوزليتر.",
  },
};

/** What the app and the unsubscribe link need: no account required. */
export async function publicRoutes(app: FastifyInstance, { context }: { context: AppContext }) {
  const { db, config } = context;

  app.get("/v1/information", async (request) => {
    const { lang } = parse(z.object({ lang: z.enum(["fr", "ar", "en", "aeb"]).default("fr") }), request.query);
    const rows = await db.query<{
      id: string;
      texts: Record<string, { title: string; body: string }>;
      content_slug: string | null;
    }>(
      `SELECT id, texts, content_slug FROM announcements
       WHERE status = 'published' AND starts_on <= $1::date AND (ends_on IS NULL OR ends_on >= $1::date)
       ORDER BY starts_on DESC, created_at DESC LIMIT 5`,
      [dayIn(new Date())],
    );
    return {
      announcements: rows.map(({ id, texts, content_slug }) => ({
        id,
        ...(texts[lang] ?? texts.fr!),
        contentSlug: content_slug,
      })),
      contact: await loadSettings(db),
    };
  });

  // Mail programs send the one-click request as a form; its content is not used.
  app.addContentTypeParser("application/x-www-form-urlencoded", { parseAs: "string" }, (_request, _body, done) =>
    done(null, undefined),
  );
  const link = z.object({
    u: z.string().uuid(),
    s: z.string().max(100),
    l: z.enum(NEWSLETTER_LANGUAGES).catch("fr"),
  });
  const page = (content: string, language: NewsletterLanguage) =>
    `<!doctype html><html lang="${language}" dir="${isRtl(language) ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Newsletter Hawae Bloom</title><link rel="stylesheet" href="/admin/admin.css"></head><body><main class="login"><section class="card">${content}</section></main></body></html>`;

  // The link only shows a button: security scanners open links and would unsubscribe everyone.
  app.get("/newsletter/unsubscribe", async (request, reply) => {
    const parsed = link.safeParse(request.query);
    const valid = parsed.success && isValidUnsubscribe(config, parsed.data.u, parsed.data.s);
    const language = parsed.success ? parsed.data.l : "fr";
    const text = UNSUBSCRIBE_TEXTS[language];
    return reply
      .status(valid ? 200 : 400)
      .type("text/html; charset=utf-8")
      .send(
        page(
          valid
            ? `<h1>${text.title}</h1><p>${text.explain}</p><form method="post"><button>${text.confirm}</button></form>`
            : `<h1>${text.invalid}</h1><p>${text.inApp}</p>`,
          language,
        ),
      );
  });

  app.post("/newsletter/unsubscribe", async (request, reply) => {
    const { u, s, l } = parse(link, request.query);
    if (!isValidUnsubscribe(config, u, s)) throw new HttpError(400, "Lien invalide");
    await db.query(
      "INSERT INTO consents (id, user_id, kind, version, granted) SELECT $1, id, 'newsletter', 'unsubscribe-link', false FROM users WHERE id = $2",
      [randomUUID(), u],
    );
    await audit(db, u, "consent.newsletter.withdrawn");
    return reply
      .type("text/html; charset=utf-8")
      .send(page(`<h1>${UNSUBSCRIBE_TEXTS[l].done}</h1><p>${UNSUBSCRIBE_TEXTS[l].doneText}</p>`, l));
  });
}

/** Administrator only: communication, accounts, team, settings and audit log. */
export async function dashboardRoutes(
  app: FastifyInstance,
  { context, sender }: { context: AppContext; sender: NewsletterSender | null },
) {
  const { db, config } = context;
  const admin = { preHandler: requireAuth(context, []) };
  const staff = { preHandler: requireAuth(context, [...STAFF_ROLES]) };

  // Lists used by the forms of the dashboard, so that they never drift from the server's own rules.
  app.get("/v1/admin/meta", staff, async () => ({
    categories: MISSION_CATEGORIES,
    lifeStages: LIFE_STAGES,
    ageRanges: AGE_RANGES,
    topics: SENSITIVE_TOPICS,
    collections: COLLECTION_SLUGS,
    rarities: RARITIES,
    languages: CONTENT_LANGUAGES,
    roles: STAFF_ROLES,
  }));

  app.get("/v1/admin/overview", staff, async () => {
    const today = dayIn(new Date());
    const [counts] = await db.query(
      `SELECT
         (SELECT count(*) FROM users WHERE role = 'patient' AND deleted_at IS NULL)::int AS patients,
         (SELECT count(*) FROM users WHERE role = 'patient' AND deleted_at IS NULL AND created_at > now() - interval '7 days')::int AS new_patients,
         (SELECT count(*) FROM activity_days WHERE day = $1::date)::int AS active_today,
         (SELECT count(*) FROM user_missions WHERE state = 'COMPLETED' AND updated_at > now() - interval '7 days')::int AS missions_completed,
         (SELECT count(*) FROM education_contents WHERE status = 'in_review')::int AS contents_in_review,
         (SELECT count(*) FROM education_contents WHERE status = 'approved')::int AS contents_approved,
         (SELECT count(*) FROM education_contents WHERE status = 'published')::int AS contents_published,
         (SELECT count(*) FROM education_contents WHERE status = 'published' AND review_due_at < $1::date)::int AS contents_overdue,
         (SELECT count(*) FROM education_contents WHERE status = 'published' AND review_due_at BETWEEN $1::date AND $1::date + 30)::int AS contents_due_soon,
         (SELECT count(*) FROM announcements WHERE status = 'published' AND starts_on <= $1::date AND (ends_on IS NULL OR ends_on >= $1::date))::int AS announcements_visible,
         (SELECT count(*) FROM newsletters WHERE status = 'draft')::int AS newsletter_drafts,
         (SELECT count(*) FROM newsletters WHERE status = 'paused')::int AS newsletters_paused,
         (SELECT count(*) FROM audit_log WHERE action = 'account.login_failed' AND created_at > now() - interval '1 day')::int AS failed_logins,
         (SELECT count(*) FROM audit_log WHERE action = 'account.two_factor_failed' AND created_at > now() - interval '1 day')::int AS refused_codes`,
      [today],
    );
    return { ...counts, subscribers: await countSubscribers(db), mailConfigured: Boolean(sender) };
  });

  // ---------------------------------------------------------------- Information shown in the app
  const announcementBody = z
    .object({
      texts: z.object({ fr: text, ar: text.optional(), en: text.optional(), aeb: text.optional() }).strict(),
      contentSlug: z.string().max(80).nullable(),
      startsOn: isoDate,
      endsOn: isoDate.nullable(),
    })
    .strict()
    .refine((value) => !value.endsOn || value.endsOn >= value.startsOn, {
      message: "La date de fin précède la date de début.",
      path: ["endsOn"],
    });

  async function saveAnnouncement(id: string, input: unknown, actor: string, create: boolean) {
    const body = parse(announcementBody, input);
    if (
      body.contentSlug &&
      !(await db.query("SELECT 1 FROM education_contents WHERE slug = $1 LIMIT 1", [body.contentSlug])).length
    )
      throw new HttpError(422, "Fiche inconnue");
    const rows = await db.query(
      create
        ? "INSERT INTO announcements (id, texts, content_slug, starts_on, ends_on) VALUES ($1, $2::jsonb, $3, $4::date, $5::date) RETURNING id"
        : "UPDATE announcements SET texts = $2::jsonb, content_slug = $3, starts_on = $4::date, ends_on = $5::date, updated_at = now() WHERE id = $1 RETURNING id",
      [id, JSON.stringify(body.texts), body.contentSlug, body.startsOn, body.endsOn],
    );
    if (!rows.length) throw new HttpError(404, "Information introuvable");
    await audit(db, actor, "admin.announcement.save", id);
    return { id };
  }

  app.get("/v1/admin/announcements", admin, async () => ({
    announcements: await db.query(
      `SELECT id, texts, content_slug AS "contentSlug", starts_on::text AS "startsOn", ends_on::text AS "endsOn", status FROM announcements ORDER BY created_at DESC`,
    ),
  }));
  app.post("/v1/admin/announcements", admin, async (request) =>
    saveAnnouncement(randomUUID(), request.body, userOf(request).id, true),
  );
  app.put("/v1/admin/announcements/:id", admin, async (request) =>
    saveAnnouncement(parse(idParams, request.params).id, request.body, userOf(request).id, false),
  );
  app.post("/v1/admin/announcements/:id/status", admin, async (request) => {
    const { id } = parse(idParams, request.params);
    const { status } = parse(z.object({ status: z.enum(["draft", "published", "archived"]) }).strict(), request.body);
    const rows = await db.query("UPDATE announcements SET status = $2, updated_at = now() WHERE id = $1 RETURNING id", [
      id,
      status,
    ]);
    if (!rows.length) throw new HttpError(404, "Information introuvable");
    await audit(db, userOf(request).id, `admin.announcement.${status}`, id);
    return { ok: true };
  });

  // ---------------------------------------------------------------- Newsletter
  app.get("/v1/admin/newsletters", admin, async () => ({
    mailConfigured: Boolean(sender),
    subscribers: await countSubscribers(db),
    languages: await subscribersByLanguage(db),
    templates: NEWSLETTER_TEMPLATES,
    newsletters: await db.query(
      `SELECT n.id, n.subject, n.body, n.translations, n.status, n.updated_at AS "updatedAt", n.sent_at AS "sentAt",
              count(d.user_id)::int AS total,
              count(*) FILTER (WHERE d.status = 'sent')::int AS sent,
              count(*) FILTER (WHERE d.status IN ('failed', 'sending'))::int AS failed
       FROM newsletters n LEFT JOIN newsletter_deliveries d ON d.newsletter_id = n.id
       GROUP BY n.id ORDER BY n.created_at DESC`,
    ),
  }));

  app.post("/v1/admin/newsletters/preview", admin, async (request) => {
    const newsletter = parse(newsletterBody, request.body);
    const blocks = (text: NewsletterText) => ({ subject: text.subject, blocks: parseBody(text.body) });
    return {
      ...blocks(newsletter),
      translations: Object.fromEntries(
        Object.entries(newsletter.translations).flatMap(([language, text]) => (text ? [[language, blocks(text)]] : [])),
      ),
    };
  });

  app.post("/v1/admin/newsletters", admin, async (request) => {
    const body = parse(newsletterBody, request.body);
    const id = randomUUID();
    await db.query("INSERT INTO newsletters (id, subject, body, translations) VALUES ($1, $2, $3, $4)", [
      id,
      body.subject,
      body.body,
      JSON.stringify(body.translations),
    ]);
    await audit(db, userOf(request).id, "admin.newsletter.save", id);
    return { id };
  });

  app.put("/v1/admin/newsletters/:id", admin, async (request) => {
    const { id } = parse(idParams, request.params);
    const body = parse(newsletterBody, request.body);
    const rows = await db.query(
      "UPDATE newsletters SET subject = $2, body = $3, translations = $4, updated_at = now() WHERE id = $1 AND status = 'draft' RETURNING id",
      [id, body.subject, body.body, JSON.stringify(body.translations)],
    );
    if (!rows.length) throw new HttpError(409, "Seul un brouillon peut être modifié.");
    await audit(db, userOf(request).id, "admin.newsletter.save", id);
    return { id };
  });

  app.delete("/v1/admin/newsletters/:id", admin, async (request) => {
    const { id } = parse(idParams, request.params);
    const rows = await db.query("DELETE FROM newsletters WHERE id = $1 AND status = 'draft' RETURNING id", [id]);
    if (!rows.length) throw new HttpError(409, "Seul un brouillon peut être supprimé.");
    await audit(db, userOf(request).id, "admin.newsletter.delete", id);
    return { ok: true };
  });

  const requireMail = () => {
    if (!sender || !context.mailer)
      throw new HttpError(
        503,
        "L'envoi d'e-mails n'est pas configuré sur le serveur (SMTP_URL, MAIL_FROM, PUBLIC_URL).",
      );
    return { sender, mailer: context.mailer };
  };

  app.post("/v1/admin/newsletters/:id/test", admin, async (request) => {
    const { mailer } = requireMail();
    const { id } = parse(idParams, request.params);
    const user = userOf(request);
    const [newsletter] = await db.query<Newsletter>(
      "SELECT subject, body, translations FROM newsletters WHERE id = $1",
      [id],
    );
    const [account] = await db.query<{ email: string }>("SELECT email FROM users WHERE id = $1", [user.id]);
    if (!newsletter || !account) throw new HttpError(404, "Newsletter introuvable");
    // Every version, so the translations are read too before sending.
    const languages: NewsletterLanguage[] = [
      "fr",
      ...(Object.keys(newsletter.translations ?? {}) as NewsletterLanguage[]),
    ];
    try {
      for (const language of languages) {
        const text = textFor(newsletter, language);
        const message = renderNewsletter(text, unsubscribeUrl(config, user.id, language), language);
        await mailer.send({ to: account.email, ...message, subject: `[Test] ${message.subject}` });
      }
    } catch (error) {
      request.log.error(error);
      throw new HttpError(502, "Le service d'e-mails a refusé l'envoi. Vérifiez sa configuration.");
    }
    return { to: account.email, count: languages.length };
  });

  app.post("/v1/admin/newsletters/:id/send", admin, async (request) => {
    requireMail();
    const { id } = parse(idParams, request.params);
    const { recipients } = parse(z.object({ recipients: z.number().int().min(1) }).strict(), request.body);
    const total = await db.transaction(async (tx) => {
      const rows = await tx.query(
        "UPDATE newsletters SET status = 'sending', updated_at = now() WHERE id = $1 AND status = 'draft' RETURNING id",
        [id],
      );
      if (!rows.length) throw new HttpError(409, "Cette newsletter a déjà été envoyée.");
      const queued = await tx.query(
        `INSERT INTO newsletter_deliveries (newsletter_id, user_id) SELECT $1, id FROM (${SUBSCRIBERS}) s RETURNING user_id`,
        [id],
      );
      // The administrator confirmed a number: if it changed, the new one must be seen first.
      if (queued.length !== recipients)
        throw new HttpError(
          409,
          `Le nombre d'abonnées a changé (${queued.length}). Vérifiez puis confirmez de nouveau.`,
        );
      await audit(tx, userOf(request).id, "admin.newsletter.send", id, { recipients: queued.length });
      return queued.length;
    });
    void sender!.run().catch((error: unknown) => app.log.error(error));
    return { recipients: total };
  });

  app.post("/v1/admin/newsletters/:id/resume", admin, async (request) => {
    requireMail();
    const { id } = parse(idParams, request.params);
    await db.transaction(async (tx) => {
      const rows = await tx.query(
        "UPDATE newsletters SET status = 'sending', updated_at = now() WHERE id = $1 AND status = 'paused' RETURNING id",
        [id],
      );
      if (!rows.length) throw new HttpError(409, "Cette newsletter n'est pas en pause.");
      // Refused by the mail server: they were not received, so they can be tried again.
      await tx.query(
        "UPDATE newsletter_deliveries SET status = 'pending' WHERE newsletter_id = $1 AND status = 'failed'",
        [id],
      );
      await audit(tx, userOf(request).id, "admin.newsletter.resume", id);
    });
    void sender!.run().catch((error: unknown) => app.log.error(error));
    return { ok: true };
  });

  // ---------------------------------------------------------------- Contact details
  app.get("/v1/admin/settings", admin, async () => loadSettings(db));
  app.put("/v1/admin/settings", admin, async (request) => {
    const body = parse(z.object(SETTINGS).strict(), request.body);
    await db.transaction(async (tx) => {
      for (const [key, value] of Object.entries(body))
        await tx.query(
          "INSERT INTO app_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()",
          [key, value],
        );
      await audit(tx, userOf(request).id, "admin.settings.update");
    });
    return { ok: true };
  });

  // ---------------------------------------------------------------- Team
  const role = z.enum(STAFF_ROLES);
  const newPassword = z.string().min(12, "12 caractères minimum").max(200);

  app.get("/v1/admin/team", admin, async () => ({
    team: await db.query(
      `SELECT id, email, first_name AS "firstName", role, created_at AS "createdAt",
              EXISTS (SELECT 1 FROM two_factor f WHERE f.user_id = users.id AND f.enabled_at IS NOT NULL) AS protected
       FROM users WHERE role <> 'patient' AND deleted_at IS NULL ORDER BY created_at`,
    ),
  }));

  app.post("/v1/admin/team", admin, async (request) => {
    const body = parse(
      z
        .object({
          email: z.string().trim().toLowerCase().email().max(254),
          firstName: z.string().trim().min(1).max(40),
          role,
          password: newPassword,
        })
        .strict(),
      request.body,
    );
    const id = randomUUID();
    const rows = await db.query(
      "INSERT INTO users (id, email, password_hash, first_name, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (lower(email)) DO NOTHING RETURNING id",
      [id, body.email, await hashPassword(body.password), body.firstName, body.role],
    );
    if (!rows.length) throw new HttpError(409, "Un compte existe déjà avec cette adresse e-mail.");
    await audit(db, userOf(request).id, "admin.team.create", id, { role: body.role });
    return { id };
  });

  /** A member of the team other than oneself: nobody can lock themselves out, so one administrator always remains. */
  async function teammate(request: { params: unknown }, actor: string) {
    const { id } = parse(idParams, request.params);
    if (id === actor) throw new HttpError(409, "Vous ne pouvez pas modifier votre propre accès.");
    const rows = await db.query("SELECT 1 FROM users WHERE id = $1 AND role <> 'patient' AND deleted_at IS NULL", [id]);
    if (!rows.length) throw new HttpError(404, "Membre introuvable");
    return id;
  }

  app.put("/v1/admin/team/:id/role", admin, async (request) => {
    const actor = userOf(request).id;
    const id = await teammate(request, actor);
    // "patient": the access to the dashboard is removed, the account stays.
    const body = parse(z.object({ role: z.union([role, z.literal("patient")]) }).strict(), request.body);
    await db.transaction(async (tx) => {
      await tx.query("UPDATE users SET role = $2, updated_at = now() WHERE id = $1", [id, body.role]);
      await tx.query("UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL", [id]);
      await audit(tx, actor, "admin.team.role", id, { role: body.role });
    });
    return { ok: true };
  });

  app.put("/v1/admin/team/:id/password", admin, async (request) => {
    const actor = userOf(request).id;
    const id = await teammate(request, actor);
    const body = parse(z.object({ password: newPassword }).strict(), request.body);
    const hash = await hashPassword(body.password);
    await db.transaction(async (tx) => {
      await tx.query("UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1", [id, hash]);
      await tx.query("UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL", [id]);
      await audit(tx, actor, "admin.team.password", id);
    });
    return { ok: true };
  });

  app.post("/v1/admin/team/:id/reset-two-factor", admin, async (request) => {
    const actor = userOf(request).id;
    await resetTwoFactor(db, await teammate(request, actor), actor);
    return { ok: true };
  });

  // ---------------------------------------------------------------- Patient accounts
  // Found by exact address, one at a time: no list to browse, and life stages are never shown.
  app.post("/v1/admin/patients/search", admin, async (request) => {
    const { email } = parse(z.object({ email: z.string().trim().toLowerCase().email() }).strict(), request.body);
    const [patient] = await db.query<{ id: string }>(
      `SELECT u.id, u.email, u.first_name AS "firstName", u.created_at AS "createdAt",
              (SELECT count(*) FROM refresh_tokens t WHERE t.user_id = u.id AND t.revoked_at IS NULL AND t.expires_at > now())::int AS sessions,
              EXISTS (SELECT 1 FROM (${SUBSCRIBERS}) s WHERE s.id = u.id) AS newsletter
       FROM users u WHERE lower(u.email) = $1 AND u.role = 'patient' AND u.deleted_at IS NULL`,
      [email],
    );
    await audit(db, userOf(request).id, "admin.patient.search", patient?.id);
    return { patient: patient ?? null };
  });

  app.post("/v1/admin/patients/:id/sign-out", admin, async (request) => {
    const { id } = parse(idParams, request.params);
    await db.query(
      "UPDATE refresh_tokens SET revoked_at = now() WHERE revoked_at IS NULL AND user_id = (SELECT id FROM users WHERE id = $1 AND role = 'patient')",
      [id],
    );
    await audit(db, userOf(request).id, "admin.patient.sign_out", id);
    return { ok: true };
  });

  app.delete("/v1/admin/patients/:id", admin, async (request) => {
    const { id } = parse(idParams, request.params);
    const { email } = parse(z.object({ email: z.string().trim().toLowerCase() }).strict(), request.body);
    await db.transaction(async (tx) => {
      const rows = await tx.query(
        "DELETE FROM users WHERE id = $1 AND lower(email) = $2 AND role = 'patient' RETURNING id",
        [id, email],
      );
      if (!rows.length) throw new HttpError(409, "L'adresse saisie ne correspond pas à ce compte.");
      await audit(tx, userOf(request).id, "admin.patient.delete", id);
    });
    return { ok: true };
  });

  // ---------------------------------------------------------------- Audit log
  app.get("/v1/admin/audit", admin, async (request) => {
    const { before, scope } = parse(
      z.object({
        before: z.coerce.number().int().positive().optional(),
        scope: z.enum(["team", "all"]).default("team"),
      }),
      request.query,
    );
    return {
      entries: await db.query(
        `SELECT a.id::int AS id, a.action, a.target, a.details, a.created_at AS "createdAt", u.first_name AS actor
         FROM audit_log a LEFT JOIN users u ON u.id = a.actor_id AND u.role <> 'patient'
         WHERE ($1::bigint IS NULL OR a.id < $1::bigint)
           AND ($2 = 'all' OR a.action LIKE 'admin.%' OR a.action LIKE 'medical.%' OR a.action LIKE 'newsletter.%')
         ORDER BY a.id DESC LIMIT 50`,
        [before ?? null, scope],
      ),
    };
  });
}
