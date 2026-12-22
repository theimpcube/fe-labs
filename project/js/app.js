// Точка входу: маршрутизація за хешем, тема, перемальовування після зміни даних
import * as store from "./store.js";
import * as dashboard from "./views/dashboard.js";
import * as schedule from "./views/schedule.js";
import * as tasks from "./views/tasks.js";
import * as calendar from "./views/calendar.js";
import * as subjects from "./views/subjects.js";
import * as settings from "./views/settings.js";

const routes = { "": dashboard, schedule, tasks, calendar, subjects, settings };
const main = document.getElementById("main");

// "#/tasks?status=overdue" → { name: "tasks", params }
function parseHash() {
  const [path, query] = location.hash.replace(/^#\/?/, "").split("?");
  return { name: path in routes ? path : "", params: new URLSearchParams(query) };
}

// Кожен екран малюється в новий контейнер, тож старі обробники зникають разом з ним
function draw(params) {
  const { name } = parseHash();
  const view = routes[name];
  const container = document.createElement("div");
  container.className = "view";
  view.render(container, params);
  main.replaceChildren(container);
  document.title = `${view.title} — StudyPlan. Щербина Д.А., ІК-41`;
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === name) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function applyTheme() {
  const { theme } = store.getState().settings;
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

// «До вмісту»: переводимо фокус, не чіпаючи маршрут у хеші
document.querySelector(".skip").addEventListener("click", (e) => { e.preventDefault(); main.focus(); });

window.addEventListener("hashchange", () => {
  draw(parseHash().params);
  window.scrollTo(0, 0);
});

store.subscribe((_, { redraw = true }) => {
  // запам'ятовуємо, на якому завданні був фокус, щоб не збивати роботу з клавіатури
  const taskId = document.activeElement?.closest?.("[data-task]")?.dataset.task;
  applyTheme();
  if (!redraw) return;
  draw(new URLSearchParams()); // без параметрів: вибрані користувачем фільтри лишаються
  if (taskId) main.querySelector(`[data-task="${CSS.escape(taskId)}"] [data-toggle]`)?.focus();
});

applyTheme();
draw(parseHash().params);

// Робота без інтернету
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch((e) => console.warn("Service worker:", e));
}
