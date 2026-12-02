// ЛР №4, варіант 21.
// Номер елемента: (n mod 10) + 1 = (21 mod 10) + 1 = 2.
// Елемент №2 — абзац з датою й місцем народження (#el2),
// наступний елемент №3 — абзац про освіту (.education).

const VARIANT = 21;
const elementNumber = (VARIANT % 10) + 1; // 2

// Набори кольорів [фон, текст], які перемикаються з кожним кліком
const palette = [
  ['#218f8f', '#ffffff'],
  ['#f5f521', '#1a1a5c'],
  ['#2c3e50', '#f1c40f'],
  ['#e74c3c', '#ffffff'],
];

function makeColorChanger(element) {
  let index = 0;
  return function () {
    const [bg, fg] = palette[index % palette.length];
    element.style.backgroundColor = bg;
    element.style.color = fg;
    index++;
  };
}

// Завдання 1.1 — елемент №2 знаходимо через getElementById()
const first = document.getElementById('el' + elementNumber);
first.addEventListener('click', makeColorChanger(first));

// Завдання 1.2 — наступний елемент знаходимо через querySelector()
const second = document.querySelector('.education');
second.addEventListener('click', makeColorChanger(second));

// Завдання 2 — кнопки керування зображенням
const gallery = document.getElementById('gallery');
const IMG_SRC = 'img/kyiv.jpg';
const STEP = 60;        // крок зміни ширини, px
const MIN_WIDTH = 120;

function lastImage() {
  const images = gallery.querySelectorAll('.city-photo');
  return images[images.length - 1] || null;
}

document.getElementById('btn-add').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = 'https://kyivcity.gov.ua/';
  link.target = '_blank';
  link.rel = 'noopener';
  const img = document.createElement('img');
  img.className = 'city-photo';
  img.src = IMG_SRC;
  img.alt = 'Вечірній Поділ і Дніпро, Київ';
  img.width = 300;
  link.appendChild(img);
  gallery.appendChild(link);
});

document.getElementById('btn-zoom-in').addEventListener('click', () => {
  const img = lastImage();
  if (!img) return alert('Немає зображення. Натисніть «Додати».');
  img.width = img.width + STEP;
});

document.getElementById('btn-zoom-out').addEventListener('click', () => {
  const img = lastImage();
  if (!img) return alert('Немає зображення. Натисніть «Додати».');
  img.width = Math.max(MIN_WIDTH, img.width - STEP);
});

document.getElementById('btn-remove').addEventListener('click', () => {
  const img = lastImage();
  if (!img) return;
  img.closest('a').remove(); // видаляємо разом із посиланням
});
