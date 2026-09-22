import { useState } from "react";
import { FiUpload, FiRefreshCw, FiTrash2, FiMonitor, FiSmartphone, FiEdit2 } from "react-icons/fi";
import { MdPhotoSizeSelectLarge } from "react-icons/md";
import { uploadFile } from "../../../../services/api";
import ImageEditor from "../../../../components/ImageEditor/ImageEditor";

function PrintsHeroSection({
    printsHeroDesktop,
    setPrintsHeroDesktop,
    printsHeroMobile,
    setPrintsHeroMobile,
}) {
    // ============================================================
    // ESTADO DO EDITOR
    // ============================================================
    const [editorState, setEditorState] = useState({
        isOpen: false,
        target: null, // "desktop" | "mobile"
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

    const handleRemoveHeroDesktop = () => {
        if (window.confirm('Remover o Hero (desktop)?')) {
            setPrintsHeroDesktop('');
        }
    };

    const handleRemoveHeroMobile = () => {
        if (window.confirm('Remover o Hero (mobile)?')) {
            setPrintsHeroMobile('');
        }
    };

    // ============================================================
    // ABRIR EDITOR
    // ============================================================
    const handleOpenEditor = (target, currentUrl) => {
        if (!currentUrl) return;

        const imageUrl = getImageUrl(currentUrl);

        let mimeType = "image/jpeg";
        if (imageUrl.match(/\.(png)(\?|$)/i)) mimeType = "image/png";
        else if (imageUrl.match(/\.(gif)(\?|$)/i)) mimeType = "image/gif";
        else if (imageUrl.match(/\.(webp)(\?|$)/i)) mimeType = "image/webp";

        const ext = mimeType.split("/")[1] || "jpg";

        setEditorState({
            isOpen: true,
            target,
            imageSrc: imageUrl,
            fileName: `hero-${target}.${ext}`,
            mimeType,
        });
    };

    const handleCloseEditor = () => {
        setEditorState({
            isOpen: false,
            target: null,
            imageSrc: "",
            fileName: "",
            mimeType: "image/jpeg",
        });
    };

    // ============================================================
    // APLICAR EDIÇÃO → faz upload do blob gerado
    // ============================================================
    const handleApplyEditor = async ({ file }) => {
        const { target } = editorState;
        if (!target) return;

        try {
            const url = await uploadFile(file);

            if (target === "desktop") {
                setPrintsHeroDesktop(url);
            } else if (target === "mobile") {
                setPrintsHeroMobile(url);
            }
        } catch (err) {
            console.error("Falha ao enviar imagem editada:", err);
            alert("Não foi possível salvar a imagem editada.");
        } finally {
            handleCloseEditor();
        }
    };

    return (
        <>
            {/* HERO DESKTOP */}
            <div className="control-group">
                <label>
                    <FiMonitor size={14} style={{ marginRight: '4px' }} />
                    Hero (Desktop)
                </label>

                <div className="hero-size-hint">
                    <strong>2560 × 1080 px</strong>
                    <span>Proporção 21:9 · PNG ou JPG · RGB</span>
                    <span className="hero-size-hint-warning">
                        Conteúdo principal centralizado (laterais podem ser cortadas)
                    </span>
                </div>

                {printsHeroDesktop ? (
                    <div className="hero-prints-preview">
                        <div className="hero-prints-image-wrapper">
                            <img
                                src={getImageUrl(printsHeroDesktop)}
                                alt="Hero Desktop"
                                className="hero-prints-image"
                            />
                            <div className="hero-prints-badge">
                                <FiMonitor size={11} style={{ marginRight: '3px' }} />
                                DESKTOP
                            </div>
                        </div>
                        <div className="hero-prints-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => document.getElementById('prints-hero-desktop-upload')?.click()}
                            >
                                <FiRefreshCw size={12} />
                                Reupar
                            </button>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => handleOpenEditor("desktop", printsHeroDesktop)}
                                title="Editar imagem"
                            >
                                <FiEdit2 size={12} />
                                Editar
                            </button>
                            <button
                                type="button"
                                className="btn-danger"
                                onClick={handleRemoveHeroDesktop}
                            >
                                <FiTrash2 size={12} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="hero-prints-empty">
                        <div className="hero-prints-empty-content">
                            <MdPhotoSizeSelectLarge size={32} color="#d1d5db" />
                            <p>Nenhuma imagem</p>
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => document.getElementById('prints-hero-desktop-upload')?.click()}
                            >
                                <FiUpload size={14} />
                                Upload
                            </button>
                        </div>
                    </div>
                )}

                <input
                    id="prints-hero-desktop-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, setPrintsHeroDesktop)}
                    className="hidden-input"
                />
            </div>

            {/* HERO MOBILE */}
            <div className="control-group">
                <label>
                    <FiSmartphone size={14} style={{ marginRight: '4px' }} />
                    Hero (Mobile)
                </label>

                <div className="hero-size-hint">
                    <strong>1080 × 1350 px</strong>
                    <span>Proporção 4:5 · PNG ou JPG · RGB</span>
                    <span className="hero-size-hint-warning">
                        Conteúdo principal centralizado
                    </span>
                </div>

                {printsHeroMobile ? (
                    <div className="hero-prints-preview">
                        <div className="hero-prints-image-wrapper">
                            <img
                                src={getImageUrl(printsHeroMobile)}
                                alt="Hero Mobile"
                                className="hero-prints-image"
                            />
                            <div className="hero-prints-badge">
                                <FiSmartphone size={11} style={{ marginRight: '3px' }} />
                                MOBILE
                            </div>
                        </div>
                        <div className="hero-prints-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => document.getElementById('prints-hero-mobile-upload')?.click()}
                            >
                                <FiRefreshCw size={12} />
                                Reupar
                            </button>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => handleOpenEditor("mobile", printsHeroMobile)}
                                title="Editar imagem"
                            >
                                <FiEdit2 size={12} />
                                Editar
                            </button>
                            <button
                                type="button"
                                className="btn-danger"
                                onClick={handleRemoveHeroMobile}
                            >
                                <FiTrash2 size={12} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="hero-prints-empty">
                        <div className="hero-prints-empty-content">
                            <MdPhotoSizeSelectLarge size={32} color="#d1d5db" />
                            <p>Nenhuma imagem</p>
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => document.getElementById('prints-hero-mobile-upload')?.click()}
                            >
                                <FiUpload size={14} />
                                Upload
                            </button>
                        </div>
                    </div>
                )}

                <input
                    id="prints-hero-mobile-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, setPrintsHeroMobile)}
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

export default PrintsHeroSection;