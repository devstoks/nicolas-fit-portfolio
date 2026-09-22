import { useRef, useState } from "react";
import {
    FiPlus, FiX, FiRefreshCw, FiTrash2,
    FiChevronUp, FiChevronDown, FiEdit2
} from "react-icons/fi";
import { uploadFile } from "../../../../services/api";
import ImageEditor from "../../../../components/ImageEditor/ImageEditor";

function PrintsContainersSection({ containers, setContainers }) {
    const lastContainerRef = useRef(null);

    // ============================================================
    // ESTADO DO EDITOR
    // ============================================================
    const [editorState, setEditorState] = useState({
        isOpen: false,
        containerId: null,
        imageId: null,
        imageSrc: "",
        fileName: "",
        mimeType: "image/jpeg",
    });

    const getMaxImages = (type) => {
        switch (type) {
            case 'half': return 2;
            case 'wide': return 1;
            case 'third': return 3;
            case 'full': return 1;
            default: return 2;
        }
    };

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http://') || url.startsWith('https://')) return url;
        if (url.startsWith('/')) return `http://localhost:8080${url}`;
        return url;
    };

    // ============================================================
    // ABRIR EDITOR
    // ============================================================
    const handleOpenEditor = (containerId, imageId, currentUrl) => {
        if (!currentUrl) return;

        const imageUrl = getImageUrl(currentUrl);

        let mimeType = "image/jpeg";
        if (imageUrl.match(/\.(png)(\?|$)/i)) mimeType = "image/png";
        else if (imageUrl.match(/\.(gif)(\?|$)/i)) mimeType = "image/gif";
        else if (imageUrl.match(/\.(webp)(\?|$)/i)) mimeType = "image/webp";

        const ext = mimeType.split("/")[1] || "jpg";

        setEditorState({
            isOpen: true,
            containerId,
            imageId,
            imageSrc: imageUrl,
            fileName: `print-${imageId}.${ext}`,
            mimeType,
        });
    };

    const handleCloseEditor = () => {
        setEditorState({
            isOpen: false,
            containerId: null,
            imageId: null,
            imageSrc: "",
            fileName: "",
            mimeType: "image/jpeg",
        });
    };

    // ============================================================
    // APLICAR EDIÇÃO → upload + substitui imagem
    // ============================================================
    const handleApplyEditor = async ({ file }) => {
        const { containerId, imageId } = editorState;
        if (!containerId || !imageId) return;

        try {
            const url = await uploadFile(file);

            setContainers((prev) =>
                prev.map((c) =>
                    c.id === containerId
                        ? {
                            ...c,
                            images: c.images.map((img) =>
                                img.id === imageId
                                    ? { ...img, url, title: file.name }
                                    : img
                            ),
                        }
                        : c
                )
            );
        } catch (err) {
            console.error("Falha ao enviar imagem editada:", err);
            alert("Não foi possível salvar a imagem editada.");
        } finally {
            handleCloseEditor();
        }
    };

    // ============================================================
    // CONTAINERS
    // ============================================================
    const handleAddContainer = () => {
        const newContainer = {
            id: `container-${Date.now()}`,
            type: "half",
            images: []
        };
        setContainers(prev => [...prev, newContainer]);

        setTimeout(() => {
            if (lastContainerRef.current) {
                lastContainerRef.current.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
        }, 100);
    };

    const handleRemoveContainer = (containerId) => {
        setContainers(prev => prev.filter(c => c.id !== containerId));
    };

    const handleContainerTypeChange = (containerId, type) => {
        setContainers(prev =>
            prev.map(c => {
                if (c.id === containerId) {
                    const maxImages = getMaxImages(type);
                    const images = c.images.slice(0, maxImages);
                    return { ...c, type, images };
                }
                return c;
            })
        );
    };

    const handleMoveContainer = (containerId, direction) => {
        setContainers(prev => {
            const index = prev.findIndex(c => c.id === containerId);
            if (index === -1) return prev;

            const newIndex = direction === "up" ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= prev.length) return prev;

            const newContainers = [...prev];
            const [moved] = newContainers.splice(index, 1);
            newContainers.splice(newIndex, 0, moved);
            return newContainers;
        });
    };

    // ============================================================
    // IMAGENS
    // ============================================================
    const handleAddImageToContainer = (containerId) => {
        const container = containers.find(c => c.id === containerId);
        if (!container) return;

        const maxImages = getMaxImages(container.type);
        if (container.images.length >= maxImages) return;

        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const url = await uploadFile(file);
                setContainers(prev =>
                    prev.map(c =>
                        c.id === containerId
                            ? {
                                ...c,
                                images: [
                                    ...c.images,
                                    {
                                        id: `img-${Date.now()}`,
                                        url,
                                        title: file.name,
                                        caption: "",
                                    }
                                ]
                            }
                            : c
                    )
                );
            } catch (err) {
                console.error("Falha no upload:", err);
            }
        };
        input.click();
    };

    const handleReplaceContainerImage = (containerId, imageId) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const url = await uploadFile(file);
                setContainers(prev =>
                    prev.map(c =>
                        c.id === containerId
                            ? {
                                ...c,
                                images: c.images.map(img =>
                                    img.id === imageId
                                        ? { ...img, url, title: file.name }
                                        : img
                                )
                            }
                            : c
                    )
                );
            } catch (err) {
                console.error("Falha no upload:", err);
            }
        };
        input.click();
    };

    const handleRemoveImageFromContainer = (containerId, imageId) => {
        setContainers(prev =>
            prev.map(c =>
                c.id === containerId
                    ? { ...c, images: c.images.filter(img => img.id !== imageId) }
                    : c
            )
        );
    };

    const handleImageCaptionChange = (containerId, imageId, caption) => {
        setContainers(prev =>
            prev.map(c =>
                c.id === containerId
                    ? {
                        ...c,
                        images: c.images.map(img =>
                            img.id === imageId ? { ...img, caption } : img
                        )
                    }
                    : c
            )
        );
    };

    // ============================================================
    // RENDER
    // ============================================================
    return (
        <>
            <div className="personalization-gallery-block">
                <div className="gallery-block-header">
                    <div className="gallery-block-title">
                        <span className="gallery-block-count">
                            {containers.length} {containers.length === 1 ? 'container' : 'containers'}
                        </span>
                    </div>
                    <button
                        type="button"
                        className="btn-add-container"
                        onClick={handleAddContainer}
                    >
                        <FiPlus size={16} />
                        Adicionar Container
                    </button>
                </div>

                <div className="prints-containers-list">
                    {containers.map((container, index) => {
                        const maxImages = getMaxImages(container.type);
                        const isFull = container.images.length >= maxImages;
                        const isLast = index === containers.length - 1;
                        const isFirst = index === 0;

                        return (
                            <div
                                key={container.id}
                                className="prints-container-card"
                                ref={isLast ? lastContainerRef : null}
                            >
                                {/* HEADER DO CONTAINER */}
                                <div className="prints-container-card-header">
                                    <div className="prints-container-card-title">
                                        <select
                                            value={container.type}
                                            onChange={(e) => handleContainerTypeChange(container.id, e.target.value)}
                                            className="prints-container-type-select"
                                        >
                                            <option value="half">Half (1/2)</option>
                                            <option value="wide">Wide (16:9)</option>
                                            <option value="third">Third (1/3)</option>
                                            <option value="full">Full</option>
                                        </select>
                                        <span className="prints-container-separator">·</span>
                                        <span className="prints-container-count">
                                            {container.images.length} {container.images.length === 1 ? 'IMAGEM' : 'IMAGENS'}
                                        </span>
                                    </div>

                                    <div className="prints-container-actions">
                                        <button
                                            type="button"
                                            className="prints-icon-btn"
                                            onClick={() => handleMoveContainer(container.id, "up")}
                                            disabled={isFirst}
                                            title="Mover para cima"
                                        >
                                            <FiChevronUp size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            className="prints-icon-btn"
                                            onClick={() => handleMoveContainer(container.id, "down")}
                                            disabled={isLast}
                                            title="Mover para baixo"
                                        >
                                            <FiChevronDown size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            className="prints-icon-btn prints-icon-btn--danger"
                                            onClick={() => handleRemoveContainer(container.id)}
                                            title="Remover container"
                                        >
                                            <FiX size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* IMAGENS DO CONTAINER */}
                                <div className={`prints-container-images prints-container-images--${container.type}`}>
                                    {container.images.map((img, imgIndex) => (
                                        <div key={img.id} className="prints-image-card">
                                            <div className="prints-image-preview">
                                                {img.url ? (
                                                    <img src={getImageUrl(img.url)} alt={img.title} />
                                                ) : (
                                                    <div className="prints-image-empty">Sem imagem</div>
                                                )}

                                                <span className="prints-image-index-badge">
                                                    #{imgIndex + 1}
                                                </span>

                                                <div className="prints-image-actions">
                                                    <button
                                                        type="button"
                                                        className="prints-image-action-btn"
                                                        onClick={() => handleOpenEditor(container.id, img.id, img.url)}
                                                        title="Editar imagem"
                                                    >
                                                        <FiEdit2 size={14} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="prints-image-action-btn"
                                                        onClick={() => handleReplaceContainerImage(container.id, img.id)}
                                                        title="Reupar imagem"
                                                    >
                                                        <FiRefreshCw size={14} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="prints-image-action-btn prints-image-action-btn--danger"
                                                        onClick={() => handleRemoveImageFromContainer(container.id, img.id)}
                                                        title="Remover imagem"
                                                    >
                                                        <FiTrash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="prints-image-info">
                                                <input
                                                    type="text"
                                                    value={img.caption || ""}
                                                    onChange={(e) => handleImageCaptionChange(container.id, img.id, e.target.value)}
                                                    placeholder="Descrição"
                                                    className="prints-image-input"
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    {!isFull && (
                                        <button
                                            type="button"
                                            className="prints-image-add"
                                            onClick={() => handleAddImageToContainer(container.id)}
                                        >
                                            <FiPlus size={24} />
                                            <span>Adicionar imagem</span>
                                            <small>{container.images.length} / {maxImages}</small>
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {containers.length === 0 && (
                        <div className="prints-empty-state">
                            <p>Nenhum container ainda.</p>
                            <button
                                type="button"
                                className="btn-add-container"
                                onClick={handleAddContainer}
                            >
                                <FiPlus size={16} />
                                Adicionar primeiro container
                            </button>
                        </div>
                    )}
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

export default PrintsContainersSection;