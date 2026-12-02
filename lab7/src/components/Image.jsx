import { useState } from "react";

const STEP = 60;
const MIN_WIDTH = 120;

// Функціональний компонент Image: зображення + 4 кнопки (додати, збільшити, зменшити, видалити)
function Image({ src, alt, href }) {
  // список зображень: у кожного своя ширина
  const [images, setImages] = useState([{ id: 1, width: 600 }]);

  const add = () =>
    setImages((list) => [...list, { id: Date.now(), width: 300 }]);

  const resizeLast = (delta) =>
    setImages((list) =>
      list.map((img, i) =>
        i === list.length - 1 ? { ...img, width: Math.max(MIN_WIDTH, img.width + delta) } : img
      )
    );

  const removeLast = () => setImages((list) => list.slice(0, -1));

  return (
    <section className="image-block">
      <div className="gallery">
        {images.map((img) => (
          <a key={img.id} href={href} target="_blank" rel="noopener noreferrer">
            <img src={src} alt={alt} width={img.width} className="city-photo" />
          </a>
        ))}
        {images.length === 0 && <p className="empty">Зображень немає — натисніть «Додати».</p>}
      </div>
      <div className="controls">
        <button onClick={add}>Додати</button>
        <button onClick={() => resizeLast(STEP)} disabled={!images.length}>Збільшити</button>
        <button onClick={() => resizeLast(-STEP)} disabled={!images.length}>Зменшити</button>
        <button className="danger" onClick={removeLast} disabled={!images.length}>Видалити</button>
      </div>
    </section>
  );
}

export default Image;
