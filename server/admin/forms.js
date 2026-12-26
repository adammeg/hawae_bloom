import { $, el } from "./core.js";

/**
 * One form dialog for the whole dashboard. A field is
 * { name, label, type, value, hint, required, options, showIf, ... };
 * types: text (default), email, password, number, date, textarea, select,
 * checkbox, checks (several choices), lines (one entry per line), repeat (sub-fields).
 */
function makeField(field, value, onChange) {
  const { type = "text", name, required = false, hint } = field;
  const id = `f-${name}-${Math.random().toString(36).slice(2, 8)}`;
  const describedBy = hint ? `${id}-hint` : undefined;
  const common = { id, required, "aria-describedby": describedBy, oninput: onChange };
  const wrap = (control) =>
    el(
      "div",
      { class: "field" },
      el("label", { for: id }, field.label, required ? "" : el("span", { class: "optional" }, " (facultatif)")),
      control,
      hint ? el("p", { id: describedBy, class: "hint" }, hint) : null,
    );

  if (type === "repeat") {
    const list = el("div", { class: "repeat" });
    const items = [];
    const add = (initial = {}) => {
      const fields = field.fields.map((sub) => makeField(sub, initial[sub.name], onChange));
      const node = el(
        "fieldset",
        {},
        fields.map((sub) => sub.node),
        el(
          "button",
          {
            type: "button",
            class: "small ghost",
            onclick: () => {
              items.splice(items.indexOf(item), 1);
              node.remove();
              onChange();
            },
          },
          `Retirer ${field.itemLabel}`,
        ),
      );
      const item = { read: () => ({ ...(initial.id ? { id: initial.id } : {}), ...readAll(fields) }) };
      items.push(item);
      list.append(node);
    };
    (value ?? []).forEach(add);
    return {
      name,
      node: el(
        "div",
        { class: "field", role: "group", "aria-label": field.label },
        el("span", { class: "group-label" }, field.label),
        hint ? el("p", { class: "hint" }, hint) : null,
        list,
        el(
          "button",
          {
            type: "button",
            class: "small ghost",
            onclick: () => {
              add();
              list.lastElementChild.querySelector("input, textarea, select")?.focus();
              onChange();
            },
          },
          `Ajouter ${field.itemLabel}`,
        ),
      ),
      read: () => items.map((item) => item.read()),
    };
  }

  if (type === "checks") {
    const chosen = new Set(value ?? []);
    return {
      name,
      node: el(
        "div",
        { class: "field", role: "group", "aria-label": field.label },
        el("span", { class: "group-label" }, field.label),
        el(
          "div",
          { class: "checks" },
          field.options.map(([option, text]) =>
            el(
              "label",
              { class: "check" },
              el("input", {
                type: "checkbox",
                checked: chosen.has(option),
                onchange: (event) => {
                  if (event.target.checked) chosen.add(option);
                  else chosen.delete(option);
                  onChange();
                },
              }),
              text,
            ),
          ),
        ),
        hint ? el("p", { class: "hint" }, hint) : null,
      ),
      read: () => field.options.map(([option]) => option).filter((option) => chosen.has(option)),
    };
  }

  if (type === "checkbox") {
    const input = el("input", { ...common, type, checked: Boolean(value) });
    return { name, node: el("label", { class: "check field" }, input, field.label), read: () => input.checked };
  }

  let input;
  if (type === "select") {
    input = el(
      "select",
      common,
      field.options.map(([option, text]) => el("option", { value: option, selected: option === (value ?? "") }, text)),
    );
  } else if (type === "textarea" || type === "lines") {
    input = el("textarea", { ...common, rows: field.rows ?? 4, maxlength: field.maxlength, dir: "auto" });
    input.value = type === "lines" ? (value ?? []).join("\n") : (value ?? "");
  } else {
    input = el("input", {
      ...common,
      type,
      min: field.min,
      max: field.max,
      minlength: field.minlength,
      maxlength: field.maxlength,
      autocomplete: type === "password" ? "new-password" : "off",
      dir: type === "text" ? "auto" : undefined,
    });
    input.value = value ?? "";
  }
  const read = () => {
    if (type === "lines")
      return input.value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    if (type === "number") return input.value === "" ? undefined : Number(input.value);
    return type === "password" ? input.value : input.value.trim();
  };
  return { name, node: wrap(input), read };
}

const readAll = (fields) => Object.fromEntries(fields.map((field) => [field.name, field.read()]));

const plain = (message) => {
  const length = /([<>])=\s?(\d+) caract/.exec(message);
  return length ? `${length[2]} caractères ${length[1] === ">" ? "minimum" : "maximum"}` : message.replace(/\.$/, "");
};

/** Opens a form; `submit(values)` may throw: its message is shown and nothing typed is lost. */
export function openForm({ title, intro, fields, values = {}, submitLabel = "Enregistrer", danger = false, submit }) {
  const dialog = $("#dialog");
  let dirty = false;
  const built = [];
  const refresh = () => {
    const current = readAll(built);
    fields.forEach((field, index) => {
      if (!field.showIf) return;
      const shown = field.showIf(current);
      built[index].node.hidden = !shown;
      // A hidden field must not block the form.
      for (const input of built[index].node.querySelectorAll("input, textarea, select")) input.disabled = !shown;
    });
  };
  const onChange = () => {
    dirty = true;
    refresh();
  };
  built.push(...fields.map((field) => makeField(field, values[field.name] ?? field.value, onChange)));
  refresh();

  // "sections.0.heading" -> "Parties 1, Titre de la partie"
  const labelOf = (path) => {
    const parts = String(path).split(".");
    const name = parts.findLast((part) => fields.some((field) => field.name === part));
    const field = fields.find((item) => item.name === name);
    if (!field) return path || "Formulaire";
    const child = field.fields?.find((item) => item.name === parts.at(-1));
    const position = parts.find((part) => /^\d+$/.test(part));
    return `${field.label}${position ? ` ${Number(position) + 1}` : ""}${child ? `, ${child.label}` : ""}`;
  };
  const error = el("p", { class: "error", role: "alert" });
  const send = el("button", { type: "submit", class: danger ? "danger" : "" }, submitLabel);
  const leave = () => {
    if (!dirty || confirm("Fermer sans enregistrer ce que vous avez écrit ?")) dialog.close();
  };
  dialog.oncancel = (event) => {
    event.preventDefault();
    leave();
  };
  dialog.replaceChildren(
    el(
      "form",
      {
        onsubmit: async (event) => {
          event.preventDefault();
          error.textContent = "";
          send.disabled = true;
          try {
            await submit(readAll(built));
            dialog.close();
          } catch (reason) {
            error.textContent = reason.details?.length
              ? reason.details.map(({ path, message }) => `${labelOf(path)} : ${plain(message)}.`).join(" ")
              : reason.message;
          } finally {
            send.disabled = false;
          }
        },
      },
      el("h2", { id: "dialog-title" }, title),
      intro ? el("p", { class: "muted" }, intro) : null,
      built.map((field) => field.node),
      error,
      el(
        "div",
        { class: "actions" },
        send,
        el("button", { type: "button", class: "ghost", onclick: leave }, "Annuler"),
      ),
    ),
  );
  dialog.showModal();
}

export function openView(title, ...children) {
  const dialog = $("#dialog");
  dialog.oncancel = null;
  dialog.replaceChildren(
    el(
      "article",
      {},
      el("h2", { id: "dialog-title" }, title),
      children,
      el("div", { class: "actions" }, el("button", { type: "button", onclick: () => dialog.close() }, "Fermer")),
    ),
  );
  dialog.showModal();
}
