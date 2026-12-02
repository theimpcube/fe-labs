// ЛР №6, варіант 21 (Щербина Д.А., ІК-41).
// Варіант 21 → рядок 1 табл. 1 (21 > 20, тому ((21 - 1) mod 20) + 1 = 1):
// поля 1–5 табл. 2: picture, name, cell, city, country.

const API_URL = "https://randomuser.me/api/";

const usersBox = document.getElementById("users");
const statusBox = document.getElementById("status");
const loadBtn = document.getElementById("load-btn");

// fetch() повертає Promise<Response>; .json() — ще один Promise з розібраним JSON
function getRandomUser() {
  return fetch(API_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then((data) => data.results[0]);
}

// Вибираємо з об'єкта лише поля свого варіанта
function pickVariantFields(user) {
  return {
    picture: user.picture.large,
    name: `${user.name.title} ${user.name.first} ${user.name.last}`,
    cell: user.cell,
    city: user.location.city,
    country: user.location.country,
  };
}

function renderUser(info) {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <img alt="">
    <h2></h2>
    <dl>
      <dt>Cell</dt><dd class="cell"></dd>
      <dt>City</dt><dd class="city"></dd>
      <dt>Country</dt><dd class="country"></dd>
    </dl>`;
  // textContent замість innerHTML для даних з API — захист від XSS
  card.querySelector("img").src = info.picture;
  card.querySelector("img").alt = info.name;
  card.querySelector("h2").textContent = info.name;
  card.querySelector(".cell").textContent = info.cell;
  card.querySelector(".city").textContent = info.city;
  card.querySelector(".country").textContent = info.country;
  usersBox.prepend(card);
}

loadBtn.addEventListener("click", () => {
  loadBtn.disabled = true;
  statusBox.textContent = "Завантаження…";
  statusBox.classList.remove("error");

  getRandomUser()
    .then(pickVariantFields)
    .then(renderUser)
    .then(() => { statusBox.textContent = ""; })
    .catch((error) => {
      statusBox.textContent = `Не вдалося отримати дані: ${error.message}`;
      statusBox.classList.add("error");
    })
    .finally(() => { loadBtn.disabled = false; });
});

document.getElementById("clear-btn").addEventListener("click", () => {
  usersBox.innerHTML = "";
});
