import { act, api, badge, button, date, el, inDays, LABELS, plural, table } from "./core.js";
import { openForm, openView } from "./forms.js";

// ---------------------------------------------------------------- Information shown in the app
const today = () => inDays(0);
function announcementState(item) {
  if (item.status === "archived") return ["archived", "Retirée"];
  if (item.status === "draft") return ["draft", "Brouillon"];
  if (item.startsOn > today()) return ["approved", "Programmée"];
  if (item.endsOn && item.endsOn < today()) return ["archived", "Terminée"];
  return ["published", "Affichée"];
}

export async function announcements(root, reload) {
  const [{ announcements: items }, { contents }] = await Promise.all([
    api("/v1/admin/announcements"),
    api("/v1/admin/contents"),
  ]);
  const sheets = new Map(
    contents.filter((c) => (c.language ?? "fr") === "fr" && c.status === "published").map((c) => [c.slug, c.title]),
  );
  const edit = (item) =>
    openForm({
      title: item ? "Modifier l'information" : "Nouvelle information",
      intro: item?.status === "published" ? "Déjà publiée : vos changements seront visibles tout de suite." : undefined,
      fields: [
        { name: "title", label: "Titre", required: true, maxlength: 120 },
        { name: "body", label: "Texte", type: "textarea", rows: 5, required: true, maxlength: 1500 },
        { name: "startsOn", label: "Afficher à partir du", type: "date", required: true },
        { name: "endsOn", label: "Jusqu'au", type: "date", hint: "Sans date de fin, l'information reste affichée." },
        {
          name: "contentSlug",
          label: "Fiche à ouvrir",
          type: "select",
          options: [
            ["", "Aucune"],
            ...sheets,
            ...(item?.contentSlug && !sheets.has(item.contentSlug) ? [[item.contentSlug, item.contentSlug]] : []),
          ],
          hint: "Seules les fiches publiées sont proposées.",
        },
        {
          name: "translations",
          label: "Traductions",
          type: "repeat",
          itemLabel: "une traduction",
          hint: "Sans traduction, le texte français est affiché.",
          fields: [
            {
              name: "language",
              label: "Langue",
              type: "select",
              required: true,
              options: ["ar", "en", "aeb"].map((l) => [l, LABELS.language[l]]),
            },
            { name: "title", label: "Titre", required: true, maxlength: 120 },
            { name: "body", label: "Texte", type: "textarea", required: true, maxlength: 1500 },
          ],
        },
      ],
      values: item
        ? {
            ...item.texts.fr,
            startsOn: item.startsOn,
            endsOn: item.endsOn,
            contentSlug: item.contentSlug ?? "",
            translations: Object.entries(item.texts)
              .filter(([language]) => language !== "fr")
              .map(([language, text]) => ({ language, ...text })),
          }
        : { startsOn: today() },
      submit: async (values) => {
        const languages = values.translations.map((translation) => translation.language);
        if (new Set(languages).size !== languages.length) throw new Error("Une langue est présente deux fois.");
        await api(`/v1/admin/announcements${item ? `/${item.id}` : ""}`, {
          method: item ? "PUT" : "POST",
          body: {
            texts: {
              fr: { title: values.title, body: values.body },
              ...Object.fromEntries(
                values.translations.map(({ language, title, body }) => [language, { title, body }]),
              ),
            },
            contentSlug: values.contentSlug || null,
            startsOn: values.startsOn,
            endsOn: values.endsOn || null,
          },
        });
        await reload(
          item ? "Information enregistrée." : "Brouillon enregistré. Publiez-le pour l'afficher dans l'app.",
        );
      },
    });
  const setStatus = (item, status, done) =>
    act(() => api(`/v1/admin/announcements/${item.id}/status`, { method: "POST", body: { status } }), done, reload);

  root.append(
    el(
      "p",
      { class: "lead" },
      "Messages courts affichés sur l'accueil de l'app : fermeture du cabinet, nouvelle fiche, campagne de dépistage. Tout le monde voit les mêmes, 5 au maximum.",
    ),
    el("div", { class: "toolbar" }, el("button", { type: "button", onclick: () => edit() }, "Écrire une information")),
    table(
      ["Information", "Période", "État", "Actions"],
      items.map((item) => {
        const [status, text] = announcementState(item);
        return [
          [el("strong", {}, item.texts.fr.title), el("div", { class: "muted clamp" }, item.texts.fr.body)],
          `${date(item.startsOn)}${item.endsOn ? ` au ${date(item.endsOn)}` : ", sans fin"}`,
          badge(status, text),
          [
            button("Modifier", () => edit(item), "ghost"),
            item.status === "published"
              ? button("Retirer", () => setStatus(item, "archived", "Information retirée de l'app."), "ghost")
              : button("Publier", () => setStatus(item, "published", "Information publiée."), ""),
          ],
        ];
      }),
      "Aucune information pour l'instant.",
    ),
  );
}

// ---------------------------------------------------------------- Newsletter
const NEWSLETTER = { draft: "Brouillon", sending: "Envoi en cours", paused: "En pause", sent: "Envoyée" };
const NEWSLETTER_BADGE = { draft: "draft", sending: "approved", paused: "alert", sent: "published" };

export async function newsletter(root, reload) {
  const data = await api("/v1/admin/newsletters");
  const edit = (item, copy = false) =>
    openForm({
      title: item && !copy ? "Modifier la newsletter" : "Nouvelle newsletter",
      fields: [
        {
          name: "subject",
          label: "Objet de l'e-mail",
          required: true,
          maxlength: 150,
          hint: "Il s'affiche sur l'écran du téléphone : restez neutre, sans sujet de santé intime.",
        },
        {
          name: "body",
          label: "Texte",
          type: "textarea",
          rows: 14,
          required: true,
          maxlength: 20000,
          hint: "Ligne vide : nouveau paragraphe. « ## Titre » : intertitre. « - » en début de ligne : liste. Les liens https:// deviennent cliquables. Les premières lignes s'affichent aussi sur l'écran verrouillé.",
        },
        {
          name: "translations",
          label: "Autres langues",
          type: "repeat",
          itemLabel: "une langue",
          hint: "Chaque abonnée reçoit la langue de son application. Sans traduction, elle reçoit le texte français.",
          fields: [
            {
              name: "language",
              label: "Langue",
              type: "select",
              required: true,
              options: ["aeb", "ar", "en"].map((l) => [l, LABELS.language[l]]),
            },
            { name: "subject", label: "Objet de l'e-mail", required: true, maxlength: 150 },
            { name: "body", label: "Texte", type: "textarea", rows: 14, required: true, maxlength: 20000 },
          ],
        },
      ],
      values: item && {
        subject: item.subject,
        body: item.body,
        translations: Object.entries(item.translations ?? {}).map(([language, text]) => ({ language, ...text })),
      },
      submit: async ({ subject, body, translations }) => {
        const languages = translations.map((translation) => translation.language);
        if (new Set(languages).size !== languages.length) throw new Error("Une langue est présente deux fois.");
        const id = item && !copy ? `/${item.id}` : "";
        await api(`/v1/admin/newsletters${id}`, {
          method: id ? "PUT" : "POST",
          body: {
            subject,
            body,
            translations: Object.fromEntries(
              translations.map(({ language, subject, body }) => [language, { subject, body }]),
            ),
          },
        });
        await reload("Brouillon enregistré.");
      },
    });
  const preview = async (item) => {
    const { blocks, translations } = await api("/v1/admin/newsletters/preview", {
      method: "POST",
      body: { subject: item.subject, body: item.body, translations: item.translations ?? {} },
    });
    const show = (parts) =>
      parts.map((block) =>
        block.type === "list"
          ? el(
              "ul",
              {},
              block.items.map((text) => el("li", {}, text)),
            )
          : el(block.type === "heading" ? "h3" : "p", { class: "pre" }, block.text),
      );
    openView(
      item.subject,
      show(blocks),
      Object.entries(translations).map(([language, text]) =>
        el(
          "section",
          { lang: language, dir: language === "en" ? "ltr" : "rtl", class: "translation" },
          el("p", { class: "muted", dir: "ltr" }, LABELS.language[language]),
          el("h2", {}, text.subject),
          show(text.blocks),
        ),
      ),
      el("p", { class: "muted" }, "Un lien de désinscription est ajouté automatiquement en bas de chaque e-mail."),
    );
  };
  const chooseTemplate = () =>
    openForm({
      title: "Partir d'un modèle",
      intro: "Le modèle s'ouvre en français et en tunisien. Relisez-le et adaptez-le : rien n'est envoyé.",
      submitLabel: "Ouvrir le modèle",
      fields: [
        {
          name: "id",
          label: "Modèle",
          type: "select",
          required: true,
          options: data.templates.map((template) => [template.id, `${template.subject} (${template.when})`]),
        },
      ],
      submit: async ({ id }) => {
        const template = data.templates.find((item) => item.id === id);
        // Once this form has closed.
        setTimeout(() => edit(template, true), 0);
      },
    });
  const send = (item) =>
    openForm({
      title: `Envoyer « ${item.subject} »`,
      intro: `L'e-mail partira à ${plural(data.subscribers, "abonnée")}. Un envoi ne peut pas être annulé.`,
      submitLabel: "Envoyer maintenant",
      fields: [
        {
          name: "count",
          label: `Pour confirmer, écrivez le nombre d'abonnées (${data.subscribers})`,
          type: "number",
          required: true,
          min: 1,
        },
      ],
      submit: async ({ count }) => {
        if (count !== data.subscribers) throw new Error(`Écrivez ${data.subscribers} pour confirmer.`);
        await api(`/v1/admin/newsletters/${item.id}/send`, { method: "POST", body: { recipients: count } });
        await reload("Envoi commencé.");
      },
    });
  const test = (item) =>
    act(
      () => api(`/v1/admin/newsletters/${item.id}/test`, { method: "POST" }),
      "Test envoyé à l'adresse de votre compte, un e-mail par langue.",
    );

  root.append(
    el(
      "p",
      { class: "lead" },
      `${plural(data.subscribers, "abonnée")}. Seules les patientes qui l'ont activée dans les réglages de l'app reçoivent la newsletter, et chacune peut se désinscrire en un clic. Les mineures déclarées en sont exclues.`,
    ),
    data.mailConfigured
      ? ""
      : el(
          "div",
          { class: "notice" },
          el("strong", {}, "L'envoi n'est pas encore branché."),
          el(
            "p",
            {},
            "Vous pouvez déjà écrire et relire vos newsletters. Pour les envoyer, il faut un service d'e-mails (Brevo, Mailjet, votre hébergeur…) et ses réglages SMTP_URL, MAIL_FROM et PUBLIC_URL sur le serveur.",
          ),
        ),
    el(
      "p",
      { class: "muted" },
      Object.entries(data.languages)
        .map(([language, count]) => `${LABELS.language[language]} : ${count}`)
        .join(" · "),
    ),
    el(
      "div",
      { class: "toolbar" },
      el("button", { type: "button", onclick: () => edit() }, "Écrire une newsletter"),
      button("Partir d'un modèle", () => chooseTemplate(), "ghost"),
      data.newsletters.some((item) => item.status === "sending")
        ? button("Actualiser l'envoi", () => reload(), "ghost")
        : null,
    ),
    table(
      ["Newsletter", "État", "Envoi", "Actions"],
      data.newsletters.map((item) => [
        [
          el("strong", {}, item.subject),
          el(
            "div",
            { class: "muted" },
            ["fr", ...Object.keys(item.translations ?? {})].map((l) => LABELS.language[l]).join(", "),
          ),
          el(
            "div",
            { class: "muted" },
            item.sentAt ? `Envoyée le ${date(item.sentAt, true)}` : `Modifiée le ${date(item.updatedAt, true)}`,
          ),
        ],
        badge(NEWSLETTER_BADGE[item.status], NEWSLETTER[item.status]),
        item.total
          ? [
              `${item.sent} sur ${item.total}`,
              item.failed ? el("div", { class: "error" }, `${item.failed} non remis`) : null,
            ]
          : "—",
        [
          button("Aperçu", () => act(() => preview(item), ""), "ghost"),
          item.status === "draft"
            ? [
                button("Modifier", () => edit(item), "ghost"),
                data.mailConfigured ? button("M'envoyer un test", () => test(item), "ghost") : null,
                data.mailConfigured && data.subscribers ? button("Envoyer", () => send(item)) : null,
                button(
                  "Supprimer",
                  () =>
                    confirm("Supprimer ce brouillon ?") &&
                    act(
                      () => api(`/v1/admin/newsletters/${item.id}`, { method: "DELETE" }),
                      "Brouillon supprimé.",
                      reload,
                    ),
                  "danger",
                ),
              ]
            : button("Réutiliser", () => edit(item, true), "ghost"),
          item.status === "paused" && data.mailConfigured
            ? button("Reprendre l'envoi", () =>
                act(() => api(`/v1/admin/newsletters/${item.id}/resume`, { method: "POST" }), "Envoi repris.", reload),
              )
            : null,
        ],
      ]),
      "Aucune newsletter pour l'instant.",
    ),
  );
}
