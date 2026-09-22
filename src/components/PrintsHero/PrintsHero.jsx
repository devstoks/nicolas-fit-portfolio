import "./PrintsHero.css";

function PrintsHero({ imageDesktop, imageMobile, title, forceMobile = false }) {
  return (
    <section className={`prints-hero ${forceMobile ? "prints-hero--force-mobile" : ""}`}>
      <div className="prints-hero-container">
        <div className="prints-hero-image-wrapper">

          {/* Imagem Desktop */}
          {imageDesktop && (
            <img
              src={imageDesktop}
              alt={title || "Prints Hero"}
              className="prints-hero-image prints-hero-image--desktop"
            />
          )}

          {/* Imagem Mobile */}
          {imageMobile && (
            <img
              src={imageMobile}
              alt={title || "Prints Hero"}
              className="prints-hero-image prints-hero-image--mobile"
            />
          )}

          {/* Título */}
          <div className="prints-hero-overlay">
            <h1 className="prints-hero-title">{title || "Prints"}</h1>
          </div>

        </div>
      </div>
    </section>
  );
}

export default PrintsHero;