import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createStaff, createTestApp, register, type TestApp } from "./helpers";

describe("content languages", () => {
  let t: TestApp;
  beforeAll(async () => {
    t = await createTestApp();
  });
  afterAll(() => t.close());

  const approveAndPublish = async (headers: Record<string, string>, query: string) => {
    for (const action of ["approve", "publish"] as const) {
      const response = await t.app.inject({
        method: "POST",
        url: `/v1/admin/contents/hydration/1/${action}${query}`,
        headers,
        ...(action === "approve" ? { payload: { reviewerName: "Dr Test", reviewDueAt: "2027-06-01" } } : {}),
      });
      expect(response.statusCode).toBe(200);
    }
  };

  it("serves a translation only once it is published, otherwise the published French reference", async () => {
    const patient = await register(t);
    const doctor = await createStaff(t, "medical_reviewer");
    const source = (
      await t.db.query<{ title: string }>(
        "SELECT title FROM education_contents WHERE slug = 'hydration' AND language = 'fr'",
      )
    )[0]!;
    // The seed registers the English translation as a version in review.
    const seeded = (
      await t.db.query<{ title: string; status: string }>(
        "SELECT title, status FROM education_contents WHERE slug = 'hydration' AND language = 'en' AND version = 1",
      )
    )[0]!;
    expect(seeded.status).toBe("in_review");
    const read = async (lang: string) =>
      (
        await t.app.inject({ method: "GET", url: `/v1/academy/hydration?lang=${lang}`, headers: patient.headers })
      ).json<{
        content: { title: string; language: string };
      }>();

    // Neither version published: unavailable in production mode.
    expect(
      (await t.app.inject({ method: "GET", url: "/v1/academy/hydration?lang=en", headers: patient.headers }))
        .statusCode,
    ).toBe(404);

    await approveAndPublish(doctor.headers, "");
    expect((await read("en")).content).toMatchObject({ title: source.title, language: "fr" });

    await approveAndPublish(doctor.headers, "?language=en");
    expect((await read("en")).content).toMatchObject({ title: seeded.title, language: "en" });
    // Publishing the English version does not touch the French one.
    expect((await read("fr")).content).toMatchObject({ title: source.title, language: "fr" });
  });
});
