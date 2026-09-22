// components/ImageEditor/imageEditorUtils.js

export function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(err);
        img.src = src;
    });
}

export function isAnimatedGif(file) {
    if (!file) return false;
    const type = file.type || "";
    return type === "image/gif";
}

function applyRotationAndFlip(image, rotation, flipH, flipV) {
    const rad = (rotation * Math.PI) / 180;
    const isRotated90 = rotation % 180 !== 0;

    const srcW = image.width;
    const srcH = image.height;

    const destW = isRotated90 ? srcH : srcW;
    const destH = isRotated90 ? srcW : srcH;

    const canvas = document.createElement("canvas");
    canvas.width = destW;
    canvas.height = destH;

    const ctx = canvas.getContext("2d");

    ctx.translate(destW / 2, destH / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(image, -srcW / 2, -srcH / 2);

    return canvas;
}

/**
 * Gera o crop final com todos os ajustes aplicados
 * ✅ AGORA COM BLUR
 */
export async function getCroppedImg({
    imageSrc,
    crop,
    rotation = 0,
    flipH = false,
    flipV = false,
    brightness = 100,
    contrast = 100,
    saturation = 100,
    blur = 0,          // ✅ NOVO: 0 = neutro (range 0-20)
    mimeType = "image/jpeg",
    quality = 0.92,
}) {
    const image = await loadImage(imageSrc);

    const rotatedCanvas = applyRotationAndFlip(image, rotation, flipH, flipV);

    const canvas = document.createElement("canvas");
    canvas.width = crop.width;
    canvas.height = crop.height;

    const ctx = canvas.getContext("2d");

    // ✅ Filtros incluindo blur
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;

    ctx.drawImage(
        rotatedCanvas,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        crop.width,
        crop.height
    );

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) return reject(new Error("Falha ao gerar imagem"));
                resolve(blob);
            },
            mimeType,
            quality
        );
    });
}

export function blobToFile(blob, originalName, mimeType) {
    const ext = mimeType === "image/png" ? "png" : "jpg";
    const baseName = (originalName || "image").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.${ext}`, { type: mimeType });
}