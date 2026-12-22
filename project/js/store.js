// Сховище стану застосунку: дані живуть у localStorage браузера.
// Будь-яка зміна зберігається й повідомляє підписників (щоб перемалювати екран).

import { uid, todayISO, addDays } from "./utils.js";

const KEY = "studyplan:v1";
const listeners = new Set();

const defaultSettings = () => ({
  theme: "system",            // light | dark | system
  semesterStart: "2026-09-01", // від цієї дати рахується 1-й / 2-й тиждень
  name: "Дмитро",
});

export function demoData() {
  const t = todayISO();
  const s = {
    fe: uid(), java: uid(), trpz: uid(), aks: uid(), eng: uid(),
  };
  const subjects = [
    { id: s.fe, name: "Основи FE-технологій", color: "#218f8f", teacher: "", note: "Звіти — через Google Form" },
    { id: s.java, name: "Java", color: "#e67e22", teacher: "", note: "" },
    { id: s.trpz, name: "ТРПЗ", color: "#8e44ad", teacher: "", note: "Командний проєкт" },
    { id: s.aks, name: "Архітектура комп. систем", color: "#2f7fd1", teacher: "", note: "" },
    { id: s.eng, name: "Англійська мова", color: "#d6455d", teacher: "", note: "" },
  ];
  const c = (subjectId, day, pair, type, room, week = "both") => ({ id: uid(), subjectId, day, pair, type, room, week });
  const classes = [
    c(s.fe, 1, 2, "lecture", "Zoom"),
    c(s.fe, 3, 3, "lab", "ауд. 301", "1"),
    c(s.java, 1, 3, "lecture", "ауд. 214"),
    c(s.java, 4, 2, "lab", "ауд. 305"),
    c(s.trpz, 2, 1, "lecture", "Zoom"),
    c(s.trpz, 2, 2, "practice", "ауд. 118", "2"),
    c(s.aks, 3, 1, "lecture", "ауд. 214"),
    c(s.aks, 5, 3, "lab", "ауд. 307", "2"),
    c(s.eng, 4, 1, "practice", "ауд. 402"),
    c(s.eng, 5, 2, "practice", "ауд. 402"),
  ];
  const k = (title, subjectId, offset, priority, done = false, notes = "") =>
    ({ id: uid(), title, subjectId, due: addDays(t, offset), priority, done, notes, createdAt: Date.now() + offset });
  const tasks = [
    ...Array.from({ length: 8 }, (_, i) => k(`ЛР №${i + 1}`, s.fe, -40 + i * 4, "medium", true)),
    k("Навчальний проєкт: планер", s.fe, 9, "high", false, "Адаптивний дизайн + презентація"),
    k("Скриншот валідатора для ЛР1", s.fe, 0, "medium"),
    k("Лабораторна №5 (колекції)", s.java, 2, "high"),
    k("Лабораторна №4 (потоки)", s.java, -2, "high"),
    k("Лабораторна №3", s.java, -12, "medium", true),
    k("Діаграми UML для проєкту", s.trpz, 5, "medium"),
    k("Звіт з практики", s.trpz, 12, "low"),
    k("ЛР: конвеєр команд", s.aks, 3, "medium"),
    k("Підготовка до модульної", s.aks, 15, "high"),
    k("Essay: My future career", s.eng, 1, "low"),
    k("Vocabulary test", s.eng, -5, "low", true),
  ];
  return { subjects, classes, tasks, settings: defaultSettings() };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      return { ...demoData(), ...data, settings: { ...defaultSettings(), ...data.settings } };
    }
  } catch (e) {
    console.warn("Не вдалося прочитати дані, створюю демо-набір", e);
  }
  return demoData();
}

let state = load();
try {
  // перший запуск: одразу зберігаємо приклад, щоб він не створювався щоразу заново
  if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(state));
} catch { /* localStorage недоступний */ }

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("localStorage недоступний — дані не збережуться після перезавантаження", e);
  }
  listeners.forEach((fn) => fn(state));
}

export const getState = () => state;
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// --- універсальні CRUD-операції для колекцій subjects / classes / tasks ---
export function add(collection, item) {
  const record = { id: uid(), ...item };
  state = { ...state, [collection]: [...state[collection], record] };
  persist();
  return record;
}

export function update(collection, id, patch) {
  state = { ...state, [collection]: state[collection].map((x) => (x.id === id ? { ...x, ...patch } : x)) };
  persist();
}

export function remove(collection, id) {
  state = { ...state, [collection]: state[collection].filter((x) => x.id !== id) };
  persist();
}

// Видалення предмета разом з його парами й завданнями
export function removeSubject(id) {
  state = {
    ...state,
    subjects: state.subjects.filter((s) => s.id !== id),
    classes: state.classes.filter((c) => c.subjectId !== id),
    tasks: state.tasks.filter((t) => t.subjectId !== id),
  };
  persist();
}

export function updateSettings(patch) {
  state = { ...state, settings: { ...state.settings, ...patch } };
  persist();
}

export const subjectById = (id) => state.subjects.find((s) => s.id === id);

// --- резервна копія ---
export function exportJSON() {
  return JSON.stringify({ app: "StudyPlan", version: 1, exportedAt: new Date().toISOString(), ...state }, null, 2);
}

// Файл міг бути змінений вручну, тому беремо лише відомі поля й перевіряємо їх
const isId = (v) => typeof v === "string" && /^[\w-]{1,40}$/.test(v);
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const text = (v) => (typeof v === "string" ? v : "");
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);

export function importJSON(json) {
  const data = JSON.parse(json);
  if (!Array.isArray(data?.subjects) || !Array.isArray(data.tasks) || !Array.isArray(data.classes)) {
    throw new Error("Файл не схожий на резервну копію StudyPlan");
  }
  const subjects = data.subjects.filter((s) => isId(s?.id) && s.name).map((s) => ({
    id: s.id, name: String(s.name), teacher: text(s.teacher), note: text(s.note),
    color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : "#2f7fd1",
  }));
  const known = new Set(subjects.map((s) => s.id));
  const classes = data.classes.filter((c) => isId(c?.id) && known.has(c.subjectId)
    && c.day >= 1 && c.day <= 6 && c.pair >= 1 && c.pair <= 6).map((c) => ({
    id: c.id, subjectId: c.subjectId, day: Number(c.day), pair: Number(c.pair), room: text(c.room),
    type: oneOf(c.type, ["lecture", "practice", "lab"], "lecture"), week: oneOf(c.week, ["both", "1", "2"], "both"),
  }));
  const tasks = data.tasks.filter((t) => isId(t?.id) && known.has(t.subjectId) && t.title && isDate(t.due)).map((t) => ({
    id: t.id, subjectId: t.subjectId, title: String(t.title), due: t.due, done: Boolean(t.done), notes: text(t.notes),
    priority: oneOf(t.priority, ["high", "medium", "low"], "medium"), createdAt: Number(t.createdAt) || 0,
  }));
  const d = defaultSettings(), st = data.settings ?? {};
  state = {
    subjects, classes, tasks,
    settings: {
      name: text(st.name),
      theme: oneOf(st.theme, ["system", "light", "dark"], d.theme),
      semesterStart: isDate(st.semesterStart) ? st.semesterStart : d.semesterStart,
    },
  };
  persist();
}

export function resetDemo() { state = demoData(); persist(); }
export function clearAll() { state = { subjects: [], classes: [], tasks: [], settings: state.settings }; persist(); }
