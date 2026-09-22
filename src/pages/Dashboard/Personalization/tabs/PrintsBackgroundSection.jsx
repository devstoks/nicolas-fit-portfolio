import { useState } from "react";
import { FiUpload, FiRefreshCw, FiTrash2, FiEdit2 } from "react-icons/fi";
import { MdPhotoSizeSelectLarge } from "react-icons/md";
import { uploadFile } from "../../../../services/api";
import ImageEditor from "../../../../components/ImageEditor/ImageEditor";

function PrintsBackgroundSection({ printsBackground, setPrintsBackground }) {
    const [editorState, setEditorState] = useState({
        isOpen: false,
        imageSrc: "",
        fileName: "",
        mimeType: "image/jpeg",
    });

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http://') || url.startsWith('https://')) return url;
        if (url.startsWith('/')) return `http://localhost:8080${url}`;
        return url;
    };

    const handleImageUpload = async (event, setImageState) => {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const url = await uploadFile(file);
            setImageState(url);
        } catch (err) {
            console.error("Falha ao enviar imagem:", err);
        }
    };

    // ============================================================
    // ABRIR / FECHAR EDITOR
    // ============================================================
    const handleOpenEditor = () => {
        if (!printsBackground) return;

        const imageUrl = getImageUrl(printsBackground);

        let mimeType = "image/jpeg";
        if (imageUrl.match(/\.(png)(\?|$)/i)) mimeType = "image/png";
        else if (imageUrl.match(/\.(gif)(\?|$)/i)) mimeType = "image/gif";
        else if (imageUrl.match(/\.(webp)(\?|$)/i)) mimeType = "image/webp";

        const ext = mimeType.split("/")[1] || "jpg";

        setEditorState({
            isOpen: true,
            imageSrc: imageUrl,
            fileName: `prints-bg.${ext}`,
            mimeType,
        });
    };

    const handleCloseEditor = () => {
        setEditorState({
            isOpen: false,
            imageSrc: "",
            fileName: "",
            mimeType: "image/jpeg",
        });
    };

    const handleApplyEditor = async ({ file }) => {
        try {
            const url = await uploadFile(file);
            setPrintsBackground(url);
        } catch (err) {
            console.error("Falha ao enviar imagem editada:", err);
            alert("Não foi possível salvar a imagem editada.");
        } finally {
            handleCloseEditor();
        }
    };

    return (
        <>
            <div className="control-group">
                <label>Background</label>

                {printsBackground ? (
                    <div className="hero-prints-preview">
                        <div className="hero-prints-image-wrapper">
                            <img
                                src={getImageUrl(printsBackground)}
                                alt="Prints Background"
                                className="hero-prints-image"
                            />
                        </div>
                        <div className="hero-prints-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => document.getElementById('prints-bg-upload')?.click()}
                            >
                                <FiRefreshCw size={12} />
                                Reupar
                            </button>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={handleOpenEditor}
                                title="Editar imagem"
                            >
                                <FiEdit2 size={12} />
                                Editar
                            </button>
                            <button
                                type="button"
                                className="btn-danger"
                                onClick={() => setPrintsBackground("")}
                            >
                                <FiTrash2 size={12} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="hero-prints-empty">
                        <div className="hero-prints-empty-content">
                            <MdPhotoSizeSelectLarge size={32} color="#d1d5db" />
                            <p>Nenhum background</p>
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => document.getElementById('prints-bg-upload')?.click()}
                            >
                                <FiUpload size={14} />
                                Upload
                            </button>
                        </div>
                    </div>
                )}

                <input
                    id="prints-bg-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, setPrintsBackground)}
                    className="hidden-input"
                />
            </div>

            {/* EDITOR DE IMAGEM */}
            <ImageEditor
                isOpen={editorState.isOpen}
                imageSrc={editorState.imageSrc}
                fileName={editorState.fileName}
                mimeType={editorState.mimeType}
                onCancel={handleCloseEditor}
                onApply={handleApplyEditor}
            />
        </>
    );
}

export default PrintsBackgroundSection;