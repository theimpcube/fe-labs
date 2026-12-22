// Допоміжні функції: дати, екранування, ідентифікатори

export const DAYS = ["Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота"];
export const DAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];
export const MONTHS = [
  "Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень",
  "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень",
];

// Розклад дзвінків (пари по 1 год 35 хв)
export const PAIRS = [
  { n: 1, start: "08:30", end: "10:05" },
  { n: 2, start: "10:25", end: "12:00" },
  { n: 3, start: "12:20", end: "13:55" },
  { n: 4, start: "14:15", end: "15:50" },
  { n: 5, start: "16:10", end: "17:45" },
  { n: 6, start: "18:30", end: "20:05" },
];

export const CLASS_TYPES = { lecture: "Лекція", practice: "Практика", lab: "Лабораторна" };
export const PRIORITIES = { high: "Високий", medium: "Середній", low: "Низький" };
export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// --- дати (усі дати зберігаються як рядки YYYY-MM-DD) ---
export function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const todayISO = () => toISO(new Date());

export function addDays(iso, days) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

export function daysBetween(fromIso, toIso) {
  return Math.round((fromISO(toIso) - fromISO(fromIso)) / 86400000);
}

export function formatDate(iso, opts = { day: "numeric", month: "long" }) {
  return fromISO(iso).toLocaleDateString("uk-UA", opts);
}

// «сьогодні», «завтра», «через 3 дн.», «прострочено на 2 дн.»
export function relativeDue(iso) {
  const diff = daysBetween(todayISO(), iso);
  if (diff === 0) return "сьогодні";
  if (diff === 1) return "завтра";
  if (diff === -1) return "вчора";
  if (diff < 0) return `прострочено на ${-diff} дн.`;
  return `через ${diff} дн.`;
}

// День тижня 1..7 (Пн = 1)
export const weekday = (iso) => ((fromISO(iso).getDay() + 6) % 7) + 1;

// Понеділок тижня, у якому лежить дата
export function mondayOf(iso) {
  return addDays(iso, 1 - weekday(iso));
}

// Номер тижня (1 або 2) для дворазового розкладу, рахуючи від початку семестру
export function weekParity(iso, semesterStart) {
  const weeks = Math.floor(daysBetween(mondayOf(semesterStart), mondayOf(iso)) / 7);
  return ((weeks % 2) + 2) % 2 === 0 ? 1 : 2;
}

export function currentPair(now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  return PAIRS.find((p) => minutes >= toMin(p.start) && minutes <= toMin(p.end))?.n ?? null;
}

export function pluralUk(n, one, few, many) {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
  return many;
}
