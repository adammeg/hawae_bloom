import { act, api, badge, button, can, el, label, LABELS, options, say, state, table } from "./core.js";
import { openForm } from "./forms.js";

// ---------------------------------------------------------------- Missions
export async function missions(root, reload) {
  const [{ missions: items }, { contents }] = await Promise.all([api("/v1/admin/missions"), api("/v1/admin/contents")]);
  const sheets = new Map(contents.filter((c) => (c.language ?? "fr") === "fr").map((c) => [c.slug, c.title]));
  const setStatus = (mission, status, done) =>
    act(
      () => api(`/v1/admin/missions/${encodeURIComponent(mission.slug)}/status`, { method: "POST", body: { status } }),
      done,
      reload,
    );
  root.append(
    el(
      "p",
      { class: "lead" },
      "Une mission est proposée seulement si sa fiche est publiée. Les récompenses saluent la participation, jamais un résultat de santé.",
    ),
    can.game()
      ? el(
          "div",
          { class: "toolbar" },
          el("button", { type: "button", onclick: () => edit(null, items, sheets, reload) }, "Créer une mission"),
        )
      : "",
    table(
      ["Mission", "Pour qui", "Type", "État", "Actions"],
      items.map((mission) => [
        [el("strong", {}, mission.title), el("div", { class: "muted" }, mission.objective)],
        mission.eligibility.lifeStagesAny.map((stage) => label("stage", stage)).join(", ") || "Toutes",
        [
          label("completion", mission.completion.type),
          el("div", { class: "muted" }, `revient après ${mission.cooldownDays} j`),
        ],
        badge(mission.status, label("mission", mission.status)),
        can.game()
          ? [
              button("Modifier", () => edit(mission, items, sheets, reload), "ghost"),
              mission.status === "published"
                ? button(
                    "Archiver",
                    () => setStatus(mission, "archived", "Mission archivée : elle n'est plus proposée."),
                    "ghost",
                  )
                : button("Publier", () => setStatus(mission, "published", "Mission publiée.")),
            ]
          : "—",
      ]),
      "Aucune mission.",
    ),
  );
}

function edit(mission, items, sheets, reload) {
  const is = (type) => (values) => values.type === type;
  const completion = mission?.completion ?? { type: "read", minSeconds: 30 };
  openForm({
    title: mission ? `Modifier « ${mission.title} »` : "Nouvelle mission",
    intro:
      mission?.status === "published"
        ? "Déjà publiée : vos changements seront visibles tout de suite, en français. Les traductions sont intégrées à l'app."
        : "Elle sera enregistrée en brouillon.",
    fields: [
      ...(mission
        ? []
        : [
            {
              name: "slug",
              label: "Identifiant",
              required: true,
              maxlength: 64,
              hint: "Lettres minuscules sans accent, chiffres et tirets.",
            },
          ]),
      { name: "title", label: "Titre", required: true, maxlength: 120 },
      {
        name: "objective",
        label: "Objectif, affiché avant d'accepter",
        type: "textarea",
        rows: 3,
        required: true,
        maxlength: 400,
      },
      {
        name: "category",
        label: "Catégorie",
        type: "select",
        required: true,
        options: options("category", state.meta.categories),
      },
      { name: "contentSlug", label: "Fiche liée", type: "select", required: true, options: [...sheets] },
      {
        name: "lifeStagesAny",
        label: "Étapes de vie",
        type: "checks",
        options: options("stage", state.meta.lifeStages),
        hint: "Aucune cochée : proposée à toutes. Sinon, seulement aux patientes qui ont choisi l'une de ces étapes et accepté la personnalisation.",
      },
      {
        name: "topic",
        label: "Sujet sensible",
        type: "select",
        options: [["", "Aucun"], ...options("topic", state.meta.topics)],
        hint: "Les patientes qui refusent ce sujet ne la verront pas.",
      },
      {
        name: "cooldownDays",
        label: "Jours avant de la proposer de nouveau",
        type: "number",
        required: true,
        min: 0,
        max: 365,
      },
      {
        name: "type",
        label: "Comment la terminer",
        type: "select",
        required: true,
        options: options("completion", ["read", "self_report", "quiz"]),
      },
      {
        name: "minSeconds",
        label: "Durée minimale de lecture, en secondes",
        type: "number",
        required: true,
        min: 5,
        max: 600,
        showIf: is("read"),
      },
      {
        name: "prompt",
        label: "Phrase à confirmer",
        required: true,
        maxlength: 300,
        hint: "Exemple : J'ai fait l'exercice de respiration.",
        showIf: is("self_report"),
      },
      {
        name: "questions",
        label: "Questions",
        type: "repeat",
        itemLabel: "une question",
        showIf: is("quiz"),
        fields: [
          { name: "question", label: "Question", required: true, maxlength: 300 },
          {
            name: "choices",
            label: "Réponses",
            type: "lines",
            rows: 3,
            required: true,
            hint: "Une par ligne, de 2 à 5.",
          },
          { name: "correct", label: "Numéro de la bonne réponse", type: "number", required: true, min: 1, max: 5 },
          { name: "explanation", label: "Explication", type: "textarea", rows: 2, required: true, maxlength: 500 },
        ],
      },
      {
        name: "minCorrect",
        label: "Bonnes réponses nécessaires",
        type: "number",
        required: true,
        min: 1,
        max: 10,
        showIf: is("quiz"),
      },
    ],
    values: {
      ...(mission ?? { cooldownDays: 14 }),
      lifeStagesAny: mission?.eligibility.lifeStagesAny,
      topic: mission?.eligibility.topic ?? "",
      type: completion.type,
      minSeconds: completion.minSeconds ?? 30,
      prompt: completion.prompt,
      minCorrect: completion.minCorrect ?? 1,
      questions: completion.questions?.map((question) => ({ ...question, correct: question.correctIndex + 1 })) ?? [{}],
    },
    submit: async (values) => {
      const slug = mission?.slug ?? values.slug;
      if (!mission && !/^[a-z0-9-]{3,64}$/.test(slug))
        throw new Error("L'identifiant n'accepte que des lettres minuscules sans accent, des chiffres et des tirets.");
      if (!mission && items.some((item) => item.slug === slug)) throw new Error("Cet identifiant existe déjà.");
      let result = { type: "read", minSeconds: values.minSeconds };
      if (values.type === "self_report") result = { type: "self_report", prompt: values.prompt };
      if (values.type === "quiz") {
        const questions = values.questions.map(({ id, question, choices, correct, explanation }, index) => {
          if (choices.length < 2 || choices.length > 5)
            throw new Error(`Question ${index + 1} : écrivez de 2 à 5 réponses.`);
          if (correct > choices.length) throw new Error(`Question ${index + 1} : la bonne réponse n'existe pas.`);
          return {
            id: id ?? `q${Date.now().toString(36)}${index}`,
            question,
            choices,
            correctIndex: correct - 1,
            explanation,
          };
        });
        if (!questions.length) throw new Error("Ajoutez au moins une question.");
        if (values.minCorrect > questions.length)
          throw new Error("Il y a moins de questions que de bonnes réponses demandées.");
        result = { type: "quiz", questions, minCorrect: values.minCorrect };
      }
      await api(`/v1/admin/missions/${encodeURIComponent(slug)}`, {
        method: "PUT",
        body: {
          category: values.category,
          title: values.title,
          objective: values.objective,
          contentSlug: values.contentSlug,
          cooldownDays: values.cooldownDays,
          completion: result,
          eligibility: {
            ...(mission?.eligibility.ageRanges ? { ageRanges: mission.eligibility.ageRanges } : {}),
            lifeStagesAny: values.lifeStagesAny,
            ...(values.topic ? { topic: values.topic } : {}),
            requiresPersonalisation:
              values.lifeStagesAny.length > 0 || Boolean(mission?.eligibility.requiresPersonalisation),
          },
          ...(mission?.collectionAffinity ? { collectionAffinity: mission.collectionAffinity } : {}),
        },
      });
      await reload(mission ? "Mission enregistrée." : "Mission créée en brouillon. Publiez-la quand elle est prête.");
    },
  });
}

// ---------------------------------------------------------------- Garden
export async function garden(root, reload) {
  const [config, { objects }] = await Promise.all([api("/v1/admin/reward-config"), api("/v1/admin/objects")]);
  const total = Object.values(config.rarityWeights).reduce((sum, value) => sum + value, 0);
  const editRarity = () =>
    openForm({
      title: "Chances de gagner chaque rareté",
      intro: "Des poids relatifs : 60, 25, 12 et 3 donnent 60 %, 25 %, 12 % et 3 %.",
      fields: state.meta.rarities.map((rarity) => ({
        name: rarity,
        label: label("rarity", rarity),
        type: "number",
        min: 0,
        max: 1000,
        required: true,
      })),
      values: config.rarityWeights,
      submit: async (rarityWeights) => {
        await api("/v1/admin/reward-config", { method: "PUT", body: { rarityWeights } });
        await reload("Chances enregistrées.");
      },
    });
  const save = (object, body) => api(`/v1/admin/objects/${encodeURIComponent(object.slug)}`, { method: "PUT", body });
  const editObject = (object) =>
    openForm({
      title: object.name,
      fields: [
        {
          name: "rarity",
          label: "Rareté",
          type: "select",
          required: true,
          options: options("rarity", state.meta.rarities),
        },
        { name: "maxCopies", label: "Nombre maximal d'exemplaires", type: "number", required: true, min: 0, max: 20 },
      ],
      values: object,
      submit: async (values) => {
        await save(object, values);
        await reload("Objet enregistré.");
      },
    });
  root.append(
    el(
      "p",
      { class: "lead" },
      "Ce que les missions peuvent faire gagner. Les noms, dessins et collections sont intégrés à l'app et changent avec ses mises à jour.",
    ),
    el(
      "section",
      { class: "card" },
      el("h2", {}, "Chances de gagner"),
      el(
        "p",
        {},
        state.meta.rarities
          .map((rarity) => [rarity, config.rarityWeights[rarity]])
          .map(([rarity, weight]) => `${LABELS.rarity[rarity]} ${Math.round((100 * weight) / total)} %`)
          .join(", "),
      ),
      can.game() ? button("Modifier les chances", editRarity, "ghost") : null,
    ),
    table(
      ["Objet", "Rareté", "Exemplaires", "État", "Actions"],
      objects.map((object) => [
        [el("strong", {}, object.name), el("div", { class: "muted" }, object.description)],
        label("rarity", object.rarity),
        object.maxCopies,
        object.retired ? badge("archived", "Désactivé") : badge("published", "Actif"),
        can.game()
          ? [
              button("Modifier", () => editObject(object), "ghost"),
              button(
                object.retired ? "Activer" : "Désactiver",
                () =>
                  act(
                    () => save(object, { active: Boolean(object.retired) }),
                    object.retired ? "Objet activé." : "Objet désactivé : celles qui l'ont le gardent.",
                    reload,
                  ),
                "ghost",
              ),
            ]
          : "—",
      ]),
      "Aucun objet.",
    ),
  );
  say("");
}
