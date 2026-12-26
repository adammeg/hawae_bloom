import { api, can, date, el, plural, table } from "./core.js";

const METRICS = {
  account_created: "Comptes créés",
  app_open: "Ouvertures de l'app",
  mission_completed: "Missions terminées",
  mission_offered: "Missions proposées",
  mission_skipped: "Missions passées",
  garden_view: "Visites du jardin",
  garden_interaction: "Actions dans le jardin",
  collection_view: "Visites des collections",
  academy_view: "Lectures de fiches",
  notification_opt_out: "Notifications désactivées",
  garden_load: "Chargement du jardin",
  garden_fallback_2d: "Jardin affiché en 2D",
};

export async function overview(root) {
  const [data, stats] = await Promise.all([api("/v1/admin/overview"), api("/v1/admin/stats")]);
  const todo = [
    [
      data.contents_overdue,
      (n) => `${plural(n, "fiche")} à relire de nouveau : date dépassée, plus proposées dans les missions`,
      "contents",
      true,
    ],
    [data.contents_in_review, (n) => `${plural(n, "fiche")} en attente de relecture`, "contents"],
    [data.contents_approved, (n) => `${plural(n, "fiche validée", "fiches validées")} à publier`, "contents"],
    [data.contents_due_soon, (n) => `${plural(n, "fiche")} à relire dans les 30 jours`, "contents"],
    can.admin() && [
      data.newsletters_paused,
      (n) => `${plural(n, "newsletter")} en pause : le service d'e-mails n'a pas répondu`,
      "newsletter",
      true,
    ],
    can.admin() && [data.newsletter_drafts, (n) => `${plural(n, "newsletter")} en brouillon`, "newsletter"],
    can.admin() &&
      !data.mailConfigured && [
        1,
        () => "L'envoi d'e-mails n'est pas configuré : la newsletter ne peut pas partir",
        "newsletter",
      ],
    [
      // One or two are typing mistakes.
      data.refused_codes >= 3 && data.refused_codes,
      (n) =>
        `${plural(n, "code de sécurité refusé", "codes de sécurité refusés")} en 24 h. Si ce n'est pas l'équipe, quelqu'un connaît un mot de passe : changez-le`,
      can.admin() ? "audit" : null,
      true,
    ],
    [
      data.failed_logins >= 20 && data.failed_logins,
      (n) => `${n} connexions échouées en 24 h`,
      can.admin() ? "audit" : null,
      true,
    ],
  ].filter((item) => item && item[0]);
  const figure = (value, text, detail) =>
    el(
      "div",
      { class: "figure" },
      el("strong", {}, value.toLocaleString("fr-FR")),
      el("span", {}, text),
      detail ? el("small", { class: "muted" }, detail) : null,
    );
  const retention = stats.retention ?? {};
  const rate = (value) => (retention.cohort_size ? `${Math.round((100 * value) / retention.cohort_size)} %` : "—");

  root.append(
    el(
      "section",
      { class: "card" },
      el("h2", {}, "À faire"),
      todo.length
        ? el(
            "ul",
            { class: "todo" },
            todo.map(([count, text, page, urgent]) =>
              el(
                "li",
                { class: urgent ? "urgent" : "" },
                page ? el("a", { href: `#${page}` }, text(count)) : text(count),
              ),
            ),
          )
        : el("p", {}, "Tout est à jour."),
    ),
    el(
      "section",
      { class: "figures" },
      figure(data.patients, "patientes inscrites", `${data.new_patients} cette semaine`),
      figure(data.active_today, "actives aujourd'hui"),
      figure(data.missions_completed, "missions terminées", "7 derniers jours"),
      figure(data.contents_published, "fiches publiées"),
      figure(data.subscribers, "abonnées à la newsletter"),
      figure(data.announcements_visible, "informations affichées"),
    ),
    el(
      "section",
      { class: "card" },
      el("h2", {}, "Patientes actives par jour, 30 derniers jours"),
      activityChart(stats.dailyActiveUsers),
      retention.cohort_size > 0 &&
        el(
          "p",
          { class: "muted" },
          `Reviennent le lendemain : ${rate(retention.d1)}. Après 7 jours : ${rate(retention.d7)}. Après 30 jours : ${rate(retention.d30)}.`,
        ),
    ),
    el(
      "details",
      { class: "card" },
      el("summary", {}, "Tous les chiffres"),
      el("p", { class: "muted" }, "Statistiques anonymes. Les groupes de moins de 5 personnes sont masqués."),
      table(
        ["Jour", "Patientes actives"],
        stats.dailyActiveUsers.toReversed().map((row) => [date(row.day), row.users]),
        "Aucune activité sur la période.",
      ),
      table(
        ["Indicateur, 30 jours", "Détail", "Total"],
        stats.metrics.map((row) => [METRICS[row.metric] ?? row.metric, row.dimension || "—", row.value]),
        "Aucun indicateur sur la période.",
      ),
    ),
  );
}

/** One series, one colour; the exact values are in the tooltip and in the table below. */
function activityChart(rows) {
  if (!rows.length) return el("p", { class: "empty" }, "Aucune activité pour l'instant.");
  const svg = (tag, attributes, ...children) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    node.append(...children);
    return node;
  };
  const byDay = new Map(rows.map((row) => [row.day, row.users]));
  const last = new Date(`${new Date().toLocaleDateString("sv-SE")}T12:00:00`).getTime();
  const days = Array.from({ length: 30 }, (_, index) =>
    new Date(last - (29 - index) * 86_400_000).toLocaleDateString("sv-SE"),
  );
  const max = Math.max(...rows.map((row) => row.users));
  const [width, height, left, right, bottom] = [900, 220, 44, 12, 26];
  const step = (width - left - right) / days.length;
  const scale = (value) => (value / max) * (height - bottom - 14);
  const base = height - bottom;
  const tip = el("div", { class: "tip", role: "status" });
  const show = (day) =>
    (tip.textContent = `${date(day)} : ${plural(byDay.get(day) ?? 0, "patiente active", "patientes actives")}`);
  const hide = () => (tip.textContent = "Survolez une barre pour voir le détail.");
  hide();
  const chart = svg(
    "svg",
    {
      viewBox: `0 0 ${width} ${height}`,
      class: "chart",
      role: "img",
      "aria-label": `Patientes actives par jour, maximum ${max}`,
    },
    svg("line", { x1: left, x2: width, y1: base - scale(max), y2: base - scale(max), class: "grid" }),
    svg("line", { x1: left, x2: width, y1: base, y2: base, class: "axis" }),
    svg("text", { x: left - 8, y: base - scale(max) + 5, "text-anchor": "end" }, String(max)),
    svg("text", { x: left - 8, y: base, "text-anchor": "end" }, "0"),
    ...days.flatMap((day, index) => {
      const x = left + index * step;
      const h = scale(byDay.get(day) ?? 0);
      const w = step - 6;
      const r = Math.min(4, h);
      const bar = h
        ? [
            svg("path", {
              class: "bar",
              d: `M${x + 3},${base}v${-(h - r)}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}v${h - r}z`,
            }),
          ]
        : [];
      const hit = svg("rect", { x, y: 0, width: step, height: base, class: "hit" });
      hit.addEventListener("pointerenter", () => show(day));
      hit.addEventListener("pointerdown", () => show(day));
      const tick =
        index % 7 === 1
          ? [
              svg(
                "text",
                { x: x + step / 2, y: height - 6, "text-anchor": "middle" },
                `${day.slice(8)}/${day.slice(5, 7)}`,
              ),
            ]
          : [];
      return [svg("g", {}, ...bar, hit), ...tick];
    }),
  );
  chart.addEventListener("pointerleave", hide);
  return el("div", {}, chart, tip);
}
