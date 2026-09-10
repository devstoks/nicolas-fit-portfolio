import { useState } from "react";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    arrayMove,
} from "@dnd-kit/sortable";
import ContainerCard from "../ContainerCard/ContainerCard";
import UploadModal from "../UploadModal/UploadModal";
import "./GalleryGrid.css";

function GalleryGrid({
    containers = [],
    onAddContainer,
    onRemoveContainer,
    onEditContainer,
    onImageMoveUp,
    onImageMoveDown,
    onSelectHero,
    heroImageId = null,
    onReorderContainers,
    onReorderImages,
    onCaptionChange, // NOVO: callback para mudar caption
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingContainer, setEditingContainer] = useState(null);
    const [activeId, setActiveId] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // ============================================================
    // HANDLE DRAG START
    // ============================================================
    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    // ============================================================
    // HANDLE DRAG END
    // ============================================================
    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over || active.id === over.id) return;

        // ============================================================
        // DRAG DE IMAGEM DENTRO DO CONTAINER
        // ============================================================
        if (active.data?.current?.type === 'image' && over.data?.current?.type === 'image') {
            const containerId = active.data.current.containerId;
            const oldIndex = active.data.current.index;
            const newIndex = over.data.current.index;

            if (oldIndex !== newIndex && typeof onReorderImages === 'function') {
                onReorderImages(containerId, oldIndex, newIndex);
            }
            return;
        }

        // ============================================================
        // DRAG DE CONTAINER
        // ============================================================
        if (active.data?.current?.type === 'container' || containers.some(c => c.id === active.id)) {
            const oldIndex = containers.findIndex((container) => container.id === active.id);
            const newIndex = containers.findIndex((container) => container.id === over?.id);

            if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                const newContainers = arrayMove(containers, oldIndex, newIndex);
                if (typeof onReorderContainers === 'function') {
                    onReorderContainers(newContainers);
                }
            }
        }
    };

    // ============================================================
    // MOVER CONTAINER COM SETAS
    // ============================================================
    const handleMoveContainer = (direction, containerId) => {
        const index = containers.findIndex(c => c.id === containerId);
        if (index === -1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= containers.length) return;

        const newContainers = arrayMove(containers, index, newIndex);
        if (typeof onReorderContainers === 'function') {
            onReorderContainers(newContainers);
        }
    };

    // IDs dos containers para o SortableContext
    const containerIds = containers.map(container => container.id);

    // ============================================================
    // GERAR ITENS PARA DRAG DAS IMAGENS
    // ============================================================
    const getImageItems = () => {
        const items = [];
        containers.forEach(container => {
            container.images.forEach((img, index) => {
                items.push({
                    id: img.id,
                    containerId: container.id,
                    index: index,
                });
            });
        });
        return items;
    };

    const imageItems = getImageItems();

    const handleAddContainer = (container) => {
        if (typeof onAddContainer === 'function') {
            onAddContainer(container);
        } else {
            console.warn('onAddContainer não é uma função');
        }
    };

    const handleRemoveContainer = (containerId) => {
        if (typeof onRemoveContainer === 'function') {
            onRemoveContainer(containerId);
        }
    };

    const handleEditContainer = (action, data) => {
        if (action === 'moveUp' || action === 'moveDown') {
            handleMoveContainer(action === 'moveUp' ? 'up' : 'down', data);
        } else if (action === 'edit') {
            setEditingContainer(data);
            setIsModalOpen(true);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingContainer(null);
    };

    // ============================================================
    // FUNÇÃO PARA ATUALIZAR CAPTION DE UMA IMAGEM
    // ============================================================
    const handleCaptionChange = (containerId, imageIndex, caption) => {
        if (typeof onCaptionChange === 'function') {
            onCaptionChange(containerId, imageIndex, caption);
        }
    };

    if (!containers || containers.length === 0) {
        return (
            <div className="gallery-section">
                <div className="gallery-header">
                    <div className="gallery-header-left">
                        <h2>Galeria</h2>
                        <span className="gallery-count">0 containers</span>
                    </div>
                    <button
                        type="button"
                        className="add-image-btn-modern"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 5v14" />
                            <path d="M5 12h14" />
                        </svg>
                        Adicionar Container
                    </button>
                </div>

                <div className="gallery-empty-state">
                    <div className="gallery-empty-icon">📦</div>
                    <h3>Nenhum container ainda</h3>
                    <p>Clique em "Adicionar Container" para criar seu primeiro bloco de imagens</p>
                    <button
                        type="button"
                        className="add-image-btn-modern"
                        onClick={() => setIsModalOpen(true)}
                    >
                        + Criar primeiro container
                    </button>
                </div>

                <UploadModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    onAddContainer={handleAddContainer}
                    editContainer={editingContainer}
                />
            </div>
        );
    }

    return (
        <div className="gallery-section">
            <div className="gallery-header">
                <div className="gallery-header-left">
                    <h2>Galeria</h2>
                    <span className="gallery-count">{containers.length} containers</span>
                </div>
                <button
                    type="button"
                    className="add-image-btn-modern"
                    onClick={() => {
                        setEditingContainer(null);
                        setIsModalOpen(true);
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 5v14" />
                        <path d="M5 12h14" />
                    </svg>
                    Adicionar Container
                </button>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                {/* ============================================================
                    SORTABLE CONTEXT PARA IMAGENS (dentro dos containers)
                ============================================================ */}
                <SortableContext
                    items={imageItems.map(item => item.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {/* ============================================================
                        SORTABLE CONTEXT PARA CONTAINERS
                    ============================================================ */}
                    <SortableContext
                        items={containerIds}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="gallery-grid">
                            {containers.map((container) => (
                                <ContainerCard
                                    key={container.id}
                                    container={container}
                                    onRemove={() => handleRemoveContainer(container.id)}
                                    onEdit={handleEditContainer}
                                    onImageMoveUp={onImageMoveUp}
                                    onImageMoveDown={onImageMoveDown}
                                    onSelectHero={onSelectHero}
                                    heroImageId={heroImageId}
                                    onReorderImages={onReorderImages}
                                    onCaptionChange={handleCaptionChange}
                                    imageItems={imageItems.filter(item => item.containerId === container.id)}
                                    activeId={activeId}
                                />
                            ))}

                            <div
                                className="gallery-add-card"
                                onClick={() => {
                                    setEditingContainer(null);
                                    setIsModalOpen(true);
                                }}
                            >
                                <div className="gallery-add-content">
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 5v14" />
                                        <path d="M5 12h14" />
                                    </svg>
                                    <span>Adicionar Container</span>
                                    <small>Clique para criar um novo bloco</small>
                                </div>
                            </div>
                        </div>
                    </SortableContext>
                </SortableContext>
            </DndContext>

            <UploadModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onAddContainer={handleAddContainer}
                editContainer={editingContainer}
            />
        </div>
    );
}

export default GalleryGrid;