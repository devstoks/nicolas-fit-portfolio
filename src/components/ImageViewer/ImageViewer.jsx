import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import "./ImageViewer.css";

const EXIT_MS = 250; // deve bater com o CSS

function ImageViewer({ images, initialIndex = 0, onClose }) {
    const [index, setIndex] = useState(initialIndex);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    // Controla se está saindo (animação de fechamento)
    const [isClosing, setIsClosing] = useState(false);

    const containerRef = useRef(null);
    const imageRef = useRef(null);
    const touchStateRef = useRef({
        startDistance: 0,
        startScale: 1,
        startX: 0,
        startY: 0,
        startPanX: 0,
        startPanY: 0,
        isPinching: false,
        isPanning: false,
        lastTap: 0,
    });

    const currentImage = images[index];

    // ------------------------------------------------------------
    // FECHAR COM ANIMAÇÃO
    // ------------------------------------------------------------
    const requestClose = useCallback(() => {
        if (isClosing) return;
        setIsClosing(true);
        setTimeout(() => {
            onClose();
        }, EXIT_MS);
    }, [isClosing, onClose]);

    // ------------------------------------------------------------
    // NAVEGAÇÃO
    // ------------------------------------------------------------
    const goNext = useCallback(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
        setIndex((i) => (i + 1) % images.length);
    }, [images.length]);

    const goPrev = useCallback(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
        setIndex((i) => (i - 1 + images.length) % images.length);
    }, [images.length]);

    // ------------------------------------------------------------
    // TECLADO
    // ------------------------------------------------------------
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") requestClose();
            if (e.key === "ArrowRight") goNext();
            if (e.key === "ArrowLeft") goPrev();
            if (e.key === "+" || e.key === "=") setScale((s) => Math.min(s + 0.3, 5));
            if (e.key === "-") setScale((s) => Math.max(s - 0.3, 1));
            if (e.key === "0") {
                setScale(1);
                setPosition({ x: 0, y: 0 });
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [goNext, goPrev, requestClose]);

    // ------------------------------------------------------------
    // BLOQUEIA SCROLL DO BODY
    // ------------------------------------------------------------
    useEffect(() => {
        const original = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = original;
        };
    }, []);

    // ------------------------------------------------------------
    // WHEEL — ZOOM COM SCROLL (desktop)
    // ------------------------------------------------------------
    const handleWheel = (e) => {
        e.preventDefault();
        const delta = -e.deltaY * 0.0015;
        setScale((s) => Math.max(1, Math.min(5, s + delta)));
    };

    // ------------------------------------------------------------
    // MOUSE — PAN QUANDO ZOOM > 1
    // ------------------------------------------------------------
    const handleMouseDown = (e) => {
        if (scale <= 1) return;
        touchStateRef.current.isPanning = true;
        touchStateRef.current.startX = e.clientX;
        touchStateRef.current.startY = e.clientY;
        touchStateRef.current.startPanX = position.x;
        touchStateRef.current.startPanY = position.y;
    };

    const handleMouseMove = (e) => {
        if (!touchStateRef.current.isPanning) return;
        const dx = e.clientX - touchStateRef.current.startX;
        const dy = e.clientY - touchStateRef.current.startY;
        setPosition({
            x: touchStateRef.current.startPanX + dx,
            y: touchStateRef.current.startPanY + dy,
        });
    };

    const handleMouseUp = () => {
        touchStateRef.current.isPanning = false;
    };

    // ------------------------------------------------------------
    // TOUCH — PINÇA, PAN E DUPLO TOQUE
    // ------------------------------------------------------------
    const getDistance = (touches) => {
        const [a, b] = touches;
        const dx = a.clientX - b.clientX;
        const dy = a.clientY - b.clientY;
        return Math.hypot(dx, dy);
    };

    const handleTouchStart = (e) => {
        const t = touchStateRef.current;
        if (e.touches.length === 2) {
            t.isPinching = true;
            t.startDistance = getDistance(e.touches);
            t.startScale = scale;
            t.isPanning = false;
        } else if (e.touches.length === 1) {
            const now = Date.now();
            if (now - t.lastTap < 300) {
                setScale((s) => (s > 1 ? 1 : 2.5));
                setPosition({ x: 0, y: 0 });
                t.lastTap = 0;
                return;
            }
            t.lastTap = now;

            if (scale > 1) {
                t.isPanning = true;
                t.startX = e.touches[0].clientX;
                t.startY = e.touches[0].clientY;
                t.startPanX = position.x;
                t.startPanY = position.y;
            } else {
                t.startX = e.touches[0].clientX;
                t.startY = e.touches[0].clientY;
            }
        }
    };

    const handleTouchMove = (e) => {
        const t = touchStateRef.current;

        if (t.isPinching && e.touches.length === 2) {
            e.preventDefault();
            const distance = getDistance(e.touches);
            const ratio = distance / t.startDistance;
            const newScale = Math.max(1, Math.min(5, t.startScale * ratio));
            setScale(newScale);
            return;
        }

        if (t.isPanning && e.touches.length === 1) {
            e.preventDefault();
            const dx = e.touches[0].clientX - t.startX;
            const dy = e.touches[0].clientY - t.startY;
            setPosition({
                x: t.startPanX + dx,
                y: t.startPanY + dy,
            });
        }
    };

    const handleTouchEnd = (e) => {
        const t = touchStateRef.current;

        if (
            !t.isPanning &&
            !t.isPinching &&
            scale <= 1 &&
            e.changedTouches.length === 1
        ) {
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const dx = endX - t.startX;
            const dy = endY - t.startY;

            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) goNext();
                else goPrev();
            }
        }

        t.isPinching = false;
        t.isPanning = false;
    };

    // ------------------------------------------------------------
    // ZOOM BUTTONS
    // ------------------------------------------------------------
    const zoomIn = () => setScale((s) => Math.min(s + 0.5, 5));
    const zoomOut = () => {
        setScale((s) => {
            const next = Math.max(s - 0.5, 1);
            if (next === 1) setPosition({ x: 0, y: 0 });
            return next;
        });
    };
    const resetZoom = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    return createPortal(
        <div
            className={`image-viewer ${isClosing ? "image-viewer--closing" : "image-viewer--opening"}`}
            ref={containerRef}
            onClick={(e) => {
                if (e.target === containerRef.current) requestClose();
            }}
        >
            {/* Botão fechar */}
            <button
                className="image-viewer-close"
                onClick={requestClose}
                aria-label="Fechar"
            >
                ×
            </button>

            {/* Contador */}
            <div className="image-viewer-counter">
                {index + 1} / {images.length}
            </div>

            {/* Controles de zoom */}
            <div className="image-viewer-controls">
                <button onClick={zoomOut} aria-label="Zoom out" disabled={scale <= 1}>
                    −
                </button>
                <button onClick={resetZoom} aria-label="Reset zoom">
                    {Math.round(scale * 100)}%
                </button>
                <button onClick={zoomIn} aria-label="Zoom in" disabled={scale >= 5}>
                    +
                </button>
            </div>

            {/* Setas de navegação */}
            {images.length > 1 && (
                <>
                    <button
                        className="image-viewer-arrow image-viewer-arrow--prev"
                        onClick={goPrev}
                        aria-label="Anterior"
                    >
                        ‹
                    </button>
                    <button
                        className="image-viewer-arrow image-viewer-arrow--next"
                        onClick={goNext}
                        aria-label="Próxima"
                    >
                        ›
                    </button>
                </>
            )}

            {/* Imagem */}
            <div
                className="image-viewer-stage"
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                <img
                    ref={imageRef}
                    src={currentImage?.url || currentImage}
                    alt={currentImage?.title || `Imagem ${index + 1}`}
                    className="image-viewer-img"
                    draggable={false}
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                        cursor: scale > 1 ? (touchStateRef.current.isPanning ? "grabbing" : "grab") : "default",
                        transition: touchStateRef.current.isPinching
                            ? "none"
                            : "transform 0.2s ease",
                    }}
                />
            </div>
        </div>,
        document.body
    );
}

export default ImageViewer;