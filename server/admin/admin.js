// Hawae Bloom — administration dashboard: sign-in and navigation.
import { $, api, el, endSession, label, say, startSession, state } from "./core.js";
import { openForm } from "./forms.js";
import { announcements, newsletter } from "./page-communication.js";
import { contents } from "./page-contents.js";
import { garden, missions } from "./page-game.js";
import { audit, contact, patients, team } from "./page-manage.js";
import { overview } from "./page-overview.js";

const PAGES = {
  overview: { title: "Vue d'ensemble", render: overview },
  announcements: { title: "Informations", render: announcements, admin: true, group: "Communication" },
  newsletter: { title: "Newsletter", render: newsletter, admin: true, group: "Communication" },
  contents: { title: "Fiches médicales", render: contents, group: "Contenu de l'app" },
  missions: { title: "Missions", render: missions, group: "Contenu de l'app" },
  garden: { title: "Jardin", render: garden, group: "Contenu de l'app" },
  patients: { title: "Comptes patientes", render: patients, admin: true, group: "Gestion" },
  team: { title: "Équipe", render: team, admin: true, group: "Gestion" },
  contact: { title: "Coordonnées", render: contact, admin: true, group: "Gestion" },
  audit: { title: "Journal", render: audit, admin: true, group: "Gestion" },
};
const allowed = (page) => !page.admin || state.role === "admin";

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  try {
    const result = await api("/v1/auth/login", {
      method: "POST",
      body: { email: form.get("email"), password: form.get("password") },
    });
    if (result.user.role === "patient") throw new Error("Ce compte n'a pas accès à l'administration.");
    startSession(result);
    Object.assign(state, { role: result.user.role, userId: result.user.id, lastActivity: Date.now() });
    state.meta = await api("/v1/admin/meta");
    event.target.reset();
    $("#login-error").textContent = "";
    $("#who").textContent = result.user.firstName;
    $("#role").textContent = label("role", result.user.role);
    $("#login").hidden = true;
    $("#app").hidden = false;
    buildNav();
    await open();
  } catch (error) {
    $("#login-error").textContent = error.message;
  }
});

$("#logout").addEventListener("click", async () => {
  if (state.refreshToken)
    await api("/v1/auth/logout", { method: "POST", body: { refreshToken: state.refreshToken } }).catch(() => undefined);
  endSession("Session fermée.");
});

$("#password").addEventListener("click", () =>
  openForm({
    title: "Changer mon mot de passe",
    intro: "Vos autres sessions seront fermées.",
    fields: [
      { name: "current", label: "Mot de passe actuel", type: "password", required: true },
      {
        name: "next",
        label: "Nouveau mot de passe",
        type: "password",
        required: true,
        minlength: 12,
        hint: "12 caractères minimum.",
      },
      { name: "again", label: "Nouveau mot de passe, encore une fois", type: "password", required: true },
    ],
    submit: async ({ current, next, again }) => {
      if (next !== again) throw new Error("Les deux nouveaux mots de passe sont différents.");
      startSession(await api("/v1/me/password", { method: "PUT", body: { current, next } }));
      say("Mot de passe changé.");
    },
  }),
);

function buildNav() {
  const visible = Object.entries(PAGES).filter(([, page]) => allowed(page));
  const groups = Map.groupBy(visible, ([, page]) => page.group ?? "");
  $("#nav").replaceChildren(
    ...[...groups].map(([group, pages]) =>
      el(
        "div",
        { class: "nav-group" },
        group ? el("p", {}, group) : null,
        pages.map(([id, page]) => el("a", { href: `#${id}`, "data-page": id }, page.title)),
      ),
    ),
  );
}

const menu = $("#menu");
const toggleMenu = (shown) => {
  $("#app").classList.toggle("menu-open", shown);
  menu.setAttribute("aria-expanded", String(shown));
};
menu.addEventListener("click", () => toggleMenu(menu.getAttribute("aria-expanded") !== "true"));

let opening = 0;
async function open(message = "") {
  if (!state.token) return;
  const turn = ++opening;
  const id = location.hash.slice(1);
  const current = PAGES[id] && allowed(PAGES[id]) ? id : "overview";
  document.querySelectorAll("[data-page]").forEach((link) => {
    if (link.dataset.page === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const page = PAGES[current];
  $("#page-title").textContent = page.title;
  document.title = `${page.title} · Hawae Bloom`;
  const root = el("div");
  try {
    await page.render(root, open);
    // Another page was opened while this one was loading.
    if (turn !== opening) return;
    $("#page").replaceChildren(root);
    say(message);
  } catch (error) {
    if (turn === opening) {
      $("#page").replaceChildren();
      say(error.message, true);
    }
  }
}

window.addEventListener("hashchange", () => {
  toggleMenu(false);
  void open().then(() => {
    window.scrollTo(0, 0);
    $("#page-title").focus();
  });
});
