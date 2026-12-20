// Hawae Bloom — minimal administration. Tokens stay in memory only (never in
// localStorage); permissions are enforced by the API. The 15-minute access token
// is renewed with the rotating refresh token while the reviewer is active; after
// 30 minutes without activity the session is closed.
const state = { token: null, refreshToken: null, expiresAt: 0, role: null, lastActivity: Date.now() };
const IDLE_LIMIT_MS = 30 * 60 * 1000;
let refreshing = null;
const $ = (selector) => document.querySelector(selector);

function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  for (const child of children.flat())
    node.append(child instanceof Node ? child : document.createTextNode(String(child ?? "")));
  return node;
}

function startSession(tokens) {
  state.token = tokens.accessToken;
  state.refreshToken = tokens.refreshToken;
  state.expiresAt = Date.now() + tokens.expiresIn * 1000;
}

function endSession(message) {
  state.token = null;
  state.refreshToken = null;
  $("#app").hidden = true;
  $("#session").hidden = true;
  $("#login").hidden = false;
  $("#login-error").textContent = message;
}

/** One renewal at a time: the refresh token rotates, and reusing it would revoke the session. */
function refreshSession() {
  if (!state.refreshToken) return Promise.resolve(false);
  if (Date.now() - state.lastActivity > IDLE_LIMIT_MS) {
    endSession("Session fermée après 30 minutes d'inactivité. Reconnectez-vous.");
    return Promise.resolve(false);
  }
  refreshing ??= fetch("/v1/auth/refresh", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refreshToken: state.refreshToken }),
  })
    .then(async (response) => {
      if (!response.ok) {
        endSession("Session expirée. Reconnectez-vous.");
        return false;
      }
      startSession(await response.json());
      return true;
    })
    .catch(() => false)
    .finally(() => (refreshing = null));
  return refreshing;
}

for (const type of ["click", "keydown", "input"])
  document.addEventListener(type, () => (state.lastActivity = Date.now()), { passive: true });

async function api(path, options = {}, retried = false) {
  const authRoute = path.startsWith("/v1/auth/");
  if (!authRoute && state.refreshToken && Date.now() > state.expiresAt - 60_000) await refreshSession();
  const response = await fetch(path, {
    ...options,
    // Declare JSON only when a body is sent: Fastify rejects an empty JSON body.
    headers: {
      ...(options.body ? { "content-type": "application/json" } : {}),
      ...(state.token ? { authorization: `Bearer ${state.token}` } : {}),
    },
  });
  if (response.status === 401 && !authRoute && !retried && (await refreshSession())) return api(path, options, true);
  const body = response.headers.get("content-type")?.includes("json") ? await response.json() : null;
  if (!response.ok) throw new Error(body?.error ?? `Erreur ${response.status}`);
  return body;
}

function say(text, isError = false) {
  const message = $("#message");
  message.textContent = text;
  message.className = isError ? "message error" : "message";
}

const can = {
  review: () => state.role === "medical_reviewer",
  edit: () => state.role === "game_admin" || state.role === "medical_reviewer",
  game: () => state.role === "game_admin",
};

// ---------------------------------------------------------------- Login
$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  try {
    const result = await api("/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    if (result.user.role === "patient") throw new Error("Ce compte n'a pas accès à l'administration.");
    startSession(result);
    state.role = result.user.role;
    state.lastActivity = Date.now();
    $("#login-error").textContent = "";
    $("#who").textContent = `${result.user.firstName} · ${result.user.role}`;
    $("#login").hidden = true;
    $("#app").hidden = false;
    $("#session").hidden = false;
    showTab("contents");
  } catch (error) {
    $("#login-error").textContent = error.message;
  }
});

$("#logout").addEventListener("click", async () => {
  if (state.refreshToken)
    await api("/v1/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken: state.refreshToken }) }).catch(
      () => undefined,
    );
  location.reload();
});

// ---------------------------------------------------------------- Tabs
document
  .querySelectorAll("[data-tab]")
  .forEach((button) => button.addEventListener("click", () => showTab(button.dataset.tab)));

function showTab(tab) {
  document
    .querySelectorAll("[data-tab]")
    .forEach((button) => button.setAttribute("aria-selected", String(button.dataset.tab === tab)));
  document.querySelectorAll("[data-panel]").forEach((panel) => (panel.hidden = panel.dataset.panel !== tab));
  say("");
  ({ contents: loadContents, missions: loadMissions, objects: loadObjects, stats: loadStats })
    [tab]()
    .catch((error) => say(error.message, true));
}

// ---------------------------------------------------------------- Contents
let contents = [];
$("#content-filter").addEventListener("change", renderContents);
$("#content-language").addEventListener("change", renderContents);

async function loadContents() {
  contents = (await api("/v1/admin/contents")).contents;
  renderContents();
}

async function contentAction(content, action, body) {
  try {
    await api(
      `/v1/admin/contents/${encodeURIComponent(content.slug)}/${content.version}/${action}?language=${content.language ?? "fr"}`,
      {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
      },
    );
    say(`${content.title} (v${content.version}) : ${action} effectué.`);
    await loadContents();
  } catch (error) {
    say(error.message, true);
  }
}

// ---------------------------------------------------------------- Review of several contents at once
// Each content is still approved by its own request, so the audit log keeps one entry per content.
const selected = new Set();
const keyOf = (content) => `${content.slug}@${content.language ?? "fr"}@${content.version}`;
/** Each language version is reviewed separately; French is the reference. */
const LANGUAGE_NAMES = { fr: "Français", ar: "Arabe", en: "Anglais", aeb: "Derja" };
const selectable = (content) => can.review() && (content.status === "in_review" || content.status === "approved");

function visibleContents() {
  const filter = $("#content-filter").value;
  const language = $("#content-language").value;
  return contents.filter(
    (content) => (!filter || content.status === filter) && (!language || (content.language ?? "fr") === language),
  );
}

function updateBulkBar() {
  for (const key of [...selected])
    if (!contents.some((content) => keyOf(content) === key && selectable(content))) selected.delete(key);
  $("#bulk-bar").hidden = !can.review();
  $("#bulk-count").textContent = `${selected.size} sélectionné(s)`;
}

async function bulkAction(status, action, body) {
  const targets = contents.filter((content) => selected.has(keyOf(content)) && content.status === status);
  if (!targets.length) return say(`Aucun contenu sélectionné au statut ${status}.`, true);
  const failures = [];
  for (const content of targets) {
    try {
      await api(
        `/v1/admin/contents/${encodeURIComponent(content.slug)}/${content.version}/${action}?language=${content.language ?? "fr"}`,
        {
          method: "POST",
          body: body ? JSON.stringify(body) : undefined,
        },
      );
    } catch (error) {
      failures.push(`${content.title} : ${error.message}`);
    }
  }
  selected.clear();
  await loadContents();
  say(
    failures.length
      ? `${targets.length - failures.length} sur ${targets.length} effectués. Échecs : ${failures.join(" ; ")}`
      : `${targets.length} contenu(s) : ${action} effectué.`,
    failures.length > 0,
  );
}

$("#bulk-all").addEventListener("click", () => {
  for (const content of visibleContents()) if (selectable(content)) selected.add(keyOf(content));
  renderContents();
});

$("#bulk-approve").addEventListener("click", () => {
  const count = contents.filter((content) => selected.has(keyOf(content)) && content.status === "in_review").length;
  if (!count) return say("Cochez d'abord des contenus au statut in_review.", true);
  const reviewerName = prompt(
    `Vous attestez avoir relu les ${count} contenu(s) sélectionné(s).\nNom et qualité de la relectrice (ex. Dr A. Ben Salem, gynécologue)`,
  );
  if (!reviewerName) return;
  const reviewDueAt = prompt(
    "Date de prochaine relecture (AAAA-MM-JJ, dans les 3 ans)",
    new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
  );
  if (reviewDueAt) bulkAction("in_review", "approve", { reviewerName, reviewDueAt });
});

$("#bulk-publish").addEventListener("click", () => {
  const count = contents.filter((content) => selected.has(keyOf(content)) && content.status === "approved").length;
  if (!count) return say("Cochez d'abord des contenus au statut approved.", true);
  if (confirm(`Publier ${count} contenu(s) validé(s) ? Ils seront visibles par les patientes.`))
    bulkAction("approved", "publish");
});

function renderContents() {
  updateBulkBar();
  const rows = visibleContents();
  $("#contents").replaceChildren(
    ...rows.map((content) => {
      const actions = [el("button", { class: "small ghost", onclick: () => viewContent(content) }, "Lire")];
      if (content.status === "draft" && can.edit())
        actions.push(el("button", { class: "small", onclick: () => contentAction(content, "submit") }, "Soumettre"));
      if (content.status === "in_review" && can.review()) {
        actions.push(
          el(
            "button",
            {
              class: "small",
              onclick: () => {
                const reviewerName = prompt("Nom et qualité de la relectrice (ex. Dr A. Ben Salem, gynécologue)");
                if (!reviewerName) return;
                const reviewDueAt = prompt(
                  "Date de prochaine relecture (AAAA-MM-JJ, dans les 3 ans)",
                  new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
                );
                if (reviewDueAt) contentAction(content, "approve", { reviewerName, reviewDueAt });
              },
            },
            "Valider",
          ),
          el(
            "button",
            {
              class: "small ghost",
              onclick: () => {
                const comment = prompt("Motif du renvoi");
                if (comment) contentAction(content, "return", { comment });
              },
            },
            "Renvoyer",
          ),
        );
      }
      if (content.status === "approved" && can.review())
        actions.push(el("button", { class: "small", onclick: () => contentAction(content, "publish") }, "Publier"));
      if (content.status !== "archived" && can.review())
        actions.push(
          el(
            "button",
            {
              class: "small danger",
              onclick: () =>
                confirm("Archiver ce contenu ? Les missions liées ne seront plus proposées.") &&
                contentAction(content, "archive"),
            },
            "Archiver",
          ),
        );
      const checkbox = selectable(content)
        ? el("input", {
            type: "checkbox",
            "aria-label": `Sélectionner ${content.title}`,
            onchange: (event) => {
              if (event.target.checked) selected.add(keyOf(content));
              else selected.delete(keyOf(content));
              updateBulkBar();
            },
          })
        : "";
      if (checkbox && selected.has(keyOf(content))) checkbox.checked = true;
      return el(
        "tr",
        {},
        el("td", {}, checkbox),
        el("td", {}, el("strong", {}, content.title), el("div", { class: "muted" }, content.slug)),
        el("td", {}, LANGUAGE_NAMES[content.language ?? "fr"]),
        el("td", {}, `v${content.version}`),
        el("td", {}, content.category),
        el("td", {}, el("span", { class: `badge ${content.status}` }, content.status)),
        el(
          "td",
          {},
          content.reviewer ? `${content.reviewer} · ${content.validatedAt}` : "—",
          el("div", { class: "muted" }, `prochaine : ${content.reviewDueAt}`),
        ),
        el("td", {}, actions),
      );
    }),
  );
}

function viewContent(content) {
  $("#content-view").replaceChildren(
    el("h2", {}, content.title),
    el(
      "p",
      { class: "muted" },
      `${content.category} · ${content.targetPopulation} · v${content.version} · ${content.status} · auteur : ${content.author}`,
    ),
    el("p", {}, content.summary),
    ...content.sections.flatMap((section) => [el("h3", {}, section.heading), el("p", {}, section.body)]),
    content.warningSigns?.length
      ? el(
          "div",
          { class: "warning" },
          el("strong", {}, "Signes d'alerte"),
          el(
            "ul",
            {},
            content.warningSigns.map((sign) => el("li", {}, sign)),
          ),
        )
      : "",
    el("h3", {}, "Références"),
    el(
      "ul",
      {},
      content.references.map((reference) =>
        el(
          "li",
          {},
          `${reference.organisation} — ${reference.title} `,
          el("a", { href: reference.url, target: "_blank", rel: "noopener noreferrer" }, "lien"),
        ),
      ),
    ),
    el("p", { class: "muted" }, `Juridictions : ${content.jurisdictions.join(", ")}`),
  );
  $("#content-dialog").showModal();
}

// ---------------------------------------------------------------- Missions
async function loadMissions() {
  const { missions } = await api("/v1/admin/missions");
  $("#missions").replaceChildren(
    ...missions.map((mission) =>
      el(
        "tr",
        {},
        el("td", {}, el("strong", {}, mission.title), el("div", { class: "muted" }, mission.objective)),
        el("td", {}, mission.category),
        el("td", {}, mission.eligibility.lifeStagesAny.join(", ") || "toutes"),
        el("td", {}, mission.eligibility.topic ?? "—"),
        el("td", {}, `${mission.cooldownDays} j`),
        el("td", {}, mission.completion.type),
        el("td", {}, el("span", { class: `badge ${mission.status}` }, mission.status)),
        el(
          "td",
          {},
          can.game()
            ? ["published", "draft", "archived"]
                .filter((status) => status !== mission.status)
                .map((status) =>
                  el(
                    "button",
                    {
                      class: `small ${status === "archived" ? "danger" : ""}`,
                      onclick: () => setMissionStatus(mission, status),
                    },
                    status,
                  ),
                )
            : "—",
        ),
      ),
    ),
  );
}

async function setMissionStatus(mission, status) {
  try {
    await api(`/v1/admin/missions/${encodeURIComponent(mission.slug)}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
    say(`Mission « ${mission.title} » : ${status}.`);
    await loadMissions();
  } catch (error) {
    say(error.message, true);
  }
}

// ---------------------------------------------------------------- Objects and rarity
async function loadObjects() {
  const config = await api("/v1/admin/reward-config");
  const form = $("#rarity-form");
  for (const [key, value] of Object.entries(config.rarityWeights)) form.elements[key].value = value;
  form.querySelectorAll("input, button").forEach((input) => (input.disabled = !can.game()));
  const { objects } = await api("/v1/admin/objects");
  $("#objects").replaceChildren(
    ...objects.map((object) =>
      el(
        "tr",
        {},
        el("td", {}, el("strong", {}, object.name), el("div", { class: "muted" }, object.description)),
        el("td", {}, object.kind),
        el(
          "td",
          {},
          [object.collections?.join(", "), object.season && `saison : ${object.season}`].filter(Boolean).join(" · ") ||
            "—",
        ),
        el("td", {}, object.rarity),
        el("td", {}, object.maxCopies),
        el(
          "td",
          {},
          can.game()
            ? el(
                "button",
                { class: "small ghost", onclick: () => toggleObject(object) },
                object.retired ? "Activer" : "Désactiver",
              )
            : "—",
        ),
      ),
    ),
  );
}

$("#rarity-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  const rarityWeights = Object.fromEntries(
    ["common", "rare", "epic", "legendary"].map((key) => [key, Number(form.get(key))]),
  );
  try {
    await api("/v1/admin/reward-config", { method: "PUT", body: JSON.stringify({ rarityWeights }) });
    say("Probabilités enregistrées.");
  } catch (error) {
    say(error.message, true);
  }
});

async function toggleObject(object) {
  try {
    await api(`/v1/admin/objects/${encodeURIComponent(object.slug)}`, {
      method: "PUT",
      body: JSON.stringify({ active: Boolean(object.retired) }),
    });
    await loadObjects();
  } catch (error) {
    say(error.message, true);
  }
}

// ---------------------------------------------------------------- Stats
async function loadStats() {
  const stats = await api("/v1/admin/stats");
  const retention = stats.retention ?? {};
  const pct = (value) => (retention.cohort_size ? `${Math.round((100 * value) / retention.cohort_size)} %` : "—");
  const today = stats.dailyActiveUsers.at(-1);
  $("#stats").replaceChildren(
    el(
      "div",
      { class: "stat-grid" },
      el("div", { class: "stat" }, "Utilisatrices actives aujourd'hui", el("strong", {}, today?.users ?? 0)),
      el("div", { class: "stat" }, "Rétention J1", el("strong", {}, pct(retention.d1))),
      el("div", { class: "stat" }, "Rétention J7", el("strong", {}, pct(retention.d7))),
      el("div", { class: "stat" }, "Rétention J30", el("strong", {}, pct(retention.d30))),
    ),
    el(
      "table",
      {},
      el(
        "thead",
        {},
        el("tr", {}, el("th", {}, "Indicateur (30 jours)"), el("th", {}, "Détail"), el("th", {}, "Valeur")),
      ),
      el(
        "tbody",
        {},
        stats.metrics.map((row) =>
          el("tr", {}, el("td", {}, row.metric), el("td", {}, row.dimension || "—"), el("td", {}, row.value)),
        ),
      ),
    ),
  );
}
