import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import "./EditedImage.css";

const DEFAULT_EDIT_PARAMS = {
    crop: { x: 0, y: 0 },
    croppedAreaPixels: null,
    zoom: 1,
    rotation: 0,
    flipH: false,
    flipV: false,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
};

function parseEditParams(editParams) {
    if (!editParams) {
        return {
            ...DEFAULT_EDIT_PARAMS,
            crop: { ...DEFAULT_EDIT_PARAMS.crop },
        };
    }

    let params = editParams;

    if (typeof params === "string") {
        try {
            params = JSON.parse(params);
        } catch (error) {
            console.error(
                "❌ Não foi possível interpretar editParams:",
                params,
                error
            );

            return {
                ...DEFAULT_EDIT_PARAMS,
                crop: { ...DEFAULT_EDIT_PARAMS.crop },
            };
        }
    }

    if (
        typeof params !== "object" ||
        params === null ||
        Array.isArray(params)
    ) {
        return {
            ...DEFAULT_EDIT_PARAMS,
            crop: { ...DEFAULT_EDIT_PARAMS.crop },
        };
    }

    const zoomRaw = Number(params.zoom ?? 1);
    const ca = params.croppedAreaPixels;

    return {
        crop: {
            x: Number(params.crop?.x ?? 0),
            y: Number(params.crop?.y ?? 0),
        },

        croppedAreaPixels:
            ca && typeof ca === "object"
                ? {
                      x: Number(ca.x ?? 0),
                      y: Number(ca.y ?? 0),
                      width: Number(ca.width ?? 0),
                      height: Number(ca.height ?? 0),
                  }
                : null,

        zoom: zoomRaw > 0 ? zoomRaw : 1,

        rotation: Number(params.rotation ?? 0) || 0,

        flipH: params.flipH === true,
        flipV: params.flipV === true,

        brightness: Number(params.brightness ?? 100),
        contrast: Number(params.contrast ?? 100),
        saturation: Number(params.saturation ?? 100),
        blur: Number(params.blur ?? 0),
    };
}

function EditedImage({
    src,
    alt = "",
    editParams = null,
    className = "",
    style = {},
    ...props
}) {
    const containerRef = useRef(null);
    const imageRef = useRef(null);

    const [imageSize, setImageSize] = useState({
        width: 0,
        height: 0,
    });

    const [containerSize, setContainerSize] = useState({
        width: 0,
        height: 0,
    });

    const params = parseEditParams(editParams);

    /* ============================================================
     * RESET AO TROCAR DE SRC
     * ============================================================ */

    useEffect(() => {
        setImageSize({ width: 0, height: 0 });
    }, [src]);

    /* ============================================================
     * IMAGEM CARREGADA
     * ============================================================ */

    const handleImageLoad = useCallback((event) => {
        const image = event.currentTarget;

        setImageSize({
            width: image.naturalWidth,
            height: image.naturalHeight,
        });
    }, []);

    /* ============================================================
     * MEDIR CONTAINER (antes do paint)
     * ============================================================ */

    useLayoutEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const updateSize = () => {
            const w = container.clientWidth;
            const h = container.clientHeight;

            setContainerSize((prev) => {
                if (prev.width === w && prev.height === h) {
                    return prev;
                }

                return { width: w, height: h };
            });
        };

        updateSize();

        const observer = new ResizeObserver(updateSize);
        observer.observe(container);

        window.addEventListener("resize", updateSize);

        return () => {
            observer.disconnect();
            window.removeEventListener("resize", updateSize);
        };
    }, [src]);

    /* ============================================================
     * FILTROS
     * ============================================================ */

    const filter = `
        brightness(${params.brightness}%)
        contrast(${params.contrast}%)
        saturate(${params.saturation}%)
        blur(${params.blur}px)
    `
        .replace(/\s+/g, " ")
        .trim();

    const flipX = params.flipH ? -1 : 1;
    const flipY = params.flipV ? -1 : 1;
    const rotation = params.rotation;

    /* ============================================================
     * GEOMETRIA
     * ============================================================ */

    const Wc = containerSize.width;
    const Hc = containerSize.height;
    const Wi = imageSize.width;
    const Hi = imageSize.height;

    const ca = params.croppedAreaPixels;

    const hasValidCrop =
        ca && ca.width > 0 && ca.height > 0 && Wc > 0 && Hc > 0;

    const hasValidImage = Wi > 0 && Hi > 0;

    let transform = "none";
    let transformOrigin = "0 0";

    if (hasValidCrop) {
        const s = Math.max(Wc / ca.width, Hc / ca.height);

        const cx = ca.x + ca.width / 2;
        const cy = ca.y + ca.height / 2;

        const tx = Wc / 2 - cx * s;
        const ty = Hc / 2 - cy * s;

        transform = `
            translate(${tx}px, ${ty}px)
            rotate(${rotation}deg)
            scale(${s * flipX}, ${s * flipY})
        `
            .replace(/\s+/g, " ")
            .trim();
    } else if (hasValidImage && Wc > 0 && Hc > 0) {
        const coverScale = Math.max(Wc / Wi, Hc / Hi);
        const s = params.zoom * coverScale;

        const tx = Wc / 2 - (Wi / 2) * s;
        const ty = Hc / 2 - (Hi / 2) * s;

        transform = `
            translate(${tx}px, ${ty}px)
            rotate(${rotation}deg)
            scale(${s * flipX}, ${s * flipY})
        `
            .replace(/\s+/g, " ")
            .trim();
    }

    const imageStyle = {
        transform,
        transformOrigin,
        filter,
        ...style,
    };

    /* ============================================================
     * CORREÇÃO DE CONTAINER COLAPSADO
     * ============================================================
     *
     * Se o container tem largura mas altura 0, é sinal de que o
     * pai não definiu altura. Nesse caso, aplicamos aspect-ratio
     * ao PRÓPRIO container para que ele cresça.
     *
     * A proporção é derivada do croppedAreaPixels (se existir),
     * senão da imagem natural. Isso NÃO afeta casos em que o
     * pai define altura (Hero, galeria), porque nesses casos o
     * container não está colapsado e o aspect-ratio não é
     * aplicado.
     */

    const isCollapsed = Wc > 0 && Hc === 0;

    let containerAspectRatio;

    if (isCollapsed) {
        if (ca && ca.width > 0 && ca.height > 0) {
            containerAspectRatio = `${ca.width} / ${ca.height}`;
        } else if (hasValidImage) {
            containerAspectRatio = `${Wi} / ${Hi}`;
        }
    }

    const containerStyle = {
        ...(containerAspectRatio
            ? { aspectRatio: containerAspectRatio }
            : {}),
    };

    if (!src) {
        return null;
    }

    return (
        <div
            ref={containerRef}
            className={`edited-image-container ${className}`}
            style={{ ...containerStyle, ...style }}
        >
            <img
                ref={imageRef}
                src={src}
                alt={alt}
                className="edited-image"
                style={imageStyle}
                onLoad={handleImageLoad}
                {...props}
            />
        </div>
    );
}

export default EditedImage;