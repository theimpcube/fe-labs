import * as store from "../store.js";
import { taskForm } from "../forms.js";
import { taskItem, bindTaskEvents, emptyState } from "./common.js";
import { todayISO, escapeHtml, PRIORITY_ORDER } from "../utils.js";

export const title = "Завдання";

// Фільтри зберігаються між перемальовуваннями екрана
const filters = { q: "", subject: "all", status: "active", sort: "due" };

const STATUS = { all: "Усі", active: "Активні", overdue: "Прострочені", done: "Виконані" };
const SORT = { due: "За дедлайном", priority: "За пріоритетом", created: "Нові спочатку" };

export function render(root, params) {
  if (params.get("status") in STATUS) filters.status = params.get("status");
  if (params.get("subject")) filters.subject = params.get("subject");
  const { subjects } = store.getState();
  if (filters.subject !== "all" && !store.subjectById(filters.subject)) filters.subject = "all";

  root.innerHTML = `
    <section class="page-head">
      <h1>Завдання</h1>
      <button class="btn btn-primary" data-new-task>+ Завдання</button>
    </section>
    <section class="toolbar card">
      <input type="search" class="search" placeholder="Пошук за назвою або нотатками…" value="${escapeHtml(filters.q)}" aria-label="Пошук">
      <select data-filter="subject" aria-label="Предмет">
        <option value="all">Усі предмети</option>
        ${subjects.map((s) => `<option value="${s.id}" ${filters.subject === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}
      </select>
      <div class="segmented" role="tablist" aria-label="Статус">
        ${Object.entries(STATUS).map(([k, v]) =>
          `<button role="tab" data-status="${k}" aria-selected="${filters.status === k}" class="${filters.status === k ? "active" : ""}">${v} <span class="count" data-count="${k}"></span></button>`).join("")}
      </div>
      <select data-filter="sort" aria-label="Сортування">
        ${Object.entries(SORT).map(([k, v]) => `<option value="${k}" ${filters.sort === k ? "selected" : ""}>${v}</option>`).join("")}
      </select>
    </section>
    <section class="card"><ul class="task-list" data-list></ul></section>`;

  const listEl = root.querySelector("[data-list]");

  function renderList() {
    const today = todayISO();
    const q = filters.q.toLowerCase();
    let list = store.getState().tasks.filter((t) =>
      (filters.subject === "all" || t.subjectId === filters.subject) &&
      (!q || t.title.toLowerCase().includes(q) || (t.notes || "").toLowerCase().includes(q)));

    // лічильники на кнопках статусу
    const counts = {
      all: list.length,
      active: list.filter((t) => !t.done).length,
      overdue: list.filter((t) => !t.done && t.due < today).length,
      done: list.filter((t) => t.done).length,
    };
    root.querySelectorAll("[data-count]").forEach((el) => { el.textContent = counts[el.dataset.count]; });

    if (filters.status === "active") list = list.filter((t) => !t.done);
    if (filters.status === "overdue") list = list.filter((t) => !t.done && t.due < today);
    if (filters.status === "done") list = list.filter((t) => t.done);

    const sorters = {
      due: (a, b) => a.due.localeCompare(b.due),
      priority: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.due.localeCompare(b.due),
      created: (a, b) => (b.createdAt || 0) - (a.createdAt || 0),
    };
    list.sort(sorters[filters.sort]);

    listEl.innerHTML = list.length ? list.map(taskItem).join("")
      : `<li>${emptyState(q ? "Нічого не знайдено" : "Тут поки порожньо")}</li>`;
  }

  root.querySelector(".search").addEventListener("input", (e) => { filters.q = e.target.value; renderList(); });
  root.querySelectorAll("[data-filter]").forEach((sel) =>
    sel.addEventListener("change", (e) => { filters[sel.dataset.filter] = e.target.value; renderList(); }));
  root.querySelectorAll("[data-status]").forEach((btn) =>
    btn.addEventListener("click", () => {
      filters.status = btn.dataset.status;
      root.querySelectorAll("[data-status]").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn);
      });
      renderList();
    }));
  root.querySelector("[data-new-task]").addEventListener("click", () =>
    taskForm(null, { subjectId: filters.subject !== "all" ? filters.subject : undefined }));
  bindTaskEvents(root);
  renderList();
}
