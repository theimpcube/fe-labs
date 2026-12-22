import * as store from "../store.js";
import { taskForm } from "../forms.js";
import { taskItem, bindTaskEvents, emptyState } from "./common.js";
import { MONTHS, DAYS_SHORT, todayISO, toISO, fromISO, addDays, mondayOf, weekParity, formatDate, escapeHtml } from "../utils.js";

export const title = "Календар";

// Перше число показаного місяця та вибраний день
let month = null;
let selected = null;

export function render(root) {
  const { tasks, settings } = store.getState();
  const today = todayISO();
  selected ??= today;
  month ??= today.slice(0, 8) + "01";

  const first = fromISO(month);
  const start = mondayOf(month); // сітка завжди починається з понеділка
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil(((first.getDay() + 6) % 7 + daysInMonth) / 7);
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  const onDay = (iso) => tasks.filter((t) => t.due === iso).sort((a, b) => a.done - b.done);

  root.innerHTML = `
    <section class="page-head">
      <h1>${MONTHS[first.getMonth()]} ${first.getFullYear()}</h1>
      <div class="month-nav">
        <button class="btn btn-ghost" data-shift="-1" aria-label="Попередній місяць">←</button>
        <button class="btn btn-ghost" data-today>Сьогодні</button>
        <button class="btn btn-ghost" data-shift="1" aria-label="Наступний місяць">→</button>
      </div>
    </section>
    <div class="calendar-layout">
      <section class="card calendar">
        ${DAYS_SHORT.map((d) => `<div class="cal-head">${d}</div>`).join("")}
        ${cells.map((iso) => {
          const list = onDay(iso);
          const cls = [
            "cal-day",
            iso.slice(0, 7) !== month.slice(0, 7) && "is-other",
            iso === today && "is-today",
            iso === selected && "is-selected",
          ].filter(Boolean).join(" ");
          return `
            <button class="${cls}" data-day="${iso}" aria-pressed="${iso === selected}" aria-label="${formatDate(iso)}, завдань: ${list.length}">
              <span class="cal-num">${fromISO(iso).getDate()}</span>
              <span class="cal-items">
                ${list.slice(0, 2).map((t) => `<span class="cal-item ${t.done ? "is-done" : ""}" style="--c:${store.subjectById(t.subjectId)?.color ?? "#888"}">${escapeHtml(t.title)}</span>`).join("")}
                ${list.length > 2 ? `<span class="cal-more">ще ${list.length - 2}</span>` : ""}
              </span>
            </button>`;
        }).join("")}
      </section>
      <section class="card">
        <header class="card-head">
          <h2>${formatDate(selected, { weekday: "long", day: "numeric", month: "long" })}</h2>
          <span class="muted">${weekParity(selected, settings.semesterStart)}-й тиждень</span>
        </header>
        ${onDay(selected).length ? `<ul class="task-list">${onDay(selected).map(taskItem).join("")}</ul>` : emptyState("На цей день дедлайнів немає")}
        <button class="btn btn-primary" data-new-task>+ Завдання на цей день</button>
      </section>
    </div>`;

  root.querySelectorAll("[data-shift]").forEach((b) => b.addEventListener("click", () => {
    const d = new Date(first.getFullYear(), first.getMonth() + Number(b.dataset.shift), 1);
    month = toISO(d);
    render(root);
    root.querySelector(`[data-shift="${b.dataset.shift}"]`).focus();
  }));
  root.querySelector("[data-today]").addEventListener("click", () => {
    selected = todayISO();
    month = selected.slice(0, 8) + "01";
    render(root);
  });
  root.querySelectorAll("[data-day]").forEach((b) => b.addEventListener("click", () => {
    selected = b.dataset.day;
    month = selected.slice(0, 8) + "01";
    render(root);
    root.querySelector(`[data-day="${selected}"]`)?.focus();
  }));
  root.querySelector("[data-new-task]").addEventListener("click", () => taskForm(null, { due: selected }));
  if (!root.dataset.bound) { bindTaskEvents(root); root.dataset.bound = "1"; }
}
