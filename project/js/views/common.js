// Спільна розмітка для карток завдань і пар
import * as store from "../store.js";
import { taskForm, classForm } from "../forms.js";
import { escapeHtml, relativeDue, formatDate, todayISO, PRIORITIES, CLASS_TYPES } from "../utils.js";

export function taskItem(task) {
  const subject = store.subjectById(task.subjectId);
  const overdue = !task.done && task.due < todayISO();
  const dueSoon = !task.done && !overdue && task.due <= todayISO();
  return `
    <li class="task ${task.done ? "is-done" : ""} ${overdue ? "is-overdue" : ""}" data-task="${task.id}">
      <label class="task-check" title="Позначити виконаним">
        <input type="checkbox" data-toggle ${task.done ? "checked" : ""} aria-label="Виконано: ${escapeHtml(task.title)}">
        <span class="checkmark"></span>
      </label>
      <button class="task-main" data-edit-task>
        <span class="task-title">${escapeHtml(task.title)}</span>
        <span class="task-meta">
          <span class="chip" style="--c:${subject?.color ?? "#888"}">${escapeHtml(subject?.name ?? "Без предмета")}</span>
          <span class="due ${overdue ? "danger" : dueSoon ? "warn" : ""}" title="${formatDate(task.due, { day: "numeric", month: "long", year: "numeric" })}">
            ${formatDate(task.due, { day: "numeric", month: "short" })} · ${task.done ? "виконано" : relativeDue(task.due)}
          </span>
        </span>
      </button>
      <span class="prio prio-${task.priority}" title="Пріоритет: ${PRIORITIES[task.priority]}">${PRIORITIES[task.priority]}</span>
    </li>`;
}

export function classItem(cls, { compact = false } = {}) {
  const subject = store.subjectById(cls.subjectId);
  const twoWeeks = store.getState().settings.weeks === 2;
  const pair = store.getPairs().find((p) => p.n === cls.pair);
  return `
    <button class="class-card ${compact ? "compact" : ""}" data-class="${cls.id}" style="--c:${subject?.color ?? "#888"}">
      <span class="class-time">${pair.start}–${pair.end}</span>
      <span class="class-name">${escapeHtml(subject?.name ?? "—")}</span>
      <span class="class-sub">${CLASS_TYPES[cls.type]}${cls.room ? " · " + escapeHtml(cls.room) : ""}${twoWeeks && cls.week !== "both" ? ` · ${cls.week}‑й тиж.` : ""}</span>
    </button>`;
}

// Делеговані обробники: один на весь екран замість обробника на кожен елемент
export function bindTaskEvents(root) {
  root.addEventListener("change", (e) => {
    if (!e.target.matches("[data-toggle]")) return;
    const id = e.target.closest("[data-task]").dataset.task;
    store.update("tasks", id, { done: e.target.checked });
  });
  root.addEventListener("click", (e) => {
    const editTask = e.target.closest("[data-edit-task]");
    if (editTask) {
      const task = store.getState().tasks.find((t) => t.id === editTask.closest("[data-task]").dataset.task);
      if (task) taskForm(task);
      return;
    }
    const cls = e.target.closest("[data-class]");
    if (cls) {
      const item = store.getState().classes.find((c) => c.id === cls.dataset.class);
      if (item) classForm(item);
    }
  });
}

export const emptyState = (text, action = "") =>
  `<div class="empty"><p>${escapeHtml(text)}</p>${action}</div>`;
