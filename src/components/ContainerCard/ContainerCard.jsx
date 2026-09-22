import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import HighlightWrapper from "../HighlightWrapper/HighlightWrapper";

import EditedImage from "../EditedImage/EditedImage";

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
    highlightedFields = {},
}) {
    const [isHovered, setIsHovered] = useState(false);
    const [hoveredImage, setHoveredImage] = useState(null);

    const {
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: container.id,
        data: {
            type: "container",
            container: container,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1000 : 1,
    };

    const getContainerClass = (type) => {
        switch (type) {
            case "half":
                return "container-half";

            case "wide":
                return "container-wide";

            case "third":
                return "container-third";

            case "full":
                return "container-full";

            default:
                return "container-half";
        }
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case "half":
                return "HALF (1/2)";

            case "wide":
                return "WIDE (16:9)";

            case "third":
                return "THIRD (1/3)";

            case "full":
                return "FULL";

            default:
                return "HALF";
        }
    };

    const handleCaptionChange = (
        imageIndex,
        value
    ) => {
        if (onCaptionChange) {
            onCaptionChange(
                container.id,
                imageIndex,
                value
            );
        }
    };

    const containerHighlightKey =
        `container:${container.id}`;

    return (
        <div
            ref={setNodeRef}
            style={style}
        >
            <HighlightWrapper
                highlight={
                    highlightedFields[
                        containerHighlightKey
                    ]
                }
            >
                <div
                    className={`container-card ${getContainerClass(
                        container.type
                    )} ${
                        isDragging
                            ? "dragging"
                            : ""
                    }`}
                    onMouseEnter={() =>
                        setIsHovered(true)
                    }
                    onMouseLeave={() =>
                        setIsHovered(false)
                    }
                >
                    <div className="container-header">
                        <div className="container-header-left">
                            <span className="container-type-badge">
                                {getTypeLabel(
                                    container.type
                                )}{" "}
                                ·{" "}
                                {container.images
                                    ?.length ||
                                    0}{" "}
                                imagens
                            </span>

                            {container.title && (
                                <span className="container-title">
                                    {
                                        container.title
                                    }
                                </span>
                            )}
                        </div>

                        <div className="container-actions">
                            <button
                                type="button"
                                className="container-btn-move-up"
                                onClick={() =>
                                    onEdit?.(
                                        "moveUp",
                                        container.id
                                    )
                                }
                                title="Mover container para cima"
                            >
                                ↑
                            </button>

                            <button
                                type="button"
                                className="container-btn-move-down"
                                onClick={() =>
                                    onEdit?.(
                                        "moveDown",
                                        container.id
                                    )
                                }
                                title="Mover container para baixo"
                            >
                                ↓
                            </button>

                            <button
                                type="button"
                                className="container-btn-edit"
                                onClick={() =>
                                    onEdit?.(
                                        "edit",
                                        container
                                    )
                                }
                                title="Editar container"
                            >
                                ✎
                            </button>

                            <button
                                type="button"
                                className="container-btn-remove"
                                onClick={() =>
                                    onRemove?.(
                                        container.id
                                    )
                                }
                                title="Remover container"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    <div
                        className={`container-images container-images--${
                            container.type ||
                            "half"
                        }`}
                    >
                        {container.images?.map(
                            (img, index) => {
                                const isHero =
                                    heroImageId ===
                                    img.id;

                                const isHoveredImage =
                                    hoveredImage ===
                                    index;

                                const isDraggingImage =
                                    activeId ===
                                    img.id;

                                const imageHighlightKey =
                                    `img:${img.id}`;

                                return (
                                    <HighlightWrapper
                                        key={img.id}
                                        highlight={
                                            highlightedFields[
                                                imageHighlightKey
                                            ]
                                        }
                                    >
                                        <ImageItem
                                            id={img.id}
                                            index={
                                                index
                                            }
                                            containerId={
                                                container.id
                                            }
                                            image={
                                                img
                                            }
                                            isHero={
                                                isHero
                                            }
                                            isHovered={
                                                isHoveredImage
                                            }
                                            isDragging={
                                                isDraggingImage
                                            }
                                            onSelectHero={
                                                onSelectHero
                                            }
                                            onImageMoveUp={
                                                onImageMoveUp
                                            }
                                            onImageMoveDown={
                                                onImageMoveDown
                                            }
                                            containerImageLength={
                                                container
                                                    .images
                                                    .length
                                            }
                                            containerIdProp={
                                                container.id
                                            }
                                            onReorderImages={
                                                onReorderImages
                                            }
                                            handleCaptionChange={
                                                handleCaptionChange
                                            }
                                            setHoveredImage={
                                                setHoveredImage
                                            }
                                        />
                                    </HighlightWrapper>
                                );
                            }
                        )}
                    </div>
                </div>
            </HighlightWrapper>
        </div>
    );
}

// ============================================================
// IMAGE ITEM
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
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging:
            isImageDragging,
    } = useSortable({
        id: id,
        data: {
            type: "image",
            containerId: containerId,
            index: index,
        },
    });

    const style = {
        transform: CSS.Transform.toString(
            transform
        ),
        transition,
        opacity: isImageDragging
            ? 0.5
            : 1,
        zIndex: isImageDragging
            ? 1000
            : 1,
    };

    const inputValue =
        image.caption || "";

    // ============================================================
    // URL DA IMAGEM
    // ============================================================

    const getImageUrl = () => {
        if (image.editPreviewUrl) {
            return image.editPreviewUrl;
        }

        const imagePath =
            image.image ||
            image.url;

        if (!imagePath) {
            return "/placeholder-image.png";
        }

        if (
            imagePath.startsWith(
                "http://"
            ) ||
            imagePath.startsWith(
                "https://"
            ) ||
            imagePath.startsWith(
                "data:"
            )
        ) {
            return imagePath;
        }

        return `http://localhost:8080${imagePath}`;
    };

    // ============================================================
    // EDIT PARAMS (apenas para passar ao EditedImage)
    // ============================================================

    const getEditParams = () => {
        let params =
            image.editParams;

        if (!params) {
            return null;
        }

        if (
            typeof params ===
            "string"
        ) {
            try {
                params =
                    JSON.parse(params);
            } catch (error) {
                console.warn(
                    "Não foi possível interpretar editParams:",
                    error
                );

                return null;
            }
        }

        if (
            typeof params !==
            "object"
        ) {
            return null;
        }

        return params;
    };

    const editParams =
        getEditParams();

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`container-image-item ${
                isImageDragging
                    ? "dragging-image"
                    : ""
            }`}
            onMouseEnter={() =>
                setHoveredImage(index)
            }
            onMouseLeave={() =>
                setHoveredImage(null)
            }
        >
            <div className="container-image-wrapper">
                <EditedImage
                    src={getImageUrl()}
                    alt={
                        image.caption ||
                        image.title ||
                        `Imagem ${
                            index + 1
                        }`
                    }
                    editParams={editParams}
                />

                <div
                    className={`container-image-overlay ${
                        isHovered
                            ? "visible"
                            : ""
                    }`}
                >
                    <div className="container-image-actions">
                        <div
                            className="container-image-drag-handle"
                            {...attributes}
                            {...listeners}
                            title="Arrastar para reordenar"
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                            >
                                <circle
                                    cx="9"
                                    cy="5"
                                    r="1.5"
                                />
                                <circle
                                    cx="9"
                                    cy="12"
                                    r="1.5"
                                />
                                <circle
                                    cx="9"
                                    cy="19"
                                    r="1.5"
                                />
                                <circle
                                    cx="15"
                                    cy="5"
                                    r="1.5"
                                />
                                <circle
                                    cx="15"
                                    cy="12"
                                    r="1.5"
                                />
                                <circle
                                    cx="15"
                                    cy="19"
                                    r="1.5"
                                />
                            </svg>
                        </div>

                        {onSelectHero && (
                            <button
                                type="button"
                                className={`container-image-btn-hero ${
                                    isHero
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() =>
                                    onSelectHero(
                                        id
                                    )
                                }
                                title={
                                    isHero
                                        ? "Remover como Hero"
                                        : "Definir como Hero"
                                }
                            >
                                {isHero
                                    ? "★"
                                    : "☆"}
                            </button>
                        )}

                        {index >
                            0 &&
                            onImageMoveUp && (
                                <button
                                    type="button"
                                    className="container-image-btn-move"
                                    onClick={() =>
                                        onImageMoveUp(
                                            containerIdProp,
                                            index
                                        )
                                    }
                                    title="Mover para cima"
                                >
                                    ↑
                                </button>
                            )}

                        {index <
                            containerImageLength -
                                1 &&
                            onImageMoveDown && (
                                <button
                                    type="button"
                                    className="container-image-btn-move"
                                    onClick={() =>
                                        onImageMoveDown(
                                            containerIdProp,
                                            index
                                        )
                                    }
                                    title="Mover para baixo"
                                >
                                    ↓
                                </button>
                            )}
                    </div>
                </div>

                <span className="container-image-number">
                    #{index + 1}
                </span>

                {isHero && (
                    <span className="container-image-hero-badge">
                        ★ HERO
                    </span>
                )}
            </div>

            <div className="container-image-caption">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) =>
                        handleCaptionChange(
                            index,
                            e.target.value
                        )
                    }
                    placeholder="Adicionar descrição da imagem..."
                    className="container-image-caption-input"
                />
            </div>
        </div>
    );
}

export default ContainerCard;