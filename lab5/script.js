// ЛР №5, варіант 21 (Щербина Д.А., ІК-41)

/* ================= Завдання 1 ================= */
// Варіант 21 → рядок 6 таблиці 1 (21 > 15, тому ((21 - 1) mod 15) + 1 = 6)
// Поля: 1 — ПІБ, 7 — дата народження, 8 — адреса, 9 — e-mail, 10 — Telegram.

const UA_UPPER = "А-ЯІЇЄҐ";
const UA_LOWER = "а-яіїєґ'’";

const rules = {
  // Прізвище з великої літери, пробіл, два ініціали з крапками: «Щербина Д.А.»
  pib: {
    regex: new RegExp(`^[${UA_UPPER}][${UA_LOWER}]+(-[${UA_UPPER}][${UA_LOWER}]+)? [${UA_UPPER}]\\.[${UA_UPPER}]\\.$`),
    message: "Формат: Прізвище І.Б. (українськими літерами)",
  },
  // ДД.ММ.РРРР; день 01–31, місяць 01–12, рік 1900–2099
  birth: {
    regex: /^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.(19|20)\d{2}$/,
    message: "Формат: ДД.ММ.РРРР, наприклад 12.12.2002",
    // додаткова перевірка: дата існує і не в майбутньому
    extra(value) {
      const [d, m, y] = value.split(".").map(Number);
      const date = new Date(y, m - 1, d);
      return date.getDate() === d && date.getMonth() === m - 1 && date <= new Date();
    },
  },
  // «м. Київ», «м. Біла Церква»
  address: {
    regex: new RegExp(`^м\\. [${UA_UPPER}][${UA_LOWER}-]+( [${UA_UPPER}][${UA_LOWER}-]+)*$`),
    message: "Формат: м. Назва міста",
  },
  // латиниця, цифри, . _ - ; домен .com
  email: {
    regex: /^[a-z0-9]+([._-][a-z0-9]+)*@[a-z0-9]+(-[a-z0-9]+)*\.com$/i,
    message: "Формат: name@domain.com",
  },
  // @ + літера + _ + літери: @D_Shcherbyna
  telegram: {
    regex: /^@[A-Za-z]+_[A-Za-z]+$/,
    message: "Формат: @Т_ТТТТТ (латиниця, з підкресленням)",
  },
};

const labels = {
  pib: "ПІБ",
  birth: "Дата народження",
  address: "Адреса",
  email: "e-mail",
  telegram: "Telegram",
};

const form = document.getElementById("student-form");

function validateField(name) {
  const row = form.querySelector(`.row[data-field="${name}"]`);
  const input = row.querySelector("input");
  const errorBox = row.querySelector(".error");
  const value = input.value.trim();
  const rule = rules[name];

  let ok = rule.regex.test(value);
  if (ok && rule.extra) ok = rule.extra(value);

  row.classList.toggle("invalid", !ok);
  row.classList.toggle("valid", ok);
  errorBox.textContent = ok ? "" : (value === "" ? "Поле не заповнене" : rule.message);
  return ok;
}

// перевірка «на льоту», коли користувач виходить із поля
Object.keys(rules).forEach((name) => {
  document.getElementById(name).addEventListener("blur", () => validateField(name));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const results = Object.keys(rules).map(validateField);
  if (results.every(Boolean)) {
    showResultWindow();
  } else {
    form.querySelector(".row.invalid input").focus();
  }
});

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showResultWindow() {
  const rows = Object.keys(rules)
    .map((name) => `<tr><th>${labels[name]}</th><td>${escapeHtml(document.getElementById(name).value.trim())}</td></tr>`)
    .join("");

  const win = window.open("", "result", "width=480,height=360");
  if (!win) {
    alert("Браузер заблокував нове вікно. Дозвольте спливаючі вікна для цієї сторінки.");
    return;
  }
  win.document.write(`<!DOCTYPE html>
<html lang="uk"><head><meta charset="UTF-8"><title>Введені дані — Щербина Д.А., ІК-41, ЛР №5</title>
<style>
  body{font-family:Arial,sans-serif;padding:20px;background:#f4fafa}
  h2{color:#176868}
  table{border-collapse:collapse;width:100%}
  th,td{border:1px solid #9cc;padding:8px;text-align:left}
  th{background:#218f8f;color:#fff;width:40%}
</style></head>
<body><h2>Дані введено правильно</h2><table>${rows}</table></body></html>`);
  win.document.close();
}

/* ================= Завдання 2 ================= */
// Таблиця 6×6, числа 1..36 по рядках.
// Клітинка з номером варіанта (21): mouseover — випадковий колір,
// click — колір з палітри, dblclick — варіант 1: колір усього рядка.

const VARIANT = 21;
const SIZE = 6;
const grid = document.getElementById("grid");
const palette = document.getElementById("palette");

for (let r = 0; r < SIZE; r++) {
  const tr = grid.insertRow();
  for (let c = 0; c < SIZE; c++) {
    const td = tr.insertCell();
    td.textContent = r * SIZE + c + 1;
  }
}

const target = [...grid.querySelectorAll("td")].find((td) => Number(td.textContent) === VARIANT);
target.classList.add("target");

function randomColor() {
  return "#" + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0");
}

target.addEventListener("mouseover", () => {
  target.style.backgroundColor = randomColor();
});

target.addEventListener("click", () => {
  target.style.backgroundColor = palette.value;
});

target.addEventListener("dblclick", () => {
  const row = target.parentElement; // <tr>, у якому знаходиться клітинка
  [...row.cells].forEach((cell) => {
    cell.style.backgroundColor = palette.value;
  });
});
