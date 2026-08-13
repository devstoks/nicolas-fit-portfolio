import "./UploadsCards.css";

function UploadCard({ onClick }) {
    return (
        <button type="button" className="upload-card" onClick={onClick}>
            <div className="upload-content">
                <div className="upload-icon">+</div>
                <span className="upload-text">Adicionar Imagem</span>
            </div>
        </button>
    );
}

export default UploadCard;