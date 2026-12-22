// Session, requests and small helpers. Tokens stay in memory only (never in
// localStorage); permissions are enforced by the API. The 15-minute access token
// is renewed while the person is active; after 30 minutes without activity the
// session is closed.
export const state = {
  token: null,
  refreshToken: null,
  expiresAt: 0,
  role: null,
  lastActivity: Date.now(),
  meta: null,
};
const IDLE_LIMIT_MS = 30 * 60 * 1000;
let refreshing = null;
export const $ = (selector) => document.querySelector(selector);

export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  append(node, children);
  return node;
}

export function append(node, children) {
  for (const child of children.flat(Infinity))
    if (child !== null && child !== undefined && child !== false && child !== "")
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}

export function startSession(tokens) {
  state.token = tokens.accessToken;
  state.refreshToken = tokens.refreshToken;
  state.expiresAt = Date.now() + tokens.expiresIn * 1000;
}

export function endSession(message) {
  state.token = null;
  state.refreshToken = null;
  $("#dialog").close();
  $("#app").hidden = true;
  $("#page").replaceChildren();
  $("#second-factor").replaceChildren();
  $("#second-factor").hidden = true;
  $("#login-form").hidden = false;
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

export async function api(path, { method = "GET", body } = {}, retried = false) {
  const authRoute = path.startsWith("/v1/auth/");
  if (!authRoute && state.refreshToken && Date.now() > state.expiresAt - 60_000) await refreshSession();
  const response = await fetch(path, {
    method,
    // Declare JSON only when a body is sent: Fastify rejects an empty JSON body.
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      ...(state.token ? { authorization: `Bearer ${state.token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error("Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez.");
  });
  if (response.status === 401 && !authRoute && !retried && (await refreshSession()))
    return api(path, { method, body }, true);
  const result = response.headers.get("content-type")?.includes("json") ? await response.json() : null;
  if (!response.ok) {
    const error = new Error(result?.error ?? `Erreur ${response.status}`);
    // Which fields were refused, and why (see forms.js).
    if (Array.isArray(result?.details)) error.details = result.details;
    throw error;
  }
  return result;
}

export function say(text, isError = false) {
  const message = $("#message");
  message.textContent = text;
  message.className = isError ? "message error" : "message";
}

export const can = {
  admin: () => state.role === "admin",
  review: () => ["admin", "medical_reviewer"].includes(state.role),
  edit: () => ["admin", "medical_reviewer", "game_admin"].includes(state.role),
  game: () => ["admin", "game_admin"].includes(state.role),
};

/** Runs an action, then says what happened; errors are shown, never swallowed. */
export async function act(action, success, after) {
  try {
    await action();
    if (after) await after();
    say(success);
  } catch (error) {
    say(error.message, true);
  }
}

export const button = (label, onclick, kind = "") =>
  el("button", { type: "button", class: `small ${kind}`, onclick }, label);
export const badge = (status, label) => el("span", { class: `badge ${status}` }, label);
export const date = (value, withTime = false) =>
  value
    ? new Intl.DateTimeFormat(
        "fr-FR",
        withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" },
      ).format(new Date(value.length === 10 ? `${value}T12:00:00` : value))
    : "—";
export const inDays = (days) => new Date(Date.now() + days * 86_400_000).toLocaleDateString("sv-SE");
export const plural = (count, one, many = `${one}s`) => `${count} ${count > 1 ? many : one}`;

/** Each cell carries its column name: on a phone, a row becomes a card. */
export function table(columns, rows, empty) {
  if (!rows.length) return el("p", { class: "empty" }, empty);
  return el(
    "table",
    {},
    el(
      "thead",
      {},
      el(
        "tr",
        {},
        columns.map((column) => el("th", { scope: "col" }, column)),
      ),
    ),
    el(
      "tbody",
      {},
      rows.map((cells) =>
        el(
          "tr",
          {},
          cells.map((cell, index) => el("td", { "data-label": columns[index] }, cell)),
        ),
      ),
    ),
  );
}

export const LABELS = {
  role: {
    admin: "Accès complet",
    medical_reviewer: "Relecture médicale",
    game_admin: "Jeu et missions",
    analyst: "Statistiques",
    patient: "Aucun accès",
  },
  language: { fr: "Français", ar: "Arabe", en: "Anglais", aeb: "Tunisien" },
  content: {
    draft: "Brouillon",
    in_review: "En relecture",
    approved: "Validée",
    published: "Publiée",
    archived: "Archivée",
  },
  mission: { draft: "Brouillon", published: "Publiée", archived: "Archivée" },
  category: {
    body_awareness: "Connaître son corps",
    menstrual_health: "Santé menstruelle",
    emotional_wellness: "Bien-être émotionnel",
    prevention: "Prévention",
    lifestyle: "Mode de vie",
    reproductive_health: "Santé reproductive",
    pregnancy: "Grossesse",
    postpartum: "Post-partum",
    perimenopause: "Périménopause",
    menopause: "Ménopause",
  },
  stage: {
    adolescence: "Adolescence",
    reproductive: "Vie reproductive",
    fertility: "Fertilité",
    pregnancy: "Grossesse",
    postpartum: "Post-partum",
    perimenopause: "Périménopause",
    menopause: "Ménopause",
  },
  topic: {
    sexuality: "Sexualité",
    contraception: "Contraception",
    fertility: "Fertilité",
    pregnancy: "Grossesse",
    pregnancy_loss: "Perte de grossesse",
    mental_health: "Santé mentale",
    nutrition_weight: "Nutrition et poids",
  },
  rarity: { common: "Commun", rare: "Rare", epic: "Épique", legendary: "Légendaire" },
  completion: { read: "Lecture", self_report: "Déclaration", quiz: "Quiz" },
};
export const label = (group, value) => LABELS[group][value] ?? value;
export const options = (group, values) => values.map((value) => [value, label(group, value)]);
