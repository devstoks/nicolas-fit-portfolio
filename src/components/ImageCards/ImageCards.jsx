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
    onSelectHero 
}) {
    const [caption, setCaption] = useState("");
    const [fit, setFit] = useState("cover");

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

    return (
        <div 
            ref={setNodeRef} 
            style={style}
            className={`image-card ${isHero ? 'is-hero' : ''} ${isDragging ? 'dragging' : ''}`}
        >
            <div className="image-preview">
                <img 
                    src={`http://localhost:8080${url}`} 
                    alt={`Imagem ${index + 1}`}
                />
                <span className="image-number">#{index + 1}</span>
                
                {/* Botão Hero no canto superior */}
                <button
                    type="button"
                    className={`hero-btn ${isHero ? 'active' : ''}`}
                    onClick={() => onSelectHero(index)}
                    title={isHero ? "Remover como Hero" : "Definir como Hero"}
                >
                    {isHero ? '★' : '☆'}
                </button>

                {isHero && (
                    <span className="hero-badge-image">HERO</span>
                )}

                {/* Handle de Drag - canto superior direito */}
                <div 
                    className="drag-handle"
                    {...attributes}
                    {...listeners}
                    title="Arrastar para reordenar"
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <circle cx="4" cy="4" r="1.5" />
                        <circle cx="4" cy="8" r="1.5" />
                        <circle cx="4" cy="12" r="1.5" />
                        <circle cx="10" cy="4" r="1.5" />
                        <circle cx="10" cy="8" r="1.5" />
                        <circle cx="10" cy="12" r="1.5" />
                    </svg>
                </div>
            </div>

            <div className="image-actions">
                <button 
                    type="button"
                    onClick={onMoveUp}
                    disabled={index === 0}
                    className="action-btn move-up"
                    title="Mover para cima"
                >
                    ↑
                </button>
                <button 
                    type="button"
                    onClick={onMoveDown}
                    disabled={index === total - 1}
                    className="action-btn move-down"
                    title="Mover para baixo"
                >
                    ↓
                </button>
                <button 
                    type="button"
                    onClick={onRemove}
                    className="action-btn remove"
                    title="Remover imagem"
                >
                    ✕
                </button>
            </div>

            <div className="image-controls">
                <div className="control-group">
                    <label htmlFor={`caption-${index}`}>CAPTION</label>
                    <input
                        id={`caption-${index}`}
                        type="text"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="Adicionar legenda"
                        className="caption-input"
                    />
                </div>

                <div className="control-group">
                    <label htmlFor={`fit-${index}`}>IMAGE FIT</label>
                    <select
                        id={`fit-${index}`}
                        value={fit}
                        onChange={(e) => setFit(e.target.value)}
                        className="fit-select"
                    >
                        <option value="cover">Cover</option>
                        <option value="contain">Contain</option>
                        <option value="fill">Fill</option>
                        <option value="none">None</option>
                    </select>
                </div>
            </div>
        </div>
    );
}

export default ImageCard;