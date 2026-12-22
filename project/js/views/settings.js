import * as store from "../store.js";
import { confirmDialog, toast } from "../ui.js";
import { escapeHtml, todayISO, pairsError, MAX_PAIRS } from "../utils.js";

export const title = "Налаштування";

const THEMES = { system: "Як у системі", light: "Світла", dark: "Темна" };
const WEEKS = { 1: "Однаковий щотижня", 2: "Два тижні чергуються" };

const pairRow = ({ start, end }, i) => `
  <li><b>${i + 1}</b>
    <input type="time" data-start value="${start}" aria-label="Початок ${i + 1}-ї пари"> –
    <input type="time" data-end value="${end}" aria-label="Кінець ${i + 1}-ї пари"></li>`;

export function render(root) {
  const { settings } = store.getState();

  root.innerHTML = `
    <section class="page-head"><h1>Налаштування</h1></section>

    <section class="card">
      <form class="study-form" novalidate>
        <div>
          <h2>Розклад мого університету</h2>
          <p class="muted">Вкажіть, як організоване навчання у вас: від цього залежать сітка розкладу й номер тижня.</p>
        </div>
        <div class="study-row">
          <label class="field" for="set-weeks"><span>Розклад</span>
            <select id="set-weeks">${Object.entries(WEEKS).map(([k, v]) =>
              `<option value="${k}" ${Number(k) === settings.weeks ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          <label class="field" for="set-start" data-two-weeks><span>Початок семестру (1-й тиждень)</span>
            <input id="set-start" type="date" value="${escapeHtml(settings.semesterStart)}"></label>
        </div>
        <fieldset class="field"><legend>Час пар</legend>
          <ol class="pair-list">${settings.pairs.map(pairRow).join("")}</ol>
        </fieldset>
        <p class="form-error" role="alert"></p>
        <div class="study-actions">
          <button type="button" class="btn btn-ghost" data-pair-add>+ Пара</button>
          <button type="button" class="btn btn-ghost" data-pair-remove>Прибрати останню</button>
          <span class="spacer"></span>
          <button type="submit" class="btn btn-primary">Зберегти розклад</button>
        </div>
      </form>
    </section>

    <div class="grid-2">
      <section class="card settings">
        <h2>Загальні</h2>
        <label class="field" for="set-name"><span>Ім'я для привітання</span>
          <input id="set-name" type="text" maxlength="40" value="${escapeHtml(settings.name)}"></label>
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

  bindStudyForm(root);

  // Ці зміни не перемальовують екран, щоб не втратити незбережений час пар
  root.querySelector("#set-name").addEventListener("change", (e) => {
    store.updateSettings({ name: e.target.value.trim() }, { redraw: false });
    toast("Ім'я збережено");
  });
  const themeButtons = root.querySelectorAll("[data-theme-set]");
  themeButtons.forEach((b) => b.addEventListener("click", () => {
    store.updateSettings({ theme: b.dataset.themeSet }, { redraw: false });
    themeButtons.forEach((x) => {
      x.classList.toggle("active", x === b);
      x.setAttribute("aria-pressed", x === b);
    });
  }));

  bindData(root);
}

// Форма «Розклад мого університету»: зміни діють лише після «Зберегти розклад»
function bindStudyForm(root) {
  const form = root.querySelector(".study-form");
  const list = form.querySelector(".pair-list");
  const weeks = form.querySelector("#set-weeks");
  const start = form.querySelector("#set-start");
  const errorBox = form.querySelector(".form-error");
  const addBtn = form.querySelector("[data-pair-add]");
  const removeBtn = form.querySelector("[data-pair-remove]");

  const readPairs = () => [...list.children].map((li) => ({
    start: li.querySelector("[data-start]").value,
    end: li.querySelector("[data-end]").value,
  }));
  const refresh = () => {
    addBtn.disabled = list.children.length >= MAX_PAIRS;
    removeBtn.disabled = list.children.length <= 1;
    form.querySelector("[data-two-weeks]").hidden = weeks.value === "1";
  };
  refresh();
  weeks.addEventListener("change", refresh);

  addBtn.addEventListener("click", () => {
    list.insertAdjacentHTML("beforeend", pairRow({ start: "", end: "" }, list.children.length));
    list.lastElementChild.querySelector("input").focus();
    refresh();
  });
  removeBtn.addEventListener("click", () => { list.lastElementChild.remove(); refresh(); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const pairs = readPairs();
    const { classes } = store.getState();
    const lost = classes.filter((c) => c.pair > pairs.length).length;
    errorBox.textContent = pairsError(pairs)
      ?? (weeks.value === "2" && !start.value ? "Вкажіть початок семестру" : null)
      ?? (lost ? `У розкладі є заняття на прибраних парах (${lost}). Спочатку перенесіть або видаліть їх.` : "");
    if (errorBox.textContent) return;

    const hidden = weeks.value === "1" ? classes.filter((c) => c.week === "2").length : 0;
    store.updateSettings({
      weeks: Number(weeks.value),
      semesterStart: start.value || store.getState().settings.semesterStart,
      pairs,
    });
    toast(hidden ? `Збережено. Заняття лише 2-го тижня приховано: ${hidden}` : "Розклад університету збережено");
  });
}

function bindData(root) {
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
