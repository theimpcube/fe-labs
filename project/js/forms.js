// Форми додавання/редагування, які використовуються на кількох екранах
import * as store from "./store.js";
import { openForm, confirmDialog, toast } from "./ui.js";
import { DAYS, CLASS_TYPES, PRIORITIES, todayISO, addDays } from "./utils.js";

const subjectOptions = () => store.getState().subjects.map((s) => [s.id, s.name]);

function needSubjects() {
  if (store.getState().subjects.length) return false;
  toast("Спочатку додайте хоча б один предмет");
  location.hash = "#/subjects";
  return true;
}

export function taskForm(task = null, defaults = {}) {
  if (needSubjects()) return;
  const t = task || { title: "", subjectId: defaults.subjectId || store.getState().subjects[0].id,
    due: defaults.due || addDays(todayISO(), 7), priority: "medium", notes: "", done: false };
  openForm({
    title: task ? "Редагувати завдання" : "Нове завдання",
    fields: [
      { name: "title", label: "Назва", value: t.title, required: true, placeholder: "Напр., ЛР №5" },
      { name: "subjectId", label: "Предмет", type: "select", value: t.subjectId, options: subjectOptions() },
      { name: "due", label: "Дедлайн", type: "date", value: t.due, required: true },
      { name: "priority", label: "Пріоритет", type: "select", value: t.priority, options: Object.entries(PRIORITIES) },
      { name: "notes", label: "Нотатки", type: "textarea", value: t.notes },
      ...(task ? [{ name: "done", label: "Виконано", type: "checkbox", value: t.done }] : []),
    ],
    extraButton: task && {
      text: "Видалити",
      onClick: async () => {
        if (!(await confirmDialog(`Видалити завдання «${task.title}»?`))) return false;
        store.remove("tasks", task.id);
        toast("Завдання видалено");
      },
    },
    onSubmit(v) {
      if (task) { store.update("tasks", task.id, v); toast("Зміни збережено"); }
      else { store.add("tasks", { ...v, done: false, createdAt: Date.now() }); toast("Завдання додано"); }
    },
  });
}

export function classForm(cls = null, defaults = {}) {
  if (needSubjects()) return;
  const c = cls || { subjectId: store.getState().subjects[0].id, day: defaults.day || 1, pair: defaults.pair || 1,
    type: "lecture", room: "", week: defaults.week || "both" };
  const twoWeeks = store.getState().settings.weeks === 2;
  openForm({
    title: cls ? "Редагувати пару" : "Нова пара",
    fields: [
      { name: "subjectId", label: "Предмет", type: "select", value: c.subjectId, options: subjectOptions() },
      { name: "type", label: "Тип заняття", type: "select", value: c.type, options: Object.entries(CLASS_TYPES) },
      { name: "day", label: "День", type: "select", value: c.day, options: DAYS.map((d, i) => [i + 1, d]) },
      { name: "pair", label: "Пара", type: "select", value: c.pair, options: store.getPairs().map((p) => [p.n, `${p.n} пара (${p.start}–${p.end})`]) },
      ...(twoWeeks ? [{ name: "week", label: "Тиждень", type: "select", value: c.week, options: [["both", "Щотижня"], ["1", "Тільки 1-й тиждень"], ["2", "Тільки 2-й тиждень"]] }] : []),
      { name: "room", label: "Аудиторія або посилання", value: c.room, placeholder: "ауд. 301 / Zoom" },
    ],
    extraButton: cls && {
      text: "Видалити",
      onClick: async () => {
        if (!(await confirmDialog("Видалити цю пару з розкладу?"))) return false;
        store.remove("classes", cls.id);
        toast("Пару видалено");
      },
    },
    onSubmit(v) {
      const data = { week: c.week, ...v, day: Number(v.day), pair: Number(v.pair) };
      const clash = store.getState().classes.find((x) => x.id !== cls?.id && x.day === data.day && x.pair === data.pair
        && (x.week === "both" || data.week === "both" || x.week === data.week));
      if (clash) return `На цей час уже стоїть «${store.subjectById(clash.subjectId)?.name ?? "інша пара"}»${!twoWeeks && clash.week === "2" ? " (прихована пара 2-го тижня)" : ""}`;
      if (cls) { store.update("classes", cls.id, data); toast("Розклад оновлено"); }
      else { store.add("classes", data); toast("Пару додано"); }
    },
  });
}

export function subjectForm(subject = null) {
  const s = subject || { name: "", color: "#2f7fd1", teacher: "", note: "" };
  openForm({
    title: subject ? "Редагувати предмет" : "Новий предмет",
    fields: [
      { name: "name", label: "Назва", value: s.name, required: true },
      { name: "color", label: "Колір", type: "color", value: s.color },
      { name: "teacher", label: "Викладач", value: s.teacher },
      { name: "note", label: "Нотатка", type: "textarea", value: s.note },
    ],
    extraButton: subject && {
      text: "Видалити",
      onClick: async () => {
        if (!(await confirmDialog(`Видалити предмет «${subject.name}» разом з його парами й завданнями?`))) return false;
        store.removeSubject(subject.id);
        toast("Предмет видалено");
      },
    },
    onSubmit(v) {
      const duplicate = store.getState().subjects.some((x) => x.id !== subject?.id && x.name.toLowerCase() === v.name.toLowerCase());
      if (duplicate) return "Предмет з такою назвою вже є";
      if (subject) { store.update("subjects", subject.id, v); toast("Предмет оновлено"); }
      else { store.add("subjects", v); toast("Предмет додано"); }
    },
  });
}
