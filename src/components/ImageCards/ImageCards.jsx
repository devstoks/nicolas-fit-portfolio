import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import "./ImageCards.css";

function ImageCard({ 
    id,
    url, 
    index, 
    total, 
    isHero, 
    onRemove, 
    onMoveUp, 
    onMoveDown, 
    onSelectHero,
    layout = "half",
    onLayoutChange,
    caption: initialCaption = "", // NOVO: caption inicial
    onCaptionChange, // NOVO: callback para mudar caption
}) {
    const [caption, setCaption] = useState(initialCaption);
    const [isHovered, setIsHovered] = useState(false);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1000 : 1,
    };

    const layoutOptions = [
        { value: "half", label: "Half", icon: "▐▌" },
        { value: "wide", label: "Wide", icon: "▀" },
        { value: "third", label: "Third", icon: "▐▀▌" },
        { value: "full", label: "Full", icon: "█" },
    ];

    const handleCaptionChange = (e) => {
        const newValue = e.target.value;
        setCaption(newValue);
        if (onCaptionChange) {
            onCaptionChange(index, newValue);
        }
    };

    return (
        <div 
            ref={setNodeRef} 
            style={style}
            className={`image-card ${isHero ? 'is-hero' : ''} ${isDragging ? 'dragging' : ''}`}
            data-layout={layout}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="image-preview">
                <img 
                    src={`http://localhost:8080${url}`} 
                    alt={`Imagem ${index + 1}`}
                />
                
                <div className={`image-overlay ${isHovered ? 'visible' : ''}`}>
                    <div className="image-actions-top">
                        <button
                            type="button"
                            className={`action-btn-hero ${isHero ? 'active' : ''}`}
                            onClick={() => onSelectHero(index)}
                            title={isHero ? "Remover como Hero" : "Definir como Hero"}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                <path d={isHero 
                                    ? "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                    : "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                } />
                            </svg>
                        </button>
                        
                        <button
                            type="button"
                            className="action-btn-trash"
                            onClick={onRemove}
                            title="Remover imagem"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                        </button>
                    </div>

                    <div className="image-actions-bottom">
                        <div className="drag-handle-modern" {...attributes} {...listeners} title="Arrastar para reordenar">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="9" cy="5" r="1.5" />
                                <circle cx="9" cy="12" r="1.5" />
                                <circle cx="9" cy="19" r="1.5" />
                                <circle cx="15" cy="5" r="1.5" />
                                <circle cx="15" cy="12" r="1.5" />
                                <circle cx="15" cy="19" r="1.5" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="image-badges">
                    <span className="badge-number">#{index + 1}</span>
                    {isHero && <span className="badge-hero">★ Hero</span>}
                    <span className="badge-layout">
                        {layoutOptions.find(opt => opt.value === layout)?.label || "Half"}
                    </span>
                </div>
            </div>

            <div className="image-controls-modern">
                <div className="control-group-modern">
                    <label>LAYOUT</label>
                    <div className="layout-selector-modern">
                        {layoutOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                className={`layout-option-modern ${layout === option.value ? 'active' : ''}`}
                                onClick={() => onLayoutChange(index, option.value)}
                                title={option.label}
                            >
                                <span className="layout-icon-modern">{option.icon}</span>
                                <span className="layout-label-modern">{option.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* ============================================================
                    CAPTION - DESCRIÇÃO DA IMAGEM
                ============================================================ */}
                <div className="control-group-modern">
                    <label>DESCRIÇÃO</label>
                    <input
                        type="text"
                        value={caption}
                        onChange={handleCaptionChange}
                        placeholder="Adicionar descrição da imagem..."
                        className="caption-input-modern"
                    />
                </div>

                <div className="control-group-modern control-actions">
                    <button 
                        type="button"
                        onClick={onMoveUp}
                        disabled={index === 0}
                        className="move-btn-modern"
                        title="Mover para cima"
                    >
                        ↑
                    </button>
                    <button 
                        type="button"
                        onClick={onMoveDown}
                        disabled={index === total - 1}
                        className="move-btn-modern"
                        title="Mover para baixo"
                    >
                        ↓
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ImageCard;