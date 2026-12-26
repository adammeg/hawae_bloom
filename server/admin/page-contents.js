import {
  act,
  api,
  append,
  badge,
  button,
  can,
  date,
  el,
  inDays,
  label,
  LABELS,
  options,
  plural,
  say,
  state,
  table,
} from "./core.js";
import { openForm, openView } from "./forms.js";

/** This guide ships with the app: the panel only records its medical review. */
const BUILT_IN = "pregnancy-weekly-guide";
const filters = { search: "", status: "", language: "fr" };
const selected = new Set();
const languageOf = (content) => content.language ?? "fr";
const keyOf = (content) => `${content.slug}@${languageOf(content)}@${content.version}`;
const path = (content, action) =>
  `/v1/admin/contents/${encodeURIComponent(content.slug)}/${content.version}/${action}?language=${languageOf(content)}`;
const selectable = (content) => can.review() && ["in_review", "approved"].includes(content.status);
const normalise = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export async function contents(root, reload) {
  const all = (await api("/v1/admin/contents")).contents;
  for (const key of [...selected]) if (!all.some((c) => keyOf(c) === key && selectable(c))) selected.delete(key);
  const list = el("div");
  const count = el("span", { class: "muted" });
  const visible = () => {
    const search = normalise(filters.search);
    return all.filter(
      (c) =>
        (filters.status ? c.status === filters.status : c.status !== "archived") &&
        (!filters.language || languageOf(c) === filters.language) &&
        (!search || normalise(`${c.title} ${c.slug}`).includes(search)),
    );
  };
  const step = (content, action, done, body) =>
    act(() => api(path(content, action), { method: "POST", body }), done, reload);

  const approve = (targets) =>
    openForm({
      title: targets.length > 1 ? `Valider ${targets.length} fiches` : `Valider « ${targets[0].title} »`,
      submitLabel: "Valider",
      fields: [
        {
          name: "reviewerName",
          label: "Nom et qualité, affichés aux patientes",
          required: true,
          maxlength: 120,
          minlength: 3,
          hint: "Exemple : Dr A. Ben Salem, gynécologue",
        },
        {
          name: "reviewDueAt",
          label: "Prochaine relecture",
          type: "date",
          required: true,
          value: inDays(365),
          min: inDays(1),
          max: inDays(3 * 365),
          hint: "Dans les 3 ans.",
        },
        {
          name: "attest",
          label:
            targets.length > 1 ? "J'atteste avoir relu chacune de ces fiches." : "J'atteste avoir relu cette fiche.",
          type: "checkbox",
          required: true,
        },
      ],
      submit: async ({ reviewerName, reviewDueAt }) => {
        // One request per sheet, so that the log keeps one entry per sheet.
        for (const [index, content] of targets.entries())
          await api(path(content, "approve"), { method: "POST", body: { reviewerName, reviewDueAt } }).catch(
            (error) => {
              throw new Error(`${content.title} : ${error.message} (${index} validée(s) avant l'erreur)`);
            },
          );
        await reload(
          `${plural(targets.length, "fiche validée", "fiches validées")}. Publiez pour les montrer aux patientes.`,
        );
      },
    });
  const publishAll = (targets) =>
    confirm(`Publier ${plural(targets.length, "fiche")} ? Les patientes les verront tout de suite.`) &&
    act(
      async () => {
        for (const content of targets) await api(path(content, "publish"), { method: "POST" });
      },
      `${plural(targets.length, "fiche publiée", "fiches publiées")}.`,
      reload,
    );
  const chosen = (status) => all.filter((c) => selected.has(keyOf(c)) && c.status === status);

  function render() {
    const rows = visible();
    count.textContent = selected.size ? `${plural(selected.size, "sélectionnée")}` : plural(rows.length, "fiche");
    list.replaceChildren(
      table(
        [...(can.review() ? ["Choix"] : []), "Fiche", "État", "Relecture", "Actions"],
        rows.map((c) => {
          const overdue = c.status === "published" && c.reviewDueAt < inDays(0);
          const check = el("input", {
            type: "checkbox",
            checked: selected.has(keyOf(c)),
            disabled: !selectable(c),
            "aria-label": `Sélectionner ${c.title}`,
            onchange: (event) => {
              if (event.target.checked) selected.add(keyOf(c));
              else selected.delete(keyOf(c));
              count.textContent = plural(selected.size, "sélectionnée");
            },
          });
          return [
            ...(can.review() ? [check] : []),
            [
              el("strong", { dir: "auto" }, c.title),
              el(
                "div",
                { class: "muted" },
                `${label("category", c.category)} · version ${c.version}${filters.language ? "" : ` · ${LABELS.language[languageOf(c)]}`}`,
              ),
            ],
            [badge(overdue ? "alert" : c.status, overdue ? "À relire" : label("content", c.status))],
            c.reviewer ? [c.reviewer, el("div", { class: "muted" }, `prochaine : ${date(c.reviewDueAt)}`)] : "—",
            [
              button("Lire", () => view(c), "ghost"),
              can.edit() && c.status !== "archived" ? button("Modifier", () => edit(c, all, reload), "ghost") : null,
              can.edit() && c.status === "draft"
                ? button("Envoyer en relecture", () => step(c, "submit", "Fiche envoyée en relecture."))
                : null,
              can.review() && c.status === "in_review" ? button("Valider", () => approve([c])) : null,
              can.review() && c.status === "in_review"
                ? button(
                    "Renvoyer",
                    () =>
                      openForm({
                        title: `Renvoyer « ${c.title} » en brouillon`,
                        submitLabel: "Renvoyer",
                        fields: [
                          {
                            name: "comment",
                            label: "Ce qu'il faut corriger",
                            type: "textarea",
                            required: true,
                            maxlength: 1000,
                          },
                        ],
                        submit: async (values) => {
                          await api(path(c, "return"), { method: "POST", body: values });
                          await reload("Fiche renvoyée en brouillon.");
                        },
                      }),
                    "ghost",
                  )
                : null,
              can.review() && c.status === "approved" ? button("Publier", () => publishAll([c])) : null,
              can.review() && c.status !== "archived"
                ? button(
                    "Archiver",
                    () =>
                      confirm(
                        `Archiver « ${c.title} » ? Elle ne sera plus visible, et ses missions ne seront plus proposées.`,
                      ) && step(c, "archive", "Fiche archivée."),
                    "danger",
                  )
                : null,
            ],
          ];
        }),
        "Aucune fiche ne correspond à ces filtres.",
      ),
    );
  }

  const filter = (name, text, choices) =>
    el(
      "label",
      {},
      text,
      el(
        "select",
        { onchange: (event) => ((filters[name] = event.target.value), render()) },
        choices.map(([value, choice]) => el("option", { value, selected: filters[name] === value }, choice)),
      ),
    );
  append(root, [
    el(
      "p",
      { class: "lead" },
      "Brouillon, relecture, validation, publication : une fiche n'est visible par les patientes qu'après ces quatre étapes. Modifier une fiche publiée crée une nouvelle version ; l'ancienne reste affichée en attendant.",
    ),
    el(
      "div",
      { class: "toolbar" },
      el(
        "label",
        {},
        "Rechercher",
        el("input", {
          type: "search",
          value: filters.search,
          oninput: (event) => ((filters.search = event.target.value), render()),
        }),
      ),
      filter("status", "État", [["", "Toutes, sauf archivées"], ...Object.entries(LABELS.content)]),
      filter("language", "Langue", [["", "Toutes"], ...Object.entries(LABELS.language)]),
      can.edit() ? el("button", { type: "button", onclick: () => edit(null, all, reload) }, "Écrire une fiche") : null,
    ),
    el(
      "div",
      { class: "toolbar" },
      count,
      can.review()
        ? [
            button(
              "Tout cocher",
              () => (
                visible()
                  .filter(selectable)
                  .forEach((c) => selected.add(keyOf(c))),
                render()
              ),
              "ghost",
            ),
            button("Tout décocher", () => (selected.clear(), render()), "ghost"),
            button("Valider la sélection", () =>
              chosen("in_review").length
                ? approve(chosen("in_review"))
                : say("Cochez d'abord des fiches en relecture.", true),
            ),
            button("Publier la sélection", () =>
              chosen("approved").length
                ? publishAll(chosen("approved"))
                : say("Cochez d'abord des fiches validées.", true),
            ),
          ]
        : null,
    ),
    list,
  ]);
  render();
}

function view(content) {
  openView(
    content.title,
    el(
      "p",
      { class: "muted" },
      `${label("category", content.category)} · ${content.targetPopulation} · version ${content.version} · ${label("content", content.status)} · auteur : ${content.author}`,
    ),
    el("p", { dir: "auto" }, content.summary),
    content.sections.map((section) => [
      el("h3", { dir: "auto" }, section.heading),
      el("p", { class: "pre", dir: "auto" }, section.body),
    ]),
    content.warningSigns?.length
      ? el(
          "div",
          { class: "notice" },
          el("strong", {}, "Signes d'alerte"),
          el(
            "ul",
            { dir: "auto" },
            content.warningSigns.map((sign) => el("li", {}, sign)),
          ),
        )
      : null,
    el("h3", {}, "Références"),
    el(
      "ul",
      {},
      content.references.map((reference) =>
        el(
          "li",
          {},
          `${reference.organisation}, `,
          el("a", { href: reference.url, target: "_blank", rel: "noopener noreferrer" }, reference.title),
        ),
      ),
    ),
  );
}

function edit(content, all, reload) {
  if (content?.slug === BUILT_IN)
    return say(
      "Le guide semaine par semaine est intégré à l'app : son texte se change avec une mise à jour de l'app, pas ici.",
      true,
    );
  openForm({
    title: content ? `Modifier « ${content.title} »` : "Nouvelle fiche",
    intro: content
      ? `Un nouveau brouillon en ${LABELS.language[languageOf(content)].toLowerCase()} sera créé. Il devra être relu, validé et publié. Pensez aux autres langues.`
      : "La fiche sera enregistrée en brouillon.",
    fields: [
      ...(content
        ? []
        : [
            {
              name: "slug",
              label: "Identifiant",
              required: true,
              maxlength: 80,
              hint: "Lettres minuscules sans accent, chiffres et tirets. Exemple : endometriose-reperes",
            },
          ]),
      ...(content
        ? []
        : [
            {
              name: "language",
              label: "Langue",
              type: "select",
              required: true,
              options: options("language", state.meta.languages),
            },
          ]),
      { name: "title", label: "Titre", required: true, maxlength: 200 },
      {
        name: "category",
        label: "Catégorie",
        type: "select",
        required: true,
        options: options("category", state.meta.categories),
      },
      { name: "targetPopulation", label: "Pour qui", required: true, maxlength: 200 },
      { name: "summary", label: "Résumé", type: "textarea", required: true, maxlength: 600 },
      {
        name: "sections",
        label: "Parties",
        type: "repeat",
        itemLabel: "une partie",
        fields: [
          { name: "heading", label: "Titre de la partie", required: true, maxlength: 120 },
          { name: "body", label: "Texte", type: "textarea", rows: 6, required: true, maxlength: 3000 },
        ],
      },
      { name: "warningSigns", label: "Signes d'alerte", type: "lines", hint: "Un signe par ligne." },
      {
        name: "references",
        label: "Références",
        type: "repeat",
        itemLabel: "une référence",
        hint: "Au moins une.",
        fields: [
          { name: "organisation", label: "Organisme", required: true, maxlength: 80 },
          { name: "title", label: "Titre", required: true, maxlength: 300 },
          { name: "url", label: "Lien", type: "url", required: true, maxlength: 500 },
          { name: "year", label: "Année", type: "number", min: 1950, max: 2100 },
        ],
      },
      {
        name: "jurisdictions",
        label: "Pays des recommandations",
        type: "checks",
        options: [
          ["TN", "Tunisie"],
          ["INT", "International"],
          ["FR", "France"],
        ],
      },
      { name: "reviewDueAt", label: "Prochaine relecture", type: "date", required: true },
    ],
    values: content ?? {
      sections: [{}],
      references: [{}],
      jurisdictions: ["TN", "INT"],
      reviewDueAt: inDays(365),
      language: "fr",
    },
    submit: async ({ slug = content?.slug, language = languageOf(content ?? {}), warningSigns, ...values }) => {
      if (!content && !/^[a-z0-9-]{3,80}$/.test(slug))
        throw new Error("L'identifiant n'accepte que des lettres minuscules sans accent, des chiffres et des tirets.");
      if (!content && all.some((c) => c.slug === slug && languageOf(c) === language))
        throw new Error("Cette fiche existe déjà dans cette langue : utilisez « Modifier ».");
      if (!values.sections.length) throw new Error("Ajoutez au moins une partie.");
      if (!values.references.length) throw new Error("Ajoutez au moins une référence.");
      if (!values.jurisdictions.length) throw new Error("Choisissez au moins un pays.");
      const { version } = await api(`/v1/admin/contents/${encodeURIComponent(slug)}`, {
        method: "POST",
        body: { ...values, language, ...(warningSigns.length ? { warningSigns } : {}) },
      });
      filters.status = "";
      await reload(`Brouillon enregistré (version ${version}). Envoyez-le en relecture quand il est prêt.`);
    },
  });
}
