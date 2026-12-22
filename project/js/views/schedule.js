import * as store from "../store.js";
import { classForm } from "../forms.js";
import { classItem, bindTaskEvents, emptyState } from "./common.js";
import { DAYS, DAYS_SHORT, todayISO, weekday } from "../utils.js";

export const title = "Розклад";

let selectedWeek = null; // 1 або 2; null — поточний тиждень

export function render(root) {
  const { classes, settings } = store.getState();
  const today = todayISO();
  const twoWeeks = settings.weeks === 2;
  const pairs = store.getPairs();
  const currentWeek = store.weekOf(today);
  const week = twoWeeks ? selectedWeek ?? currentWeek : 1;
  const todayDay = weekday(today);
  const visible = classes.filter((c) => c.week === "both" || Number(c.week) === week);
  const at = (day, pair) => visible.find((c) => c.day === day && c.pair === pair);

  root.innerHTML = `
    <section class="page-head">
      <h1>Розклад</h1>
      ${twoWeeks ? `<div class="segmented" role="tablist" aria-label="Тиждень">
        ${[1, 2].map((w) => `<button role="tab" data-week="${w}" aria-selected="${w === week}" class="${w === week ? "active" : ""}">
          ${w}-й тиждень${w === currentWeek ? " · зараз" : ""}</button>`).join("")}
      </div>` : ""}
      <button class="btn btn-primary" data-new-class>+ Пара</button>
    </section>

    <!-- Десктоп: сітка «дні × пари» -->
    <section class="card timetable" aria-label="Розклад${twoWeeks ? ` на ${week}-й тиждень` : ""}">
      <div class="tt-corner"></div>
      ${DAYS.map((d, i) => `<div class="tt-day ${i + 1 === todayDay && week === currentWeek ? "is-today" : ""}">${d}</div>`).join("")}
      ${pairs.map((p) => `
        <div class="tt-pair"><strong>${p.n}</strong><span>${p.start}</span><span>${p.end}</span></div>
        ${DAYS.map((_, i) => {
          const c = at(i + 1, p.n);
          return `<div class="tt-cell">${c ? classItem(c, { compact: true })
            : `<button class="tt-add" data-add="${i + 1}:${p.n}" aria-label="Додати пару: ${DAYS[i]}, ${p.n} пара">+</button>`}</div>`;
        }).join("")}`).join("")}
    </section>

    <!-- Мобільний: список по днях -->
    <section class="day-list">
      ${DAYS.map((d, i) => {
        const list = visible.filter((c) => c.day === i + 1).sort((a, b) => a.pair - b.pair);
        return `
          <div class="card day-card ${i + 1 === todayDay && week === currentWeek ? "is-today" : ""}">
            <header class="card-head"><h2>${d}</h2><span class="muted">${DAYS_SHORT[i]}</span></header>
            ${list.length ? `<div class="class-list">${list.map((c) => classItem(c)).join("")}</div>` : emptyState("Пар немає")}
          </div>`;
      }).join("")}
    </section>`;

  root.querySelectorAll("[data-week]").forEach((b) =>
    b.addEventListener("click", () => { selectedWeek = Number(b.dataset.week); render(root); }));
  root.querySelector("[data-new-class]").addEventListener("click", () => classForm(null, { week: "both" }));
  root.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
    const [day, pair] = b.dataset.add.split(":").map(Number);
    classForm(null, { day, pair, week: "both" });
  }));
  if (!root.dataset.bound) { bindTaskEvents(root); root.dataset.bound = "1"; }
}
