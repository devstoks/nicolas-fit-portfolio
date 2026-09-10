import "./PrintsHero.css";

function PrintsHero({ image, title }) {
  return (
    <section className="prints-hero">
      <div className="prints-hero-container">
        <div className="prints-hero-image-wrapper">
          <img
            src={image}
            alt={title || "Prints Hero"}
            className="prints-hero-image"
          />
          <div className="prints-hero-overlay">
            <h1 className="prints-hero-title">{title || "Prints"}</h1>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PrintsHero;