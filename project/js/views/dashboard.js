import * as store from "../store.js";
import { taskForm } from "../forms.js";
import { taskItem, classItem, bindTaskEvents, emptyState } from "./common.js";
import { todayISO, weekday, formatDate, currentPair, escapeHtml, pluralUk, DAYS } from "../utils.js";

export const title = "Огляд";

export function render(root) {
  const { tasks, classes, subjects, settings } = store.getState();
  const today = todayISO();
  const day = weekday(today);
  const parity = store.weekOf(today);
  const nowPair = currentPair(store.getPairs());

  const todayClasses = day <= 6
    ? classes.filter((c) => c.day === day && (c.week === "both" || Number(c.week) === parity)).sort((a, b) => a.pair - b.pair)
    : [];
  const active = tasks.filter((t) => !t.done);
  const overdue = active.filter((t) => t.due < today);
  const upcoming = active.filter((t) => t.due >= today).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
  const doneCount = tasks.length - active.length;

  const hour = new Date().getHours();
  const greeting = hour < 5 ? "Доброї ночі" : hour < 12 ? "Доброго ранку" : hour < 18 ? "Доброго дня" : "Доброго вечора";

  root.innerHTML = `
    <section class="hero">
      <div>
        <h1>${greeting}, ${escapeHtml(settings.name || "студенте")}!</h1>
        <p>${formatDate(today, { weekday: "long", day: "numeric", month: "long" })}${settings.weeks === 2 ? ` · <strong>${parity}-й тиждень</strong>` : ""}</p>
      </div>
      <button class="btn btn-primary" data-new-task>+ Завдання</button>
    </section>

    <section class="stats">
      <div class="stat"><span class="stat-num">${todayClasses.length}</span><span>${pluralUk(todayClasses.length, "пара", "пари", "пар")} сьогодні</span></div>
      <div class="stat"><span class="stat-num">${active.length}</span><span>${pluralUk(active.length, "активне завдання", "активні завдання", "активних завдань")}</span></div>
      <div class="stat ${overdue.length ? "stat-danger" : ""}"><span class="stat-num">${overdue.length}</span><span>прострочено</span></div>
      <div class="stat stat-ok"><span class="stat-num">${tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0}%</span><span>виконано</span></div>
    </section>

    <div class="grid-2">
      <div class="stack">
      <section class="card">
        <header class="card-head"><h2>Сьогодні</h2><a href="#/schedule">Розклад →</a></header>
        ${day > 6 ? emptyState("Неділя — пар немає. Час відпочити 🙂")
          : todayClasses.length ? `<div class="class-list">${todayClasses.map((c) =>
              classItem(c).replace("class-card", `class-card${c.pair === nowPair ? " is-now" : ""}`)).join("")}</div>`
          : emptyState(`Сьогодні (${DAYS[day - 1].toLowerCase()}) пар немає`)}
      </section>

    <section class="card">
      <header class="card-head"><h2>Прогрес за предметами</h2><a href="#/subjects">Предмети →</a></header>
      ${subjects.length ? `<div class="progress-list">${subjects.map((s) => {
        const list = tasks.filter((t) => t.subjectId === s.id);
        const done = list.filter((t) => t.done).length;
        const pct = list.length ? Math.round((done / list.length) * 100) : 0;
        return `
          <div class="progress-row">
            <span class="dot" style="--c:${s.color}"></span>
            <span class="progress-name">${escapeHtml(s.name)}</span>
            <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(s.name)}">
              <span style="width:${pct}%; --c:${s.color}"></span>
            </div>
            <span class="progress-num">${done}/${list.length}</span>
          </div>`;
      }).join("")}</div>` : emptyState("Предметів ще немає", `<a class="btn btn-primary" href="#/subjects">Додати предмет</a>`)}
    </section>
      </div>

      <section class="card">
        <header class="card-head"><h2>Найближчі дедлайни</h2><a href="#/tasks">Усі завдання →</a></header>
        ${overdue.length ? `<p class="alert">⚠ Прострочено: ${overdue.length}. <a href="#/tasks?status=overdue">Переглянути</a></p>` : ""}
        ${upcoming.length ? `<ul class="task-list">${upcoming.map(taskItem).join("")}</ul>` : emptyState("Активних завдань немає 🎉")}
      </section>
    </div>`;

  root.querySelector("[data-new-task]").addEventListener("click", () => taskForm());
  bindTaskEvents(root);
}
