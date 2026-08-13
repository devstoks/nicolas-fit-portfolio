import { useRef } from "react";
import { uploadFile } from "../../services/api";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import ImageCard from "../ImageCards/ImageCards";
import UploadCard from "../UploadsCards/UploadsCards";
import "./GalleryGrid.css";

function GalleryGrid({ 
    galleryImages, 
    heroIndex,
    onAddImage, 
    onRemoveImage, 
    onMoveImage,
    onSelectHero 
}) {
    const fileInputRef = useRef(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // 5px de movimento para ativar o drag
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const url = await uploadFile(file);
            onAddImage(url);
        } catch (err) {
            console.error("Falha ao enviar imagem:", err);
        }

        event.target.value = "";
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            const oldIndex = galleryImages.findIndex((_, index) => index === active.id);
            const newIndex = galleryImages.findIndex((_, index) => index === over?.id);

            if (oldIndex !== -1 && newIndex !== -1) {
                // Usar a função de movimentação existente
                onMoveImage(oldIndex, newIndex - oldIndex);
            }
        }
    };

    // Criar IDs únicos para cada item
    const items = galleryImages.map((_, index) => index);

    return (
        <div className="gallery-section">
            <div className="gallery-header">
                <h2>Galeria</h2>
                <span className="gallery-count">{galleryImages.length} imagens</span>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={items}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="gallery-grid">
                        {galleryImages.map((url, index) => (
                            <ImageCard
                                key={index}
                                id={index}
                                url={url}
                                index={index}
                                total={galleryImages.length}
                                isHero={heroIndex === index}
                                onRemove={() => onRemoveImage(index)}
                                onMoveUp={() => onMoveImage(index, -1)}
                                onMoveDown={() => onMoveImage(index, 1)}
                                onSelectHero={onSelectHero}
                            />
                        ))}

                        <UploadCard onClick={handleUploadClick} />
                    </div>
                </SortableContext>
            </DndContext>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden-input"
                multiple
            />
        </div>
    );
}

export default GalleryGrid;