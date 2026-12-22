// Сховище стану застосунку: дані живуть у localStorage браузера.
// Будь-яка зміна зберігається й повідомляє підписників (щоб перемалювати екран).

import { uid, todayISO, addDays, weekParity, defaultSemesterStart, pairsError, DEFAULT_PAIRS, MAX_PAIRS } from "./utils.js";

const KEY = "studyplan:v1";
const listeners = new Set();

const defaultSettings = () => ({
  theme: "system",                       // light | dark | system
  name: "",
  semesterStart: defaultSemesterStart(), // від цієї дати рахується 1-й / 2-й тиждень
  weeks: 2,                              // 1 — однаковий розклад щотижня, 2 — тижні чергуються
  pairs: DEFAULT_PAIRS,                  // час пар
});

export function demoData() {
  const t = todayISO();
  const s = { math: uid(), prog: uid(), db: uid(), web: uid(), eng: uid() };
  const subjects = [
    { id: s.math, name: "Вища математика", color: "#2f7fd1", teacher: "", note: "" },
    { id: s.prog, name: "Програмування", color: "#e67e22", teacher: "", note: "" },
    { id: s.db, name: "Бази даних", color: "#8e44ad", teacher: "", note: "Командний проєкт" },
    { id: s.web, name: "Веброзробка", color: "#218f8f", teacher: "", note: "Звіти здаємо онлайн" },
    { id: s.eng, name: "Англійська мова", color: "#d6455d", teacher: "", note: "" },
  ];
  const c = (subjectId, day, pair, type, room, week = "both") => ({ id: uid(), subjectId, day, pair, type, room, week });
  const classes = [
    c(s.web, 1, 2, "lecture", "Онлайн"),
    c(s.web, 3, 3, "lab", "ауд. 301", "1"),
    c(s.prog, 1, 3, "lecture", "ауд. 214"),
    c(s.prog, 4, 2, "lab", "ауд. 305"),
    c(s.db, 2, 1, "lecture", "Онлайн"),
    c(s.db, 2, 2, "practice", "ауд. 118", "2"),
    c(s.math, 3, 1, "lecture", "ауд. 214"),
    c(s.math, 5, 3, "practice", "ауд. 307", "2"),
    c(s.math, 2, 3, "practice", "ауд. 307"),
    c(s.eng, 4, 1, "practice", "ауд. 402"),
    c(s.eng, 5, 2, "practice", "ауд. 402"),
  ];
  const k = (title, subjectId, offset, priority, done = false, notes = "") =>
    ({ id: uid(), title, subjectId, due: addDays(t, offset), priority, done, notes, createdAt: Date.now() + offset });
  const tasks = [
    ...Array.from({ length: 6 }, (_, i) => k(`Лабораторна №${i + 1}`, s.web, -34 + i * 5, "medium", true)),
    k("Лабораторна №7", s.web, 0, "medium"),
    k("Навчальний проєкт", s.web, 9, "high", false, "Застосунок і презентація"),
    k("Лабораторна №5: колекції", s.prog, 2, "high"),
    k("Лабораторна №4: потоки", s.prog, -2, "high"),
    k("Лабораторна №3", s.prog, -12, "medium", true),
    k("Схема бази даних для проєкту", s.db, 5, "medium"),
    k("Звіт з практичної №2", s.db, 12, "low"),
    k("Розрахункова робота: інтеграли", s.math, 3, "medium"),
    k("Підготовка до модульної", s.math, 15, "high"),
    k("Контрольна: похідні", s.math, -9, "high", true),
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

// options.redraw === false — зберегти, але не перемальовувати екран (щоб не збити введення)
function persist(options = {}) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("localStorage недоступний — дані не збережуться після перезавантаження", e);
  }
  listeners.forEach((fn) => fn(state, options));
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

export function updateSettings(patch, options) {
  state = { ...state, settings: { ...state.settings, ...patch } };
  persist(options);
}

// Пари з номерами: [{ n: 1, start, end }, …]
export const getPairs = () => state.settings.pairs.map((p, i) => ({ n: i + 1, ...p }));

// Номер тижня для дати; якщо розклад однаковий щотижня — завжди 1
export const weekOf = (iso) => (state.settings.weeks === 1 ? 1 : weekParity(iso, state.settings.semesterStart));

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
    && c.day >= 1 && c.day <= 6 && c.pair >= 1 && c.pair <= MAX_PAIRS).map((c) => ({
    id: c.id, subjectId: c.subjectId, day: Number(c.day), pair: Number(c.pair), room: text(c.room),
    type: oneOf(c.type, ["lecture", "practice", "lab"], "lecture"), week: oneOf(c.week, ["both", "1", "2"], "both"),
  }));
  const tasks = data.tasks.filter((t) => isId(t?.id) && known.has(t.subjectId) && t.title && isDate(t.due)).map((t) => ({
    id: t.id, subjectId: t.subjectId, title: String(t.title), due: t.due, done: Boolean(t.done), notes: text(t.notes),
    priority: oneOf(t.priority, ["high", "medium", "low"], "medium"), createdAt: Number(t.createdAt) || 0,
  }));
  const d = defaultSettings(), st = data.settings ?? {};
  const isTime = (v) => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const pairsOk = Array.isArray(st.pairs) && st.pairs.length >= 1 && st.pairs.length <= MAX_PAIRS
    && st.pairs.every((p) => isTime(p?.start) && isTime(p?.end)) && !pairsError(st.pairs);
  const pairs = pairsOk ? st.pairs.map(({ start, end }) => ({ start, end })) : d.pairs;
  state = {
    subjects, tasks,
    classes: classes.filter((c) => c.pair <= pairs.length),
    settings: {
      name: text(st.name),
      theme: oneOf(st.theme, ["system", "light", "dark"], d.theme),
      semesterStart: isDate(st.semesterStart) ? st.semesterStart : d.semesterStart,
      weeks: st.weeks === 1 ? 1 : 2,
      pairs,
    },
  };
  persist();
}

// Налаштування користувача лишаються; прикладу потрібно щонайменше 3 пари на день
export function resetDemo() {
  const { settings } = state;
  state = { ...demoData(), settings: { ...settings, pairs: settings.pairs.length < 3 ? DEFAULT_PAIRS : settings.pairs } };
  persist();
}
export function clearAll() { state = { subjects: [], classes: [], tasks: [], settings: state.settings }; persist(); }
