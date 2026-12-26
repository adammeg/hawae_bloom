import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createAdmin } from "../src/create-admin";
import type { MailMessage } from "../src/newsletter";
import { parseBody, renderNewsletter } from "../src/newsletter";
import { createStaff, createTestApp, register, type TestApp } from "./helpers";

const outbox: MailMessage[] = [];
let mailDown = false;
const mailer = {
  send: async (message: MailMessage) => {
    if (mailDown) throw new Error("connection refused");
    outbox.push(message);
  },
};

let t: TestApp;
let admin: { headers: Record<string, string> };
beforeAll(async () => {
  t = await createTestApp({ mailer });
  admin = await createStaff(t, "admin");
});
afterAll(() => t.close());
afterEach(() => {
  outbox.length = 0;
  mailDown = false;
});

type Method = "GET" | "POST" | "PUT" | "DELETE";
const call = (method: Method, url: string, payload?: object, headers = admin.headers) =>
  t.app.inject({ method, url, headers, ...(payload ? { payload } : {}) });
const subscribe = (headers: Record<string, string>, granted = true) =>
  call("POST", "/v1/me/consents", { kind: "newsletter", version: "1", granted }, headers);
const newsletterStatus = async (id: string) =>
  (await call("GET", "/v1/admin/newsletters"))
    .json()
    .newsletters.find((newsletter: { id: string }) => newsletter.id === id);
const until = async (check: () => Promise<boolean>) => {
  for (let index = 0; index < 100 && !(await check()); index += 1) await new Promise((r) => setTimeout(r, 30));
};
const draft = async (subject: string) =>
  (await call("POST", "/v1/admin/newsletters", { subject, body: "Bonjour,\n\nVoici les nouvelles." })).json()
    .id as string;

describe("permissions", () => {
  it("keeps the dashboard for the administrator, who can also do what the other roles do", async () => {
    const urls = ["announcements", "newsletters", "settings", "team", "audit"];
    for (const role of ["game_admin", "medical_reviewer", "analyst"] as const) {
      const staff = await createStaff(t, role);
      for (const url of urls)
        expect((await call("GET", `/v1/admin/${url}`, undefined, staff.headers)).statusCode).toBe(403);
      expect((await call("GET", "/v1/admin/overview", undefined, staff.headers)).statusCode).toBe(200);
    }
    const patient = await register(t);
    for (const url of [...urls, "overview", "meta", "contents"])
      expect((await call("GET", `/v1/admin/${url}`, undefined, patient.headers)).statusCode).toBe(403);
    for (const url of [...urls, "overview", "meta", "contents", "missions", "objects", "stats"])
      expect((await call("GET", `/v1/admin/${url}`)).statusCode).toBe(200);
  });

  it("still requires every step of the medical review from the administrator", async () => {
    const url = "/v1/admin/contents/hydration/1";
    expect((await call("POST", `${url}/publish`)).statusCode).toBe(409);
    const approval = { reviewerName: "Dr Test", reviewDueAt: "2027-06-01" };
    expect((await call("POST", `${url}/approve`, approval)).statusCode).toBe(200);
    expect((await call("POST", `${url}/publish`)).statusCode).toBe(200);
  });
});

describe("editing a sheet", () => {
  it("creates a new version; the published one stays until the new one is published, older waiting ones leave", async () => {
    const source = (await call("GET", "/v1/admin/contents"))
      .json()
      .contents.find((c: { slug: string; language: string }) => c.slug === "breathing" && c.language === "fr");
    const save = async (summary: string) => {
      const { title, category, targetPopulation, sections, references, jurisdictions, reviewDueAt } = source;
      const body = { title, category, targetPopulation, summary, sections, references, jurisdictions, reviewDueAt };
      return (await call("POST", "/v1/admin/contents/breathing", body)).json().version as number;
    };
    const states = async () =>
      Object.fromEntries(
        (
          await t.db.query<{ version: number; status: string }>(
            "SELECT version, status FROM education_contents WHERE slug = 'breathing' AND language = 'fr'",
          )
        ).map((row) => [row.version, row.status]),
      );
    const first = await save("Premier essai de modification.");
    const second = await save("Deuxième essai de modification.");
    expect(await states()).toEqual({ [source.version]: "in_review", [first]: "archived", [second]: "draft" });
    await call("POST", `/v1/admin/contents/breathing/${second}/submit`);
    expect(await states()).toEqual({ [source.version]: "archived", [first]: "archived", [second]: "in_review" });
  });
});

describe("information shown in the app", () => {
  const texts = { fr: { title: "Cabinet fermé", body: "Fermeture du 1er au 7." } };

  it("shows only what is published and current, in the language of the patient or in French", async () => {
    const create = async (extra: object) =>
      (
        await call("POST", "/v1/admin/announcements", {
          texts,
          contentSlug: null,
          startsOn: "2026-01-01",
          endsOn: null,
          ...extra,
        })
      ).json().id as string;
    const visible = await create({ texts: { ...texts, en: { title: "Closed", body: "Closed from 1 to 7." } } });
    const ended = await create({ endsOn: "2026-01-02" });
    const later = await create({ startsOn: "2099-01-01" });
    await create({});
    for (const id of [visible, ended, later])
      await call("POST", `/v1/admin/announcements/${id}/status`, { status: "published" });
    const read = async (lang: string) => (await t.app.inject({ url: `/v1/information?lang=${lang}` })).json();
    expect((await read("en")).announcements).toEqual([
      { id: visible, title: "Closed", body: "Closed from 1 to 7.", contentSlug: null },
    ]);
    expect((await read("ar")).announcements[0].title).toBe("Cabinet fermé");
    await call("POST", `/v1/admin/announcements/${visible}/status`, { status: "archived" });
    expect((await read("fr")).announcements).toEqual([]);
  });

  it("refuses impossible dates and unknown sheets", async () => {
    const base = { texts, contentSlug: null, startsOn: "2026-05-02", endsOn: null };
    expect((await call("POST", "/v1/admin/announcements", { ...base, endsOn: "2026-05-01" })).statusCode).toBe(400);
    expect((await call("POST", "/v1/admin/announcements", { ...base, startsOn: "2026-02-31" })).statusCode).toBe(400);
    expect((await call("POST", "/v1/admin/announcements", { ...base, contentSlug: "inconnue" })).statusCode).toBe(422);
  });

  it("publishes the contact details, and refuses an unsafe link", async () => {
    const contact = {
      contactName: "Cabinet Test",
      contactEmail: "contact@test.local",
      contactPhone: "+216 70 000 000",
      contactAddress: "",
      openingHours: "Lundi 9 h – 17 h",
      website: "",
    };
    expect((await call("PUT", "/v1/admin/settings", contact)).statusCode).toBe(200);
    expect((await t.app.inject({ url: "/v1/information" })).json().contact).toEqual(contact);
    expect((await call("PUT", "/v1/admin/settings", { ...contact, website: "javascript:alert(1)" })).statusCode).toBe(
      400,
    );
  });
});

describe("newsletter", () => {
  it("escapes what is typed and understands headings, lists and links", () => {
    expect(parseBody("## Titre\nTexte\n\n- un\n- deux")).toEqual([
      { type: "heading", text: "Titre" },
      { type: "paragraph", text: "Texte" },
      { type: "list", items: ["un", "deux"] },
    ]);
    const { html } = renderNewsletter(
      { subject: "<script>x</script>", body: 'Voir https://exemple.tn/a?b=1&c=2. <img src=x onerror="y">' },
      "https://api.test/u",
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain('href="https://exemple.tn/a?b=1&amp;c=2"');
  });

  it("goes only to adults who accepted it, once each, with a working unsubscribe link", async () => {
    const [yes, no, minor, withdrawn, gone] = await Promise.all([1, 2, 3, 4, 5].map(() => register(t)));
    for (const patient of [yes!, minor!, withdrawn!, gone!]) await subscribe(patient.headers);
    await subscribe(withdrawn!.headers, false);
    await call("PUT", "/v1/profile", { ageRange: "13-17" }, minor!.headers);
    await t.app.inject({
      method: "DELETE",
      url: "/v1/me",
      headers: gone!.headers,
      payload: { password: "motdepasse-test" },
    });

    const id = await draft("Nouvelles de janvier");
    // The number confirmed must be the real one.
    expect((await call("POST", `/v1/admin/newsletters/${id}/send`, { recipients: 4 })).statusCode).toBe(409);
    expect((await newsletterStatus(id)).status).toBe("draft");
    expect((await call("POST", `/v1/admin/newsletters/${id}/send`, { recipients: 1 })).statusCode).toBe(200);
    await until(async () => (await newsletterStatus(id)).status === "sent");
    expect(outbox.map((message) => message.to)).toEqual([yes!.email]);
    expect(outbox.some((message) => message.to === no!.email)).toBe(false);
    expect((await call("POST", `/v1/admin/newsletters/${id}/send`, { recipients: 1 })).statusCode).toBe(409);
    expect(
      (await call("PUT", `/v1/admin/newsletters/${id}`, { subject: "Autre", body: "Autre texte" })).statusCode,
    ).toBe(409);

    const link = /<(.*)>/.exec(outbox[0]!.headers!["List-Unsubscribe"]!)![1]!;
    // Opening the link changes nothing; confirming it does.
    expect((await t.app.inject({ url: link })).body).toContain("Confirmer la désinscription");
    expect((await call("GET", "/v1/admin/newsletters")).json().subscribers).toBe(1);
    expect((await t.app.inject({ method: "POST", url: `${link}x` })).statusCode).toBe(400);
    const oneClick = await t.app.inject({
      method: "POST",
      url: link,
      headers: { "content-type": "application/x-www-form-urlencoded" },
      payload: "List-Unsubscribe=One-Click",
    });
    expect(oneClick.statusCode).toBe(200);
    expect((await call("GET", "/v1/admin/newsletters")).json().subscribers).toBe(0);
  });

  it("comes in the language of the app, in French when it was not translated", async () => {
    const [french, derja, english] = await Promise.all([1, 2, 3].map(() => register(t)));
    await subscribe(french!.headers);
    await call(
      "POST",
      "/v1/me/consents",
      { kind: "newsletter", version: "1", granted: true, language: "aeb" },
      derja!.headers,
    );
    await subscribe(english!.headers);
    await call("PUT", "/v1/me/newsletter-language", { language: "en" }, english!.headers);
    expect((await call("GET", "/v1/me", undefined, derja!.headers)).json().newsletterLanguage).toBe("aeb");

    const translations = { aeb: { subject: "أخبار", body: "عسلامة،\n\n- وحدة\n- زوز" } };
    const { id } = (
      await call("POST", "/v1/admin/newsletters", { subject: "Nouvelles", body: "Bonjour à toutes", translations })
    ).json();
    const { languages } = (await call("GET", "/v1/admin/newsletters")).json();
    expect(languages).toEqual({ fr: 1, aeb: 1, en: 1 });
    await call("POST", `/v1/admin/newsletters/${id}/send`, { recipients: 3 });
    await until(async () => (await newsletterStatus(id)).status === "sent");
    const mail = Object.fromEntries(outbox.map((message) => [message.to, message]));
    expect(mail[french!.email]!.subject).toBe("Nouvelles");
    expect(mail[english!.email]!.subject).toBe("Nouvelles");
    expect(mail[derja!.email]!.subject).toBe("أخبار");
    expect(mail[derja!.email]!.html).toContain('dir="rtl"');
    expect(mail[derja!.email]!.text).toContain("وقّف النيوزليتر");

    const link = /<(.*)>/.exec(mail[derja!.email]!.headers!["List-Unsubscribe"]!)![1]!;
    expect((await t.app.inject({ url: link })).body).toContain("ما عادش توصلك");
    for (const patient of [french!, derja!, english!]) await subscribe(patient.headers, false);
  });

  it("offers the first issues in French and derja, ready to save and to test in each language", async () => {
    const { templates } = (await call("GET", "/v1/admin/newsletters")).json();
    expect(templates.map((template: { id: string }) => template.id)).toEqual([
      "welcome",
      "ramadan",
      "time-for-you",
      "march-8",
    ]);
    for (const { subject, body, translations } of templates) {
      const shape = (text: string) =>
        parseBody(text).map((block) => (block.type === "list" ? block.items.length : block.type));
      expect(shape(translations.aeb.body)).toEqual(shape(body));
      const saved = await call("POST", "/v1/admin/newsletters", { subject, body, translations });
      expect(saved.statusCode).toBe(200);
      outbox.length = 0;
      const test = (await call("POST", `/v1/admin/newsletters/${saved.json().id}/test`)).json();
      expect(test.count).toBe(2);
      expect(outbox.map((message) => message.subject)).toEqual([
        `[Test] ${subject}`,
        `[Test] ${translations.aeb.subject}`,
      ]);
      const preview = (await call("POST", "/v1/admin/newsletters/preview", { subject, body, translations })).json();
      expect(Object.keys(preview.translations)).toEqual(["aeb"]);
    }
  });

  it("pauses when the mail server is down, then resumes without sending twice", async () => {
    const patients = await Promise.all(Array.from({ length: 8 }, () => register(t)));
    for (const patient of patients) await subscribe(patient.headers);
    const id = await draft("Nouvelles de février");
    mailDown = true;
    await call("POST", `/v1/admin/newsletters/${id}/send`, { recipients: 8 });
    await until(async () => (await newsletterStatus(id)).status === "paused");
    expect(await newsletterStatus(id)).toMatchObject({ status: "paused", sent: 0, total: 8 });
    mailDown = false;
    // One of them unsubscribes meanwhile.
    await subscribe(patients[0]!.headers, false);
    expect((await call("POST", `/v1/admin/newsletters/${id}/resume`)).statusCode).toBe(200);
    await until(async () => (await newsletterStatus(id)).status === "sent");
    expect(outbox.map((message) => message.to).sort()).toEqual(
      patients
        .slice(1)
        .map((patient) => patient.email)
        .sort(),
    );
  });

  it("sends a test to the administrator only, and says when e-mail is not configured", async () => {
    const id = await draft("Essai");
    const { to } = (await call("POST", `/v1/admin/newsletters/${id}/test`)).json();
    expect(outbox.map((message) => [message.to, message.subject])).toEqual([[to, "[Test] Essai"]]);

    const plain = await createTestApp();
    try {
      const boss = await createStaff(plain, "admin");
      const inject = (method: Method, url: string, payload?: object) =>
        plain.app.inject({ method, url, headers: boss.headers, ...(payload ? { payload } : {}) });
      expect((await inject("GET", "/v1/admin/overview")).json().mailConfigured).toBe(false);
      const created = await inject("POST", "/v1/admin/newsletters", { subject: "Essai", body: "Un texte assez long" });
      expect((await inject("POST", `/v1/admin/newsletters/${created.json().id}/test`)).statusCode).toBe(503);
    } finally {
      await plain.close();
    }
  });
});

describe("accounts and team", () => {
  it("finds a patient by her exact address, without her life stages, and deletes on confirmation", async () => {
    const patient = await register(t);
    const found = (await call("POST", "/v1/admin/patients/search", { email: patient.email })).json().patient;
    expect(Object.keys(found).sort()).toEqual(["createdAt", "email", "firstName", "id", "newsletter", "sessions"]);
    const url = `/v1/admin/patients/${patient.user.id}`;
    expect((await call("POST", `${url}/sign-out`)).statusCode).toBe(200);
    expect(
      (
        await t.app.inject({
          method: "POST",
          url: "/v1/auth/refresh",
          payload: { refreshToken: patient.refreshToken },
        })
      ).statusCode,
    ).toBe(401);
    expect((await call("DELETE", url, { email: "autre@test.local" })).statusCode).toBe(409);
    expect((await call("DELETE", url, { email: patient.email })).statusCode).toBe(200);
    expect((await call("POST", "/v1/admin/patients/search", { email: patient.email })).json().patient).toBeNull();
  });

  it("manages the team, never one's own access", async () => {
    const member = {
      email: "relectrice@test.local",
      firstName: "Amel",
      role: "medical_reviewer",
      password: "x".repeat(12),
    };
    const { id } = (await call("POST", "/v1/admin/team", member)).json();
    expect((await call("POST", "/v1/admin/team", member)).statusCode).toBe(409);
    const login = (password: string) =>
      t.app.inject({ method: "POST", url: "/v1/auth/login", payload: { email: member.email, password } });
    const colleague = await createStaff(t, "medical_reviewer");
    const contents = () => call("GET", "/v1/admin/contents", undefined, colleague.headers);
    expect((await contents()).statusCode).toBe(200);
    expect((await call("PUT", `/v1/admin/team/${id}/password`, { password: "y".repeat(12) })).statusCode).toBe(200);
    expect((await login("y".repeat(12))).statusCode).toBe(200);
    expect((await call("PUT", `/v1/admin/team/${colleague.id}/role`, { role: "patient" })).statusCode).toBe(200);
    expect((await contents()).statusCode).toBe(403);

    const me = (await call("GET", "/v1/me")).json().id;
    expect((await call("PUT", `/v1/admin/team/${me}/role`, { role: "patient" })).statusCode).toBe(409);
    // A patient account cannot be promoted from here.
    const patient = await register(t);
    expect((await call("PUT", `/v1/admin/team/${patient.user.id}/role`, { role: "admin" })).statusCode).toBe(404);
  });

  it("creates the administrator from the terminal, or gives full access to an existing account", async () => {
    const answers =
      (...lines: string[]) =>
      async () =>
        lines.shift()!;
    const login = async (email: string, password: string) =>
      (await t.app.inject({ method: "POST", url: "/v1/auth/login", payload: { email, password } })).json().user?.role;
    await expect(createAdmin(t.db, answers("chef@test.local", "Nour", "court"))).rejects.toThrow("12 caractères");
    await expect(
      createAdmin(t.db, answers("chef@test.local", "Nour", "motdepasse-long", "motdepasse-lonG")),
    ).rejects.toThrow("différents");
    await createAdmin(t.db, answers("Chef@test.local", "Nour", "motdepasse-long", "motdepasse-long"));
    expect(await login("chef@test.local", "motdepasse-long")).toBe("admin");
    const patient = await register(t);
    await createAdmin(t.db, answers(patient.email));
    expect(await login(patient.email, "motdepasse-test")).toBe("admin");
  });

  it("changes one's own password and closes the other sessions", async () => {
    const patient = await register(t);
    const change = (current: string) =>
      call("PUT", "/v1/me/password", { current, next: "nouveau-motdepasse" }, patient.headers);
    expect((await change("faux")).statusCode).toBe(403);
    const tokens = await change("motdepasse-test");
    expect(tokens.statusCode).toBe(200);
    const refresh = (refreshToken: string) =>
      t.app.inject({ method: "POST", url: "/v1/auth/refresh", payload: { refreshToken } });
    expect((await refresh(tokens.json().refreshToken)).statusCode).toBe(200);
  });

  it("records what the team does, by pages", async () => {
    const { entries } = (await call("GET", "/v1/admin/audit")).json();
    expect(entries.some((entry: { actor: string | null }) => entry.actor === "Staff")).toBe(true);
    expect(entries.every((entry: { action: string }) => /^(admin|medical|newsletter)\./.test(entry.action))).toBe(true);
    const next = (await call("GET", `/v1/admin/audit?before=${entries[1].id}`)).json().entries;
    expect(next[0].id).toBeLessThan(entries[1].id);
  });
});
