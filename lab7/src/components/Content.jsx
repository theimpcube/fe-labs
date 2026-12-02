import { Component } from "react";

// Набори кольорів [фон, текст], які перемикаються з кожним кліком (як у ЛР №4)
const PALETTE = [
  ["#218f8f", "#ffffff"],
  ["#f5f521", "#1a1a5c"],
  ["#2c3e50", "#f1c40f"],
  ["#e74c3c", "#ffffff"],
];

// Компонент Content реалізовано як клас (вимога завдання)
class Content extends Component {
  constructor(props) {
    super(props);
    // номер елемента: (n mod 10) + 1 = 2 для варіанта 21
    this.targetNumber = (props.variant % 10) + 1;
    // лічильник кліків для кожного елемента; -1 — колір ще не змінювали
    this.state = { clicks: { 2: -1, 3: -1 } };
  }

  handleClick(number) {
    this.setState((prev) => ({
      clicks: { ...prev.clicks, [number]: prev.clicks[number] + 1 },
    }));
  }

  styleFor(number) {
    const count = this.state.clicks[number];
    if (count === undefined || count < 0) return undefined;
    const [backgroundColor, color] = PALETTE[count % PALETTE.length];
    return { backgroundColor, color };
  }

  render() {
    const first = this.targetNumber;  // 2
    const next = first + 1;           // 3

    return (
      <main className="content">
        <p className="hint">Клікніть на 2-й елемент (дата й місце народження), а потім на 3-й (освіта).</p>
        <h2>Щербина Дмитро Андрійович</h2>
        <p className="clickable" style={this.styleFor(first)} onClick={() => this.handleClick(first)}>
          Народився 12 грудня 2002 року в місті Київ, Україна.
        </p>
        <p className="clickable" style={this.styleFor(next)} onClick={() => this.handleClick(next)}>
          Закінчив школу №106 у 2018 році. Зараз навчаюся в КПІ ім. Ігоря Сікорського
          на кафедрі інформаційних систем та технологій, група ІК-41.
        </p>

        <h3>Моє хобі</h3>
        <ul>
          <li>Програмування та веб-розробка</li>
          <li>Комп'ютерні ігри</li>
          <li>Футбол</li>
          <li>Музика</li>
        </ul>

        <h3>Улюблені фільми</h3>
        <ol>
          <li>«Інтерстеллар» (2014)</li>
          <li>«Матриця» (1999)</li>
          <li>«Початок» (2010)</li>
        </ol>

        <h3>Улюблене місто — Київ</h3>
        <p>
          Моє улюблене місто — Київ, де я народився і навчаюся. Найбільше люблю Поділ
          і вечірню набережну Дніпра з освітленими мостами.
        </p>
      </main>
    );
  }
}

export default Content;
