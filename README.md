# Основи FE-технологій — лабораторні роботи

**Студент:** Щербина Дмитро Андрійович, група ІК-41, варіант 21
**Кафедра:** інформаційних систем та технологій, КПІ ім. Ігоря Сікорського

| ЛР | Тема | Папка |
|----|------|-------|
| 1 | HTML5: персональна сторінка | [lab1](lab1/) |
| 2 | Таблиці HTML5, зображення засобами CSS3 | [lab2](lab2/) |
| 3 | Блочна верстка: float і flex | [lab3](lab3/) |
| 4 | DOM: getElementById, querySelector | [lab4](lab4/) |
| 5 | Події, регулярні вирази | [lab5](lab5/) |
| 6 | JSON, API, fetch, Promise | [lab6](lab6/) |
| 7 | React: компоненти і props | [lab7](lab7/) |
| 8 | Верстка сайту за зразком (Locksmith) | [lab8](lab8/) |

## Як переглянути

ЛР 1–6 і 8 — статичні сторінки: відкрийте `labN/index.html` у браузері
або перейдіть на GitHub Pages: `https://theimpcube.github.io/fe-labs/labN/`.

ЛР 7 (React + Vite):

```bash
cd lab7
npm install
npm run dev
```

## Публікація на GitHub Pages

```bash
git init
git add .
git commit -m "Лабораторні роботи 1-8"
git branch -M main
git remote add origin https://github.com/theimpcube/fe-labs.git
git push -u origin main
for i in 1 2 3 4 5 6 7 8; do git tag lab$i; done
git push origin --tags
```

Потім: Settings → Pages → Deploy from a branch → `main` / `(root)`.
