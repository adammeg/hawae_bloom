import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { dayIn } from "../../shared/day";
import type { RewardConfig } from "../../shared/types";
import { AGE_RANGES, LIFE_STAGES, MISSION_CATEGORIES, SENSITIVE_TOPICS } from "../../shared/types";
import { parse, requireAuth, userOf, type AppContext } from "./app";
import { loadContentVersions, loadMissions, loadObjects, loadRewardConfig } from "./catalog";
import { audit, HttpError } from "./services";

/**
 * Administration API. Permissions are separated:
 * - game_admin: missions, objects, collections, rarity, content drafts;
 * - medical_reviewer: the only role that can approve, publish or archive medical content;
 * - analyst: aggregated statistics only.
 */
export async function adminRoutes(
  app: FastifyInstance,
  options: {
    context: AppContext;
    rarityKeys: readonly string[];
    validateRewardConfig: (config: RewardConfig) => string[];
  },
) {
  const { db } = options.context;
  const gameAdmin = requireAuth(options.context, ["game_admin"]);
  const editor = requireAuth(options.context, ["game_admin", "medical_reviewer"]);
  const reviewer = requireAuth(options.context, ["medical_reviewer"]);
  const staff = requireAuth(options.context, ["game_admin", "medical_reviewer", "analyst"]);

  // ---------------------------------------------------------------- Missions
  const completion = z.discriminatedUnion("type", [
    z.object({ type: z.literal("read"), minSeconds: z.number().int().min(5).max(600) }).strict(),
    z.object({ type: z.literal("self_report"), prompt: z.string().min(5).max(300) }).strict(),
    z
      .object({
        type: z.literal("quiz"),
        minCorrect: z.number().int().min(1),
        questions: z
          .array(
            z
              .object({
                id: z.string().min(1).max(20),
                question: z.string().min(5).max(300),
                choices: z.array(z.string().min(1).max(200)).min(2).max(5),
                correctIndex: z.number().int().min(0),
                explanation: z.string().min(5).max(500),
              })
              .strict(),
          )
          .min(1)
          .max(10),
      })
      .strict(),
  ]);
  const missionBody = z
    .object({
      slug: z.string().regex(/^[a-z0-9-]{3,64}$/),
      category: z.enum(MISSION_CATEGORIES),
      title: z.string().min(3).max(120),
      objective: z.string().min(10).max(400),
      contentSlug: z.string().min(1).max(80),
      eligibility: z
        .object({
          lifeStagesAny: z.array(z.enum(LIFE_STAGES)),
          ageRanges: z.array(z.enum(AGE_RANGES)).optional(),
          topic: z.enum(SENSITIVE_TOPICS).optional(),
          requiresPersonalisation: z.boolean(),
        })
        .strict(),
      cooldownDays: z.number().int().min(0).max(365),
      completion,
      collectionAffinity: z.enum(["bloom", "mother", "renewal", "wisdom", "first_steps"]).optional(),
    })
    .strict()
    .refine(
      (mission) => mission.eligibility.lifeStagesAny.length === 0 || mission.eligibility.requiresPersonalisation,
      { message: "Une mission liée à une étape de vie exige le consentement de personnalisation." },
    );

  app.get("/v1/admin/missions", { preHandler: staff }, async () => ({ missions: await loadMissions(db) }));

  app.put("/v1/admin/missions/:slug", { preHandler: gameAdmin }, async (request) => {
    const body = parse(missionBody, { ...(request.body as object), slug: (request.params as { slug: string }).slug });
    const contentExists = await db.query("SELECT 1 FROM education_contents WHERE slug = $1 LIMIT 1", [
      body.contentSlug,
    ]);
    if (!contentExists.length) throw new HttpError(422, "Contenu éducatif inconnu");
    await db.query(
      `INSERT INTO missions (slug, category, title, objective, content_slug, eligibility, cooldown_days, completion, collection_affinity, status)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8::jsonb, $9, 'draft')
       ON CONFLICT (slug) DO UPDATE SET category = EXCLUDED.category, title = EXCLUDED.title, objective = EXCLUDED.objective, content_slug = EXCLUDED.content_slug,
         eligibility = EXCLUDED.eligibility, cooldown_days = EXCLUDED.cooldown_days, completion = EXCLUDED.completion, collection_affinity = EXCLUDED.collection_affinity, updated_at = now()`,
      [
        body.slug,
        body.category,
        body.title,
        body.objective,
        body.contentSlug,
        JSON.stringify(body.eligibility),
        body.cooldownDays,
        JSON.stringify(body.completion),
        body.collectionAffinity ?? null,
      ],
    );
    await audit(db, userOf(request).id, "admin.mission.save", body.slug);
    return { ok: true };
  });

  app.post("/v1/admin/missions/:slug/status", { preHandler: gameAdmin }, async (request) => {
    const { slug } = parse(z.object({ slug: z.string().min(1).max(64) }), request.params);
    const { status } = parse(z.object({ status: z.enum(["draft", "published", "archived"]) }).strict(), request.body);
    const updated = await db.query(
      "UPDATE missions SET status = $2, updated_at = now() WHERE slug = $1 RETURNING slug",
      [slug, status],
    );
    if (!updated.length) throw new HttpError(404, "Mission introuvable");
    await audit(db, userOf(request).id, `admin.mission.${status}`, slug);
    return { ok: true };
  });

  // ---------------------------------------------------------------- Education content workflow
  const contentBody = z
    .object({
      title: z.string().min(3).max(200),
      category: z.enum(MISSION_CATEGORIES),
      targetPopulation: z.string().min(3).max(200),
      summary: z.string().min(10).max(600),
      sections: z
        .array(z.object({ heading: z.string().min(2).max(120), body: z.string().min(10).max(3000) }).strict())
        .min(1)
        .max(12),
      warningSigns: z.array(z.string().min(3).max(300)).max(20).optional(),
      references: z
        .array(
          z
            .object({
              organisation: z.string().min(2).max(80),
              title: z.string().min(3).max(300),
              url: z.string().url().max(500),
              year: z.number().int().min(1950).max(2100).optional(),
            })
            .strict(),
        )
        .min(1)
        .max(15),
      jurisdictions: z.array(z.enum(["INT", "TN", "FR"])).min(1),
      reviewDueAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      language: z.enum(["fr", "ar", "en", "aeb"]).default("fr"),
    })
    .strict();

  app.get("/v1/admin/contents", { preHandler: staff }, async () => ({ contents: await loadContentVersions(db) }));

  app.post("/v1/admin/contents/:slug", { preHandler: editor }, async (request) => {
    const { slug } = parse(z.object({ slug: z.string().regex(/^[a-z0-9-]{3,80}$/) }), request.params);
    const body = parse(contentBody, request.body);
    const user = userOf(request);
    const author =
      (await db.query<{ first_name: string }>("SELECT first_name FROM users WHERE id = $1", [user.id]))[0]
        ?.first_name ?? "Équipe";
    const rows = await db.query<{ version: number }>(
      `INSERT INTO education_contents (slug, language, version, title, category, target_population, summary, sections, warning_signs, references_list, jurisdictions, author, review_due_at, status)
       VALUES ($1, $12, COALESCE((SELECT max(version) FROM education_contents WHERE slug = $1 AND language = $12), 0) + 1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9, $10, $11, 'draft')
       RETURNING version`,
      [
        slug,
        body.title,
        body.category,
        body.targetPopulation,
        body.summary,
        JSON.stringify(body.sections),
        body.warningSigns ? JSON.stringify(body.warningSigns) : null,
        JSON.stringify(body.references),
        body.jurisdictions,
        author,
        body.reviewDueAt,
        body.language,
      ],
    );
    await audit(db, user.id, "admin.content.draft", `${slug}@${body.language}@${rows[0]!.version}`);
    return { slug, language: body.language, version: rows[0]!.version, status: "draft" };
  });

  const versionParams = z.object({ slug: z.string().min(1).max(80), version: z.coerce.number().int().min(1) });
  // Each language version is reviewed on its own: ?language= selects it (French by default).
  const languageQuery = z.object({ language: z.enum(["fr", "ar", "en", "aeb"]).default("fr") });
  const target = (request: { params: unknown; query: unknown }) => ({
    ...parse(versionParams, request.params),
    ...parse(languageQuery, request.query),
  });

  async function moveContent(
    { slug, version, language }: { slug: string; version: number; language: string },
    from: string[],
    to: string,
    extra = "",
    params: unknown[] = [],
  ) {
    const rows = await db.query(
      `UPDATE education_contents SET status = $3, updated_at = now()${extra}
       WHERE slug = $1 AND version = $2 AND status = ANY($4) AND language = $5 RETURNING slug`,
      [slug, version, to, from, language, ...params],
    );
    if (!rows.length) throw new HttpError(409, `Transition impossible vers « ${to} » depuis l'état actuel`);
  }

  app.post("/v1/admin/contents/:slug/:version/submit", { preHandler: editor }, async (request) => {
    const content = target(request);
    await moveContent(content, ["draft"], "in_review");
    await audit(
      db,
      userOf(request).id,
      "admin.content.submitted",
      `${content.slug}@${content.language}@${content.version}`,
    );
    return { ok: true };
  });

  app.post("/v1/admin/contents/:slug/:version/return", { preHandler: reviewer }, async (request) => {
    const content = target(request);
    const { comment } = parse(z.object({ comment: z.string().min(3).max(1000) }).strict(), request.body);
    await moveContent(content, ["in_review", "approved"], "draft");
    await audit(
      db,
      userOf(request).id,
      "medical.content.returned",
      `${content.slug}@${content.language}@${content.version}`,
      {
        comment,
      },
    );
    return { ok: true };
  });

  app.post("/v1/admin/contents/:slug/:version/approve", { preHandler: reviewer }, async (request) => {
    const content = target(request);
    const body = parse(
      z
        .object({ reviewerName: z.string().min(3).max(120), reviewDueAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })
        .strict(),
      request.body,
    );
    const due = new Date(`${body.reviewDueAt}T00:00:00Z`).getTime();
    if (due <= Date.now() || due > Date.now() + 3 * 366 * 86_400_000)
      throw new HttpError(422, "La date de prochaine relecture doit être dans les 3 ans.");
    const user = userOf(request);
    await moveContent(
      content,
      ["in_review"],
      "approved",
      ", reviewer = $6, reviewer_user_id = $7, validated_at = $9::date, review_due_at = $8",
      [body.reviewerName, user.id, body.reviewDueAt, dayIn(new Date())],
    );
    await audit(db, user.id, "medical.content.approved", `${content.slug}@${content.language}@${content.version}`, {
      reviewDueAt: body.reviewDueAt,
    });
    return { ok: true };
  });

  app.post("/v1/admin/contents/:slug/:version/publish", { preHandler: reviewer }, async (request) => {
    const { slug, version, language } = target(request);
    await db.transaction(async (tx) => {
      const rows = await tx.query(
        "UPDATE education_contents SET status = 'published', updated_at = now() WHERE slug = $1 AND version = $2 AND language = $3 AND status = 'approved' RETURNING slug",
        [slug, version, language],
      );
      if (!rows.length)
        throw new HttpError(409, "Seul un contenu validé par une relectrice médicale peut être publié.");
      await tx.query(
        "UPDATE education_contents SET status = 'archived', updated_at = now() WHERE slug = $1 AND language = $3 AND version <> $2 AND status = 'published'",
        [slug, version, language],
      );
      await audit(tx, userOf(request).id, "medical.content.published", `${slug}@${language}@${version}`);
    });
    return { ok: true };
  });

  app.post("/v1/admin/contents/:slug/:version/archive", { preHandler: reviewer }, async (request) => {
    const content = target(request);
    await moveContent(content, ["draft", "in_review", "approved", "published"], "archived");
    await audit(
      db,
      userOf(request).id,
      "medical.content.archived",
      `${content.slug}@${content.language}@${content.version}`,
    );
    return { ok: true };
  });

  // ---------------------------------------------------------------- Objects, collections, rarity
  app.get("/v1/admin/objects", { preHandler: staff }, async () => ({
    objects: await loadObjects(db, { activeOnly: false }),
    collections: await db.query("SELECT slug, name, description FROM collections ORDER BY slug"),
  }));

  app.put("/v1/admin/objects/:slug", { preHandler: gameAdmin }, async (request) => {
    const { slug } = parse(z.object({ slug: z.string().min(1).max(64) }), request.params);
    const body = parse(
      z
        .object({
          rarity: z.enum(["common", "rare", "epic", "legendary"]).optional(),
          maxCopies: z.number().int().min(0).max(20).optional(),
          active: z.boolean().optional(),
          name: z.string().min(2).max(80).optional(),
          description: z.string().min(3).max(300).optional(),
        })
        .strict(),
      request.body,
    );
    const rows = await db.query(
      `UPDATE garden_objects SET rarity = COALESCE($2, rarity), max_copies = COALESCE($3, max_copies), active = COALESCE($4, active), name = COALESCE($5, name), description = COALESCE($6, description) WHERE slug = $1 RETURNING slug`,
      [
        slug,
        body.rarity ?? null,
        body.maxCopies ?? null,
        body.active ?? null,
        body.name ?? null,
        body.description ?? null,
      ],
    );
    if (!rows.length) throw new HttpError(404, "Objet introuvable");
    await audit(db, userOf(request).id, "admin.object.update", slug, body);
    return { ok: true };
  });

  app.put("/v1/admin/collections/:slug", { preHandler: gameAdmin }, async (request) => {
    const { slug } = parse(
      z.object({ slug: z.enum(["bloom", "mother", "renewal", "wisdom", "first_steps"]) }),
      request.params,
    );
    const body = parse(
      z.object({ name: z.string().min(2).max(80), description: z.string().min(3).max(300) }).strict(),
      request.body,
    );
    await db.query(
      "INSERT INTO collections (slug, name, description) VALUES ($1, $2, $3) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description",
      [slug, body.name, body.description],
    );
    await audit(db, userOf(request).id, "admin.collection.save", slug);
    return { ok: true };
  });

  app.get("/v1/admin/reward-config", { preHandler: staff }, async () => loadRewardConfig(db));

  app.put("/v1/admin/reward-config", { preHandler: gameAdmin }, async (request) => {
    const weights = z
      .object({
        common: z.number().min(0).max(1000),
        rare: z.number().min(0).max(1000),
        epic: z.number().min(0).max(1000),
        legendary: z.number().min(0).max(1000),
      })
      .strict();
    const body = parse(z.object({ rarityWeights: weights }).strict(), request.body);
    const errors = options.validateRewardConfig(body);
    if (errors.length) throw new HttpError(422, errors.join(" "));
    await db.query(
      "UPDATE reward_config SET rarity_weights = $1::jsonb, updated_at = now(), updated_by = $2 WHERE id = 1",
      [JSON.stringify(body.rarityWeights), userOf(request).id],
    );
    await audit(db, userOf(request).id, "admin.reward_config.update", undefined, body.rarityWeights);
    return { ok: true };
  });

  // ---------------------------------------------------------------- Aggregated statistics (no individual data)
  app.get("/v1/admin/stats", { preHandler: staff }, async () => {
    const dau = await db.query(
      "SELECT day::text AS day, count(*)::int AS users FROM activity_days WHERE day >= $1::date - 30 GROUP BY day ORDER BY day",
      [dayIn(new Date())],
    );
    const retention = await db.query(
      `WITH cohorts AS (SELECT DISTINCT user_hash, first_day FROM activity_days WHERE first_day >= $1::date - 60)
       SELECT
         count(*)::int AS cohort_size,
         count(*) FILTER (WHERE EXISTS (SELECT 1 FROM activity_days a WHERE a.user_hash = c.user_hash AND a.day = c.first_day + 1))::int AS d1,
         count(*) FILTER (WHERE EXISTS (SELECT 1 FROM activity_days a WHERE a.user_hash = c.user_hash AND a.day = c.first_day + 7))::int AS d7,
         count(*) FILTER (WHERE EXISTS (SELECT 1 FROM activity_days a WHERE a.user_hash = c.user_hash AND a.day = c.first_day + 30))::int AS d30
       FROM cohorts c`,
      [dayIn(new Date())],
    );
    const metrics = await db.query(
      "SELECT metric, dimension, sum(value)::int AS value FROM analytics_daily WHERE day >= $1::date - 30 GROUP BY metric, dimension ORDER BY metric, dimension",
      [dayIn(new Date())],
    );
    // Small groups are hidden to avoid re-identification.
    return {
      dailyActiveUsers: dau,
      retention: retention[0],
      metrics: metrics.filter(
        (row) => Number((row as { value: number }).value) >= 5 || !(row as { dimension: string }).dimension,
      ),
    };
  });
}
