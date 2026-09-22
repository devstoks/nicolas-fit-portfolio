import { useState } from "react";
import { FiUpload, FiTrash2, FiEdit2 } from "react-icons/fi";
import { MdPhotoSizeSelectLarge } from "react-icons/md";
import { uploadFile } from "../../../../services/api";
import ImageEditor from "../../../../components/ImageEditor/ImageEditor";

function HomeTab({ baseUrl, homeBackground, setHomeBackground }) {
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
        if (!homeBackground) return;

        const imageUrl = getImageUrl(homeBackground);

        let mimeType = "image/jpeg";
        if (imageUrl.match(/\.(png)(\?|$)/i)) mimeType = "image/png";
        else if (imageUrl.match(/\.(gif)(\?|$)/i)) mimeType = "image/gif";
        else if (imageUrl.match(/\.(webp)(\?|$)/i)) mimeType = "image/webp";

        const ext = mimeType.split("/")[1] || "jpg";

        setEditorState({
            isOpen: true,
            imageSrc: imageUrl,
            fileName: `home-bg.${ext}`,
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
            setHomeBackground(url);
        } catch (err) {
            console.error("Falha ao enviar imagem editada:", err);
            alert("Não foi possível salvar a imagem editada.");
        } finally {
            handleCloseEditor();
        }
    };

    return (
        <>
            <div className="personalization-main">
                

                <div className="personalization-config">
                    <div className="config-content">
                        <div className="control-group">
                            <label>Background da Home</label>
                            <div className="image-preview-small">
                                {homeBackground ? (
                                    <img src={getImageUrl(homeBackground)} alt="Home Background" />
                                ) : (
                                    <div className="empty-preview">
                                        <MdPhotoSizeSelectLarge size={32} color="#d1d5db" />
                                        <span>Nenhum background</span>
                                    </div>
                                )}
                            </div>
                            <div className="image-actions">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => document.getElementById('home-bg-upload')?.click()}
                                >
                                    <FiUpload size={14} />
                                    Upload
                                </button>
                                {homeBackground && (
                                    <>
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={handleOpenEditor}
                                            title="Editar imagem"
                                        >
                                            <FiEdit2 size={14} />
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-danger"
                                            onClick={() => setHomeBackground("")}
                                        >
                                            <FiTrash2 size={14} />
                                            Remover
                                        </button>
                                    </>
                                )}
                            </div>
                            <input
                                id="home-bg-upload"
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(e, setHomeBackground)}
                                className="hidden-input"
                            />
                        </div>
                    </div>
                </div>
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

export default HomeTab;