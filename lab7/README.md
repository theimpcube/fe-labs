# ЛР №7 — React (Щербина Д.А., ІК-41, варіант 21)

Проєкт створено на Vite + React.

## Запуск локально

Потрібен Node.js 20.19+ або 22.12+.

```bash
cd lab7
npm install
npm run dev
```

Відкрийте адресу, яку покаже Vite (зазвичай http://localhost:5173).

## Збірка

```bash
npm run build     # результат у папці dist/
npm run preview   # перегляд зібраної версії
```

## Онлайн-версія

Зібрана версія лежить у папці `demo/` і відкривається на GitHub Pages:
https://theimpcube.github.io/fe-labs/lab7/demo/

## Структура

- `src/components/Header.jsx` — функціональний компонент
- `src/components/Content.jsx` — компонент-клас (логіка ЛР №4: зміна кольорів елементів №2 і №3)
- `src/components/Image.jsx` — функціональний компонент, 4 кнопки: додати, збільшити, зменшити, видалити
- `src/components/GoodsCard.jsx` — картка товару, дані через props
- `src/data/goods.js` — масив із 6 товарів
