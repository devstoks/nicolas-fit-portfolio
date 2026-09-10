import "./PrintCard.css";

function PrintCard({ print }) {
  return (
    <div className={`print-card print-card--${print.layout}`}>
      <div className="print-card-image-wrapper">
        <img
          src={print.image}
          alt={print.title}
          className="print-card-image"
          loading="lazy"
        />
        {print.title && (
          <div className="print-card-overlay">
            <span className="print-card-title">{print.title}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default PrintCard;