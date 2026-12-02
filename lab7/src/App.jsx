import { useState } from "react";
import Header from "./components/Header.jsx";
import Content from "./components/Content.jsx";
import Image from "./components/Image.jsx";
import GoodsCard from "./components/GoodsCard.jsx";
import goods from "./data/goods.js";

function App() {
  const [tab, setTab] = useState("task1");

  return (
    <div className="app">
      <nav className="tabs">
        <button className={tab === "task1" ? "active" : ""} onClick={() => setTab("task1")}>
          Завдання 1 — сторінка з ЛР №4
        </button>
        <button className={tab === "task2" ? "active" : ""} onClick={() => setTab("task2")}>
          Завдання 2 — галерея товарів
        </button>
      </nav>

      {tab === "task1" ? (
        <div className="page">
          <Header title="Персональна сторінка" subtitle="Щербина Дмитро Андрійович, ІК-41" />
          <Content variant={21} />
          <Image src={`${import.meta.env.BASE_URL}img/kyiv.jpg`} alt="Вечірній Поділ і Дніпро, Київ" href="https://kyivcity.gov.ua/" />
        </div>
      ) : (
        <div className="page">
          <Header title="Locksmith Store" subtitle="Галерея товарів на компоненті GoodsCard" />
          <section className="goods-grid">
            {goods.map((item) => (
              <GoodsCard
                key={item.id}
                image={`${import.meta.env.BASE_URL}${item.image}`}
                title={item.title}
                price={item.price}
                oldPrice={item.oldPrice}
              />
            ))}
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
