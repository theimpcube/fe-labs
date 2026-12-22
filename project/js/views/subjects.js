import * as store from "../store.js";
import { subjectForm } from "../forms.js";
import { emptyState } from "./common.js";
import { escapeHtml, todayISO, formatDate, pluralUk } from "../utils.js";

export const title = "Предмети";

export function render(root) {
  const { subjects, tasks, classes } = store.getState();
  const today = todayISO();

  root.innerHTML = `
    <section class="page-head">
      <h1>Предмети</h1>
      <button class="btn btn-primary" data-new-subject>+ Предмет</button>
    </section>
    ${subjects.length ? `<section class="subject-grid">${subjects.map((s) => {
      const list = tasks.filter((t) => t.subjectId === s.id);
      const active = list.filter((t) => !t.done);
      const done = list.length - active.length;
      const pct = list.length ? Math.round((done / list.length) * 100) : 0;
      const pairs = classes.filter((c) => c.subjectId === s.id).length;
      const next = active.filter((t) => t.due >= today).sort((a, b) => a.due.localeCompare(b.due))[0];
      return `
        <article class="card subject-card" style="--c:${s.color}">
          <header>
            <h2>${escapeHtml(s.name)}</h2>
            <button class="icon-btn" data-edit-subject="${s.id}" aria-label="Редагувати: ${escapeHtml(s.name)}">✎</button>
          </header>
          ${s.teacher ? `<p class="muted">${escapeHtml(s.teacher)}</p>` : ""}
          ${s.note ? `<p class="subject-note">${escapeHtml(s.note)}</p>` : ""}
          <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Прогрес: ${escapeHtml(s.name)}">
            <span style="width:${pct}%"></span>
          </div>
          <p class="subject-facts">
            Виконано ${done} з ${list.length} · ${pairs} ${pluralUk(pairs, "пара", "пари", "пар")} у розкладі
          </p>
          <p class="subject-next">${next ? `Наступний дедлайн: <strong>${escapeHtml(next.title)}</strong>, ${formatDate(next.due)}` : "Найближчих дедлайнів немає"}</p>
          <a class="subject-link" href="#/tasks?status=all&subject=${encodeURIComponent(s.id)}">Завдання предмета →</a>
        </article>`;
    }).join("")}</section>`
    : `<section class="card">${emptyState("Предметів ще немає. Додайте перший — і до нього можна буде прив'язати пари й завдання.")}</section>`}`;

  root.querySelector("[data-new-subject]").addEventListener("click", () => subjectForm());
  root.querySelectorAll("[data-edit-subject]").forEach((b) =>
    b.addEventListener("click", () => subjectForm(store.subjectById(b.dataset.editSubject))));
}
