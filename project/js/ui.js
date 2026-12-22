// Спільні елементи інтерфейсу: модальні вікна на <dialog>, підтвердження, сповіщення
import { escapeHtml } from "./utils.js";

/**
 * Відкриває форму в модальному вікні.
 * fields: [{ name, label, type: text|date|select|color|textarea|checkbox, value, options: [[value,label]], required }]
 * onSubmit(values) — викликається з об'єктом значень; якщо повертає рядок — це текст помилки.
 */
export function openForm({ title, fields, submitText = "Зберегти", onSubmit, extraButton }) {
  const dialog = document.createElement("dialog");
  dialog.className = "modal";
  dialog.innerHTML = `
    <form method="dialog" novalidate>
      <header class="modal-head">
        <h2>${escapeHtml(title)}</h2>
        <button type="button" class="icon-btn" data-close aria-label="Закрити">✕</button>
      </header>
      <div class="modal-body">
        ${fields.map(fieldHtml).join("")}
        <p class="form-error" role="alert"></p>
      </div>
      <footer class="modal-foot">
        ${extraButton ? `<button type="button" class="btn btn-danger-ghost" data-extra>${escapeHtml(extraButton.text)}</button>` : ""}
        <span class="spacer"></span>
        <button type="button" class="btn btn-ghost" data-close>Скасувати</button>
        <button type="submit" class="btn btn-primary">${escapeHtml(submitText)}</button>
      </footer>
    </form>`;
  document.body.appendChild(dialog);

  const form = dialog.querySelector("form");
  const errorBox = dialog.querySelector(".form-error");
  const close = () => { dialog.close(); dialog.remove(); };

  dialog.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); }); // клік по фону

  if (extraButton) {
    dialog.querySelector("[data-extra]").addEventListener("click", async () => {
      const ok = await extraButton.onClick();
      if (ok !== false) close();
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const values = {};
    for (const f of fields) {
      const el = form.elements[f.name];
      values[f.name] = f.type === "checkbox" ? el.checked : el.value.trim();
      if (f.required && !values[f.name]) {
        errorBox.textContent = `Заповніть поле «${f.label}»`;
        el.focus();
        return;
      }
    }
    const error = onSubmit(values);
    if (typeof error === "string") { errorBox.textContent = error; return; }
    close();
  });

  dialog.showModal();
  form.querySelector("input:not([type=color]):not([type=checkbox]), textarea, select")?.focus();
  return dialog;
}

function fieldHtml(f) {
  const id = `f-${f.name}`;
  const req = f.required ? " required" : "";
  const value = escapeHtml(f.value ?? "");
  let control;
  switch (f.type) {
    case "select":
      control = `<select id="${id}" name="${f.name}"${req}>${f.options
        .map(([v, l]) => `<option value="${escapeHtml(v)}"${String(v) === String(f.value) ? " selected" : ""}>${escapeHtml(l)}</option>`)
        .join("")}</select>`;
      break;
    case "textarea":
      control = `<textarea id="${id}" name="${f.name}" rows="3">${value}</textarea>`;
      break;
    case "checkbox":
      return `<label class="check"><input type="checkbox" id="${id}" name="${f.name}"${f.value ? " checked" : ""}> ${escapeHtml(f.label)}</label>`;
    case "color":
      control = `<input type="color" id="${id}" name="${f.name}" value="${value || "#218f8f"}">`;
      break;
    default:
      control = `<input type="${f.type || "text"}" id="${id}" name="${f.name}" value="${value}"${req}${f.placeholder ? ` placeholder="${escapeHtml(f.placeholder)}"` : ""}>`;
  }
  return `<label class="field" for="${id}"><span>${escapeHtml(f.label)}${f.required ? " *" : ""}</span>${control}</label>`;
}

/** Підтвердження дії; повертає Promise<boolean> */
export function confirmDialog(message, confirmText = "Видалити") {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "modal modal-small";
    dialog.innerHTML = `
      <div class="modal-body"><p>${escapeHtml(message)}</p></div>
      <footer class="modal-foot">
        <span class="spacer"></span>
        <button type="button" class="btn btn-ghost" data-no>Скасувати</button>
        <button type="button" class="btn btn-danger" data-yes>${escapeHtml(confirmText)}</button>
      </footer>`;
    document.body.appendChild(dialog);
    const done = (v) => { dialog.close(); dialog.remove(); resolve(v); };
    dialog.querySelector("[data-yes]").addEventListener("click", () => done(true));
    dialog.querySelector("[data-no]").addEventListener("click", () => done(false));
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); done(false); });
    dialog.showModal();
    dialog.querySelector("[data-no]").focus();
  });
}

/** Коротке сповіщення внизу екрана */
export function toast(message) {
  let box = document.getElementById("toasts");
  if (!box) {
    box = document.createElement("div");
    box.id = "toasts";
    box.setAttribute("aria-live", "polite");
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  box.replaceChildren(el); // показуємо лише останнє сповіщення
  setTimeout(() => el.classList.add("hide"), 2600);
  setTimeout(() => el.remove(), 3000);
}
