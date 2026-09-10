import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import "./ImageViewer.css";

const EXIT_MS = 250;
const MIN_SCALE = 1;
const MAX_SCALE = 5;

function ImageViewer({ images, initialIndex = 0, onClose }) {
    const [index, setIndex] = useState(initialIndex);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isClosing, setIsClosing] = useState(false);

    const containerRef = useRef(null);
    const imageRef = useRef(null);

    // Guarda o tamanho natural da imagem e da viewport para clamp
    const [imageSize, setImageSize] = useState({ w: 0, h: 0 });
    const [viewport, setViewport] = useState({
        w: window.innerWidth,
        h: window.innerHeight,
    });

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
        setTimeout(() => onClose(), EXIT_MS);
    }, [isClosing, onClose]);

    // ------------------------------------------------------------
    // RESET DE ZOOM/PAN
    // ------------------------------------------------------------
    const resetTransform = useCallback(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    }, []);

    // ------------------------------------------------------------
    // NAVEGAÇÃO
    // ------------------------------------------------------------
    const goNext = useCallback(() => {
        resetTransform();
        setIndex((i) => (i + 1) % images.length);
    }, [images.length, resetTransform]);

    const goPrev = useCallback(() => {
        resetTransform();
        setIndex((i) => (i - 1 + images.length) % images.length);
    }, [images.length, resetTransform]);

    // ------------------------------------------------------------
    // CLAMP DO PAN
    // Impede que a imagem saia da tela quando está com zoom
    // ------------------------------------------------------------
    const clampPosition = useCallback(
        (x, y, s) => {
            if (s <= 1) return { x: 0, y: 0 };

            // Tamanho renderizado da imagem (antes do scale)
            const imgW = imageSize.w || viewport.w;
            const imgH = imageSize.h || viewport.h;

            // Tamanho visível após o scale
            const scaledW = imgW * s;
            const scaledH = imgH * s;

            // Quanto "sobra" para cada lado
            const maxX = Math.max(0, (scaledW - viewport.w) / 2);
            const maxY = Math.max(0, (scaledH - viewport.h) / 2);

            return {
                x: Math.min(maxX, Math.max(-maxX, x)),
                y: Math.min(maxY, Math.max(-maxY, y)),
            };
        },
        [imageSize, viewport]
    );

    // ------------------------------------------------------------
    // APLICA ZOOM COM CLAMP DO PAN
    // ------------------------------------------------------------
    const applyZoom = useCallback(
        (newScale) => {
            const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
            setScale(clamped);
            setPosition((prev) =>
                clamped <= 1 ? { x: 0, y: 0 } : clampPosition(prev.x, prev.y, clamped)
            );
        },
        [clampPosition]
    );

    // ------------------------------------------------------------
    // TECLADO
    // ------------------------------------------------------------
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") requestClose();
            if (e.key === "ArrowRight") goNext();
            if (e.key === "ArrowLeft") goPrev();
            if (e.key === "+" || e.key === "=") applyZoom(scale + 0.3);
            if (e.key === "-") applyZoom(scale - 0.3);
            if (e.key === "0") resetTransform();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [goNext, goPrev, requestClose, applyZoom, resetTransform, scale]);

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
    // MEDE TAMANHO DA IMAGEM + VIEWPORT
    // ------------------------------------------------------------
    useEffect(() => {
        const updateViewport = () =>
            setViewport({ w: window.innerWidth, h: window.innerHeight });

        updateViewport();
        window.addEventListener("resize", updateViewport);
        return () => window.removeEventListener("resize", updateViewport);
    }, []);

    const handleImageLoad = (e) => {
        setImageSize({
            w: e.target.naturalWidth,
            h: e.target.naturalHeight,
        });
    };

    // ------------------------------------------------------------
    // WHEEL — ZOOM CENTRADO NO CURSOR
    // ------------------------------------------------------------
    const handleWheel = (e) => {
        e.preventDefault();

        const rect = containerRef.current.getBoundingClientRect();
        const cx = e.clientX - rect.left - rect.width / 2;
        const cy = e.clientY - rect.top - rect.height / 2;

        const delta = -e.deltaY * 0.0015;
        const newScale = Math.min(
            MAX_SCALE,
            Math.max(MIN_SCALE, scale + delta)
        );

        if (newScale === scale) return;

        // Zoom centrado no cursor:
        // posição_para_o_cursor = posição_atual - cursor * (novo/antigo - 1)
        const ratio = newScale / scale;
        const newX = position.x - cx * (ratio - 1);
        const newY = position.y - cy * (ratio - 1);

        setScale(newScale);
        setPosition(
            newScale <= 1
                ? { x: 0, y: 0 }
                : clampPosition(newX, newY, newScale)
        );
    };

    // ------------------------------------------------------------
    // MOUSE — PAN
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

        const nx = touchStateRef.current.startPanX + dx;
        const ny = touchStateRef.current.startPanY + dy;

        setPosition(clampPosition(nx, ny, scale));
    };

    const handleMouseUp = () => {
        touchStateRef.current.isPanning = false;
    };

    // ------------------------------------------------------------
    // TOUCH — PINÇA, PAN E DUPLO TOQUE
    // ------------------------------------------------------------
    const getDistance = (touches) => {
        const [a, b] = touches;
        return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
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

            // Duplo toque
            if (now - t.lastTap < 300) {
                const nextScale = scale > 1 ? 1 : 2.5;
                setScale(nextScale);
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
            const newScale = Math.min(
                MAX_SCALE,
                Math.max(MIN_SCALE, t.startScale * ratio)
            );
            setScale(newScale);
            setPosition((prev) =>
                newScale <= 1 ? { x: 0, y: 0 } : clampPosition(prev.x, prev.y, newScale)
            );
            return;
        }

        if (t.isPanning && e.touches.length === 1) {
            e.preventDefault();
            const dx = e.touches[0].clientX - t.startX;
            const dy = e.touches[0].clientY - t.startY;
            const nx = t.startPanX + dx;
            const ny = t.startPanY + dy;
            setPosition(clampPosition(nx, ny, scale));
        }
    };

    const handleTouchEnd = (e) => {
        const t = touchStateRef.current;

        // Swipe para trocar imagem (só quando sem zoom)
        if (
            !t.isPanning &&
            !t.isPinching &&
            scale <= 1 &&
            e.changedTouches.length === 1
        ) {
            const dx = e.changedTouches[0].clientX - t.startX;
            const dy = e.changedTouches[0].clientY - t.startY;

            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) goNext();
                else goPrev();
            }
        }

        t.isPinching = false;
        t.isPanning = false;
    };

    // ------------------------------------------------------------
    // BOTÕES DE ZOOM
    // ------------------------------------------------------------
    const zoomIn = () => applyZoom(scale + 0.5);
    const zoomOut = () => applyZoom(scale - 0.5);
    const resetZoom = () => resetTransform();

    // ------------------------------------------------------------
    // RENDER
    // ------------------------------------------------------------
    return createPortal(
        <div
            className={`image-viewer ${
                isClosing ? "image-viewer--closing" : "image-viewer--opening"
            }`}
            ref={containerRef}
            onClick={(e) => {
                if (e.target === containerRef.current) requestClose();
            }}
        >
            <button
                className="image-viewer-close"
                onClick={requestClose}
                aria-label="Fechar"
            >
                ×
            </button>

            <div className="image-viewer-counter">
                {index + 1} / {images.length}
            </div>

            <div className="image-viewer-controls">
                <button onClick={zoomOut} aria-label="Zoom out" disabled={scale <= 1}>
                    −
                </button>
                <button onClick={resetZoom} aria-label="Reset zoom">
                    {Math.round(scale * 100)}%
                </button>
                <button onClick={zoomIn} aria-label="Zoom in" disabled={scale >= MAX_SCALE}>
                    +
                </button>
            </div>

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
                    onLoad={handleImageLoad}
                    style={{
                        transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${scale})`,
                        cursor:
                            scale > 1
                                ? touchStateRef.current.isPanning
                                    ? "grabbing"
                                    : "grab"
                                : "default",
                        transition: touchStateRef.current.isPanning
                            ? "none"
                            : "transform 0.15s ease-out",
                    }}
                />
            </div>
        </div>,
        document.body
    );
}

export default ImageViewer;