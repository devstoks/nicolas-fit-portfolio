import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import "./ContainerCard.css";

function ContainerCard({
    container,
    onRemove,
    onEdit,
    onImageMoveUp,
    onImageMoveDown,
    onSelectHero,
    heroImageId,
    onReorderImages,
    onCaptionChange,
    imageItems = [],
    activeId = null,
}) {
    const [isHovered, setIsHovered] = useState(false);
    const [hoveredImage, setHoveredImage] = useState(null);

    // ============================================================
    // DRAG DO CONTAINER
    // ============================================================
    const {
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: container.id,
        data: {
            type: 'container',
            container: container
        }
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1000 : 1,
    };

    const getContainerClass = (type) => {
        switch (type) {
            case 'half': return 'container-half';
            case 'wide': return 'container-wide';
            case 'third': return 'container-third';
            case 'full': return 'container-full';
            default: return 'container-half';
        }
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case 'half': return 'HALF (1/2)';
            case 'wide': return 'WIDE (16:9)';
            case 'third': return 'THIRD (1/3)';
            case 'full': return 'FULL';
            default: return 'HALF';
        }
    };

    const handleCaptionChange = (imageIndex, value) => {
        if (onCaptionChange) {
            onCaptionChange(container.id, imageIndex, value);
        }
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`container-card ${getContainerClass(container.type)} ${isDragging ? 'dragging' : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="container-header">
                <div className="container-header-left">
                    <span className="container-type-badge">
                        {getTypeLabel(container.type)} · {container.images?.length || 0} imagens
                    </span>
                    {container.title && (
                        <span className="container-title">{container.title}</span>
                    )}
                </div>
                <div className="container-actions">
                    <button
                        type="button"
                        className="container-btn-move-up"
                        onClick={() => onEdit?.('moveUp', container.id)}
                        title="Mover container para cima"
                    >
                        ↑
                    </button>
                    <button
                        type="button"
                        className="container-btn-move-down"
                        onClick={() => onEdit?.('moveDown', container.id)}
                        title="Mover container para baixo"
                    >
                        ↓
                    </button>
                    <button
                        type="button"
                        className="container-btn-edit"
                        onClick={() => onEdit?.('edit', container)}
                        title="Editar container"
                    >
                        ✎
                    </button>
                    <button
                        type="button"
                        className="container-btn-remove"
                        onClick={() => onRemove?.(container.id)}
                        title="Remover container"
                    >
                        ✕
                    </button>
                </div>
            </div>

            <div className={`container-images container-images--${container.type || 'half'}`}>
                {container.images?.map((img, index) => {
                    const isHero = heroImageId === img.id;
                    const isHoveredImage = hoveredImage === index;
                    const isDraggingImage = activeId === img.id;

                    return (
                        <ImageItem
                            key={img.id}
                            id={img.id}
                            index={index}
                            containerId={container.id}
                            image={img}
                            isHero={isHero}
                            isHovered={isHoveredImage}
                            isDragging={isDraggingImage}
                            onSelectHero={onSelectHero}
                            onImageMoveUp={onImageMoveUp}
                            onImageMoveDown={onImageMoveDown}
                            containerImageLength={container.images.length}
                            containerIdProp={container.id}
                            onReorderImages={onReorderImages}
                            handleCaptionChange={handleCaptionChange}
                            setHoveredImage={setHoveredImage}
                        />
                    );
                })}
            </div>
        </div>
    );
}

// ============================================================
// COMPONENTE IMAGE ITEM SEPARADO (com useSortable)
// ============================================================
function ImageItem({
    id,
    index,
    containerId,
    image,
    isHero,
    isHovered,
    isDragging,
    onSelectHero,
    onImageMoveUp,
    onImageMoveDown,
    containerImageLength,
    containerIdProp,
    setHoveredImage,
    handleCaptionChange,
}) {
    // ============================================================
    // DRAG DA IMAGEM
    // ============================================================
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging: isImageDragging,
    } = useSortable({
        id: id,
        data: {
            type: 'image',
            containerId: containerId,
            index: index,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isImageDragging ? 0.5 : 1,
        zIndex: isImageDragging ? 1000 : 1,
    };

    // ============================================================
    // VALOR DO INPUT - USA APENAS CAPTION
    // ============================================================
    const inputValue = image.caption || "";

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`container-image-item ${isImageDragging ? 'dragging-image' : ''}`}
            onMouseEnter={() => setHoveredImage(index)}
            onMouseLeave={() => setHoveredImage(null)}
        >
            <div className="container-image-wrapper">
                <img
                    src={`http://localhost:8080${image.image}`}
                    alt={image.caption || image.title || `Imagem ${index + 1}`}
                    className="container-image"
                    onError={(e) => {
                        e.target.src = '/placeholder-image.png';
                    }}
                />

                <div className={`container-image-overlay ${isHovered ? 'visible' : ''}`}>
                    <div className="container-image-actions">
                        <div
                            className="container-image-drag-handle"
                            {...attributes}
                            {...listeners}
                            title="Arrastar para reordenar"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="9" cy="5" r="1.5" />
                                <circle cx="9" cy="12" r="1.5" />
                                <circle cx="9" cy="19" r="1.5" />
                                <circle cx="15" cy="5" r="1.5" />
                                <circle cx="15" cy="12" r="1.5" />
                                <circle cx="15" cy="19" r="1.5" />
                            </svg>
                        </div>

                        {onSelectHero && (
                            <button
                                type="button"
                                className={`container-image-btn-hero ${isHero ? 'active' : ''}`}
                                onClick={() => onSelectHero(id)}
                                title={isHero ? "Remover como Hero" : "Definir como Hero"}
                            >
                                {isHero ? '★' : '☆'}
                            </button>
                        )}

                        {index > 0 && onImageMoveUp && (
                            <button
                                type="button"
                                className="container-image-btn-move"
                                onClick={() => onImageMoveUp(containerIdProp, index)}
                                title="Mover para cima"
                            >
                                ↑
                            </button>
                        )}

                        {index < containerImageLength - 1 && onImageMoveDown && (
                            <button
                                type="button"
                                className="container-image-btn-move"
                                onClick={() => onImageMoveDown(containerIdProp, index)}
                                title="Mover para baixo"
                            >
                                ↓
                            </button>
                        )}
                    </div>
                </div>

                <span className="container-image-number">#{index + 1}</span>
                {isHero && <span className="container-image-hero-badge">★ HERO</span>}
            </div>

            <div className="container-image-caption">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => handleCaptionChange(index, e.target.value)}
                    placeholder="Adicionar descrição da imagem..."
                    className="container-image-caption-input"
                />
            </div>
        </div>
    );
}

export default ContainerCard;