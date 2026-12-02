// Картка товару: усі дані приходять через props
function GoodsCard({ image, title, price, oldPrice }) {
  return (
    <article className="goods-card">
      <div className="goods-photo">
        <img src={image} alt={title} />
      </div>
      <h3>{title}</h3>
      <p className="price">
        {price.toLocaleString("uk-UA")} грн
        {oldPrice && <s>{oldPrice.toLocaleString("uk-UA")} грн</s>}
      </p>
      <button>До кошика</button>
    </article>
  );
}

export default GoodsCard;
