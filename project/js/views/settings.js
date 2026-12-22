import * as store from "../store.js";
import { confirmDialog, toast } from "../ui.js";
import { escapeHtml, todayISO, weekParity } from "../utils.js";

export const title = "Налаштування";

const THEMES = { system: "Як у системі", light: "Світла", dark: "Темна" };

export function render(root) {
  const { settings } = store.getState();

  root.innerHTML = `
    <section class="page-head"><h1>Налаштування</h1></section>
    <div class="grid-2">
      <section class="card settings">
        <h2>Загальні</h2>
        <label class="field" for="set-name"><span>Ім'я для привітання</span>
          <input id="set-name" type="text" maxlength="40" value="${escapeHtml(settings.name)}"></label>
        <label class="field" for="set-start"><span>Початок семестру</span>
          <input id="set-start" type="date" value="${escapeHtml(settings.semesterStart)}"></label>
        <p class="muted">Тиждень із цією датою вважається 1-м. Зараз іде ${weekParity(todayISO(), settings.semesterStart)}-й тиждень.</p>
        <fieldset class="field"><legend>Тема</legend>
          <div class="segmented">
            ${Object.entries(THEMES).map(([k, v]) =>
              `<button type="button" data-theme-set="${k}" aria-pressed="${settings.theme === k}" class="${settings.theme === k ? "active" : ""}">${v}</button>`).join("")}
          </div>
        </fieldset>
      </section>
      <section class="card settings">
        <h2>Дані</h2>
        <p class="muted">Усе зберігається лише в цьому браузері. Щоб перенести дані на інший пристрій, завантажте копію і відкрийте її там.</p>
        <div class="btn-col">
          <button class="btn btn-primary" data-export>Завантажити копію (JSON)</button>
          <button class="btn btn-ghost" data-import>Відновити з копії</button>
          <input type="file" accept="application/json,.json" hidden data-file>
          <button class="btn btn-ghost" data-demo>Заповнити прикладом</button>
          <button class="btn btn-danger-ghost" data-clear>Видалити всі дані</button>
        </div>
      </section>
    </div>`;

  root.querySelector("#set-name").addEventListener("change", (e) => {
    store.updateSettings({ name: e.target.value.trim() });
    toast("Ім'я збережено");
  });
  root.querySelector("#set-start").addEventListener("change", (e) => {
    if (!e.target.value) return;
    store.updateSettings({ semesterStart: e.target.value });
    toast("Початок семестру збережено");
  });
  root.querySelectorAll("[data-theme-set]").forEach((b) =>
    b.addEventListener("click", () => store.updateSettings({ theme: b.dataset.themeSet })));

  // Експорт: Blob → тимчасове посилання → клік
  root.querySelector("[data-export]").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([store.exportJSON()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `studyplan-${todayISO()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const file = root.querySelector("[data-file]");
  root.querySelector("[data-import]").addEventListener("click", () => file.click());
  file.addEventListener("change", async () => {
    if (!file.files[0]) return;
    try {
      const text = await file.files[0].text();
      if (!(await confirmDialog("Поточні дані буде замінено даними з файлу. Продовжити?", "Замінити"))) return;
      store.importJSON(text);
      toast("Дані відновлено");
    } catch (e) {
      toast(e instanceof SyntaxError ? "Файл пошкоджено: це не JSON" : e.message);
    } finally {
      file.value = "";
    }
  });

  root.querySelector("[data-demo]").addEventListener("click", async () => {
    if (await confirmDialog("Поточні дані буде замінено прикладом. Продовжити?", "Замінити")) { store.resetDemo(); toast("Приклад завантажено"); }
  });
  root.querySelector("[data-clear]").addEventListener("click", async () => {
    if (await confirmDialog("Видалити всі предмети, пари й завдання? Скасувати це не можна.")) { store.clearAll(); toast("Дані видалено"); }
  });
}
