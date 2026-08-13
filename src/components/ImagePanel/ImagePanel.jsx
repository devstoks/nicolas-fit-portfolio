import { useState } from "react";
import { uploadFile } from "../../services/api";
import "./ImagePanel.css";

function ImagePanel({ onAddImage }) {
    const [open, setOpen] = useState(true);
    const [uploadedImages, setUploadedImages] = useState([]);
    const [uploading, setUploading] = useState(false);

    async function handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const url = await uploadFile(file);
            setUploadedImages((prev) => [...prev, url]);
        } catch (err) {
            console.error("Falha ao enviar imagem:", err);
        } finally {
            setUploading(false);
        }
    }

    return (
        <aside className={`image-panel ${open ? "open" : "closed"}`}>
            <button
                className="image-panel-toggle"
                onClick={() => setOpen(!open)}
            >
                {open ? "→" : "←"}
            </button>

            {open && (
                <div className="image-panel-content">
                    <h3>Imagens</h3>

                    <label className="image-panel-upload">
                        {uploading ? "Enviando..." : "Enviar nova imagem"}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            disabled={uploading}
                            hidden
                        />
                    </label>

                    <div className="image-panel-grid">
                        {uploadedImages.map((url) => (
                            <div key={url} className="image-panel-item">
                                <img src={`http://localhost:8080${url}`} alt="" />
                                <button onClick={() => onAddImage(url)}>+</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </aside>
    );
}

export default ImagePanel;