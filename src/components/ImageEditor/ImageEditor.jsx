// components/ImageEditor/ImageEditor.jsx

import { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Cropper from "react-easy-crop";

import {
    FiX,
    FiRotateCw,
    FiRotateCcw,
    FiCheck,
    FiRefreshCw,
    FiSun,
    FiDroplet,
    FiSliders,
    FiAlertTriangle,
    FiCornerUpLeft,
    FiCornerUpRight,
} from "react-icons/fi";

import { MdFlip, MdBlurOn } from "react-icons/md";

import { isAnimatedGif } from "./imageEditorUtils";

import "./ImageEditor.css";

const DEFAULTS = {
    crop: {
        x: 0,
        y: 0,
    },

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

const MAX_HISTORY = 50;

function ImageEditor({
    isOpen,
    imageSrc,
    fileName,
    mimeType,

    // NOVO:
    // parâmetros salvos anteriormente
    initialParams = null,

    onCancel,
    onApply,
}) {
    const [crop, setCrop] = useState(DEFAULTS.crop);

    const [zoom, setZoom] = useState(DEFAULTS.zoom);

    const [rotation, setRotation] = useState(DEFAULTS.rotation);

    const [flipH, setFlipH] = useState(DEFAULTS.flipH);

    const [flipV, setFlipV] = useState(DEFAULTS.flipV);

    const [brightness, setBrightness] = useState(
        DEFAULTS.brightness
    );

    const [contrast, setContrast] = useState(
        DEFAULTS.contrast
    );

    const [saturation, setSaturation] = useState(
        DEFAULTS.saturation
    );

    const [blur, setBlur] = useState(DEFAULTS.blur);

    const [croppedAreaPixels, setCroppedAreaPixels] =
        useState(DEFAULTS.croppedAreaPixels);

    const [applying, setApplying] = useState(false);

    const [blocked, setBlocked] = useState(false);

    /*
     * ============================================================
     * HISTÓRICO
     * ============================================================
     */

    const historyRef = useRef([]);

    const historyIndexRef = useRef(-1);

    const isRestoringRef = useRef(false);

    const [canUndo, setCanUndo] = useState(false);

    const [canRedo, setCanRedo] = useState(false);

    /*
     * ============================================================
     * SNAPSHOT
     * ============================================================
     */

    const getSnapshot = useCallback(
        () => ({
            crop: {
                x: crop.x,
                y: crop.y,
            },

            croppedAreaPixels: croppedAreaPixels
                ? {
                    x: croppedAreaPixels.x,
                    y: croppedAreaPixels.y,
                    width: croppedAreaPixels.width,
                    height: croppedAreaPixels.height,
                }
                : null,

            zoom,

            rotation,

            flipH,

            flipV,

            brightness,

            contrast,

            saturation,

            blur,
        }),
        [
            crop,
            croppedAreaPixels,
            zoom,
            rotation,
            flipH,
            flipV,
            brightness,
            contrast,
            saturation,
            blur,
        ]
    );

    /*
     * ============================================================
     * RESTAURAR SNAPSHOT
     * ============================================================
     */

    const restoreSnapshot = useCallback((snapshot) => {
        if (!snapshot) return;

        isRestoringRef.current = true;

        setCrop(
            snapshot.crop || {
                x: 0,
                y: 0,
            }
        );

        setCroppedAreaPixels(
            snapshot.croppedAreaPixels || null
        );

        setZoom(
            typeof snapshot.zoom === "number"
                ? snapshot.zoom
                : 1
        );

        setRotation(
            typeof snapshot.rotation === "number"
                ? snapshot.rotation
                : 0
        );

        setFlipH(
            typeof snapshot.flipH === "boolean"
                ? snapshot.flipH
                : false
        );

        setFlipV(
            typeof snapshot.flipV === "boolean"
                ? snapshot.flipV
                : false
        );

        setBrightness(
            typeof snapshot.brightness === "number"
                ? snapshot.brightness
                : 100
        );

        setContrast(
            typeof snapshot.contrast === "number"
                ? snapshot.contrast
                : 100
        );

        setSaturation(
            typeof snapshot.saturation === "number"
                ? snapshot.saturation
                : 100
        );

        setBlur(
            typeof snapshot.blur === "number"
                ? snapshot.blur
                : 0
        );

        /*
         * Evita que a restauração entre no histórico
         * como uma nova alteração.
         */
        setTimeout(() => {
            isRestoringRef.current = false;
        }, 0);
    }, []);

    /*
     * ============================================================
     * BOTÕES DO HISTÓRICO
     * ============================================================
     */

    const updateHistoryButtons = useCallback(() => {
        setCanUndo(
            historyIndexRef.current > 0
        );

        setCanRedo(
            historyIndexRef.current <
            historyRef.current.length - 1
        );
    }, []);

    /*
     * ============================================================
     * ADICIONAR AO HISTÓRICO
     * ============================================================
     */

    const pushHistory = useCallback(
        (snapshot) => {
            if (!snapshot) return;

            const history = historyRef.current;

            const index = historyIndexRef.current;

            const newHistory = history.slice(
                0,
                index + 1
            );

            newHistory.push(snapshot);

            if (newHistory.length > MAX_HISTORY) {
                newHistory.shift();
            }

            historyRef.current = newHistory;

            historyIndexRef.current =
                newHistory.length - 1;

            updateHistoryButtons();
        },
        [updateHistoryButtons]
    );

    /*
     * ============================================================
     * UNDO
     * ============================================================
     */

    const handleUndo = useCallback(() => {
        if (historyIndexRef.current <= 0) {
            return;
        }

        historyIndexRef.current -= 1;

        const snapshot =
            historyRef.current[
            historyIndexRef.current
            ];

        restoreSnapshot(snapshot);

        updateHistoryButtons();
    }, [
        restoreSnapshot,
        updateHistoryButtons,
    ]);

    /*
     * ============================================================
     * REDO
     * ============================================================
     */

    const handleRedo = useCallback(() => {
        if (
            historyIndexRef.current >=
            historyRef.current.length - 1
        ) {
            return;
        }

        historyIndexRef.current += 1;

        const snapshot =
            historyRef.current[
            historyIndexRef.current
            ];

        restoreSnapshot(snapshot);

        updateHistoryButtons();
    }, [
        restoreSnapshot,
        updateHistoryButtons,
    ]);

    /*
     * ============================================================
     * GIF
     * ============================================================
     */

    useEffect(() => {
        if (
            isOpen &&
            fileName &&
            isAnimatedGif({
                type: mimeType,
            })
        ) {
            setBlocked(true);
        } else {
            setBlocked(false);
        }
    }, [
        isOpen,
        fileName,
        mimeType,
    ]);

    /*
     * ============================================================
     * ABRIR EDITOR
     *
     * Se existir initialParams:
     * restaura a edição anterior.
     *
     * Caso contrário:
     * começa do zero.
     * ============================================================
     */

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        isRestoringRef.current = true;

        /*
         * Se já existem parâmetros salvos,
         * restaura tudo.
         */
        if (initialParams) {
            const restoredSnapshot = {
                crop:
                    initialParams.crop || {
                        x: 0,
                        y: 0,
                    },

                croppedAreaPixels:
                    initialParams.croppedAreaPixels ||
                    null,

                zoom:
                    typeof initialParams.zoom ===
                        "number"
                        ? initialParams.zoom
                        : 1,

                rotation:
                    typeof initialParams.rotation ===
                        "number"
                        ? initialParams.rotation
                        : 0,

                flipH:
                    typeof initialParams.flipH ===
                        "boolean"
                        ? initialParams.flipH
                        : false,

                flipV:
                    typeof initialParams.flipV ===
                        "boolean"
                        ? initialParams.flipV
                        : false,

                brightness:
                    typeof initialParams.brightness ===
                        "number"
                        ? initialParams.brightness
                        : 100,

                contrast:
                    typeof initialParams.contrast ===
                        "number"
                        ? initialParams.contrast
                        : 100,

                saturation:
                    typeof initialParams.saturation ===
                        "number"
                        ? initialParams.saturation
                        : 100,

                blur:
                    typeof initialParams.blur ===
                        "number"
                        ? initialParams.blur
                        : 0,
            };

            setCrop(restoredSnapshot.crop);

            setCroppedAreaPixels(
                restoredSnapshot.croppedAreaPixels
            );

            setZoom(restoredSnapshot.zoom);

            setRotation(
                restoredSnapshot.rotation
            );

            setFlipH(restoredSnapshot.flipH);

            setFlipV(restoredSnapshot.flipV);

            setBrightness(
                restoredSnapshot.brightness
            );

            setContrast(
                restoredSnapshot.contrast
            );

            setSaturation(
                restoredSnapshot.saturation
            );

            setBlur(restoredSnapshot.blur);

            /*
             * O estado inicial do histórico
             * já é a edição salva.
             */
            historyRef.current = [
                restoredSnapshot,
            ];

            historyIndexRef.current = 0;
        } else {
            /*
             * ====================================================
             * SEM EDIÇÃO ANTERIOR
             * ====================================================
             */

            setCrop(DEFAULTS.crop);

            setCroppedAreaPixels(
                DEFAULTS.croppedAreaPixels
            );

            setZoom(DEFAULTS.zoom);

            setRotation(DEFAULTS.rotation);

            setFlipH(DEFAULTS.flipH);

            setFlipV(DEFAULTS.flipV);

            setBrightness(
                DEFAULTS.brightness
            );

            setContrast(
                DEFAULTS.contrast
            );

            setSaturation(
                DEFAULTS.saturation
            );

            setBlur(DEFAULTS.blur);

            historyRef.current = [
                {
                    crop: DEFAULTS.crop,

                    croppedAreaPixels:
                        DEFAULTS.croppedAreaPixels,

                    zoom: DEFAULTS.zoom,

                    rotation: DEFAULTS.rotation,

                    flipH: DEFAULTS.flipH,

                    flipV: DEFAULTS.flipV,

                    brightness:
                        DEFAULTS.brightness,

                    contrast:
                        DEFAULTS.contrast,

                    saturation:
                        DEFAULTS.saturation,

                    blur: DEFAULTS.blur,
                },
            ];

            historyIndexRef.current = 0;
        }

        setApplying(false);

        updateHistoryButtons();

        /*
         * Libera o bloqueio depois que os estados
         * forem restaurados.
         */
        setTimeout(() => {
            isRestoringRef.current = false;
        }, 100);
    }, [
        isOpen,
        initialParams,
        updateHistoryButtons,
    ]);

    /*
     * ============================================================
     * BLOQUEAR SCROLL DO BODY
     * ============================================================
     */

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    /*
     * ============================================================
     * ATALHOS DE TECLADO
     * ============================================================
     */

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleKey = (event) => {
            const isMac =
                navigator.platform
                    .toUpperCase()
                    .indexOf("MAC") >= 0;

            const commandKey = isMac
                ? event.metaKey
                : event.ctrlKey;

            if (!commandKey) {
                return;
            }

            if (
                event.key === "z" &&
                !event.shiftKey
            ) {
                event.preventDefault();

                handleUndo();

                return;
            }

            if (
                (event.key === "z" &&
                    event.shiftKey) ||
                event.key === "y"
            ) {
                event.preventDefault();

                handleRedo();
            }
        };

        window.addEventListener(
            "keydown",
            handleKey
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleKey
            );
        };
    }, [
        isOpen,
        handleUndo,
        handleRedo,
    ]);

    /*
     * ============================================================
     * AUTO SNAPSHOT
     * ============================================================
     *
     * Depois que o usuário para de alterar alguma coisa
     * por 300ms, adicionamos o estado ao histórico.
     */

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (isRestoringRef.current) {
            return;
        }

        const timeout = setTimeout(() => {
            pushHistory(
                getSnapshot()
            );
        }, 300);

        return () => {
            clearTimeout(timeout);
        };
    }, [
        crop,
        croppedAreaPixels,
        zoom,
        rotation,
        flipH,
        flipV,
        brightness,
        contrast,
        saturation,
        blur,
        isOpen,
        getSnapshot,
        pushHistory,
    ]);

    /*
     * ============================================================
     * CROP
     * ============================================================
     */

    const onCropComplete = useCallback(
        (_, croppedPixels) => {
            setCroppedAreaPixels(
                croppedPixels
            );
        },
        []
    );

    /*
     * ============================================================
     * AÇÕES
     * ============================================================
     */

    const handleRotate90 = () => {
        setRotation(
            (current) =>
                (current + 90) % 360
        );
    };

    const handleRotateMinus90 = () => {
        setRotation(
            (current) =>
                (current - 90 + 360) % 360
        );
    };

    const handleFlipH = () => {
        setFlipH(
            (current) => !current
        );
    };

    const handleFlipV = () => {
        setFlipV(
            (current) => !current
        );
    };

    /*
     * ============================================================
     * RESET
     * ============================================================
     */

    const handleReset = () => {
        setCrop(DEFAULTS.crop);

        setCroppedAreaPixels(
            DEFAULTS.croppedAreaPixels
        );

        setZoom(DEFAULTS.zoom);

        setRotation(DEFAULTS.rotation);

        setFlipH(DEFAULTS.flipH);

        setFlipV(DEFAULTS.flipV);

        setBrightness(
            DEFAULTS.brightness
        );

        setContrast(
            DEFAULTS.contrast
        );

        setSaturation(
            DEFAULTS.saturation
        );

        setBlur(DEFAULTS.blur);
    };

    /*
     * ============================================================
     * APLICAR
     * ============================================================
     *
     * IMPORTANTE:
     *
     * NÃO cria Blob.
     * NÃO cria File.
     * NÃO faz upload.
     * NÃO altera a imagem original.
     *
     * Apenas devolve os parâmetros.
     */

    const handleApply = () => {
        if (!imageSrc) {
            return;
        }

        setApplying(true);

        try {
            /*
             * Lê as dimensões naturais da imagem carregada pelo
             * react-easy-crop. Essa é a informação que faltava
             * para o EditedImage reescalar o croppedAreaPixels.
             */
            let naturalWidth = null;
            let naturalHeight = null;

            const cropImgEl = document.querySelector(
                ".reactEasyCrop_Image"
            );

            if (
                cropImgEl &&
                cropImgEl.naturalWidth > 0 &&
                cropImgEl.naturalHeight > 0
            ) {
                naturalWidth = cropImgEl.naturalWidth;
                naturalHeight = cropImgEl.naturalHeight;
            }

            const editParams = {
                crop: {
                    x: crop.x,
                    y: crop.y,
                },

                croppedAreaPixels: croppedAreaPixels
                    ? {
                        x: croppedAreaPixels.x,
                        y: croppedAreaPixels.y,
                        width: croppedAreaPixels.width,
                        height: croppedAreaPixels.height,
                    }
                    : null,

                zoom,
                rotation,
                flipH,
                flipV,
                brightness,
                contrast,
                saturation,
                blur,

                // ⬇️ AGORA VAI COM VALOR REAL
                imageNaturalWidth: naturalWidth,
                imageNaturalHeight: naturalHeight,
            };

            onApply({ editParams });
        } catch (error) {
            console.error(
                "Erro ao salvar parâmetros da imagem:",
                error
            );

            alert(
                "Não foi possível salvar as configurações da imagem."
            );
        } finally {
            setApplying(false);
        }
    };

    /*
     * ============================================================
     * FECHAR
     * ============================================================
     */

    if (!isOpen) {
        return null;
    }

    /*
     * ============================================================
     * FILTROS
     * ============================================================
     */

    const filterValue = `
        brightness(${brightness}%)
        contrast(${contrast}%)
        saturate(${saturation}%)
        blur(${blur}px)
    `;

    const flipScaleX = flipH
        ? -1
        : 1;

    const flipScaleY = flipV
        ? -1
        : 1;

    /*
     * ============================================================
     * RENDER
     * ============================================================
     */

    return createPortal(
        <div
            className="image-editor-overlay"
            onClick={onCancel}
        >
            <div
                className="image-editor-modal"
                onClick={(event) =>
                    event.stopPropagation()
                }
            >
                {/* ==================================================
                    HEADER
                   ================================================== */}

                <div className="image-editor-header">
                    <div className="image-editor-title">
                        <FiSliders size={20} />

                        <h2>
                            Editar Imagem
                        </h2>
                    </div>

                    <div className="image-editor-header-actions">
                        <button
                            type="button"
                            className="image-editor-history-btn"
                            onClick={handleUndo}
                            disabled={!canUndo}
                            title="Desfazer (Ctrl+Z)"
                        >
                            <FiCornerUpLeft
                                size={16}
                            />
                        </button>

                        <button
                            type="button"
                            className="image-editor-history-btn"
                            onClick={handleRedo}
                            disabled={!canRedo}
                            title="Refazer (Ctrl+Y)"
                        >
                            <FiCornerUpRight
                                size={16}
                            />
                        </button>

                        <button
                            type="button"
                            className="image-editor-close"
                            onClick={onCancel}
                            aria-label="Fechar"
                        >
                            <FiX size={20} />
                        </button>
                    </div>
                </div>

                {/* ==================================================
                    GIF BLOQUEADO
                   ================================================== */}

                {blocked ? (
                    <div className="image-editor-blocked">
                        <FiAlertTriangle
                            size={48}
                            color="#f59e0b"
                        />

                        <h3>
                            Edição não disponível
                            para GIF
                        </h3>

                        <p>
                            A edição de GIF
                            animado não é
                            suportada no momento.
                            Para não perder a
                            animação, o GIF será
                            mantido como está.
                        </p>

                        <p className="image-editor-blocked-hint">
                            Você pode remover a
                            imagem e fazer
                            upload novamente
                            de outro formato,
                            se quiser editá-la.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* ==================================================
                            BODY
                           ================================================== */}

                        <div className="image-editor-body">
                            <div
                                className="image-editor-crop-area"
                                style={{
                                    "--editor-filter":
                                        filterValue,

                                    "--editor-flip-x":
                                        flipScaleX,

                                    "--editor-flip-y":
                                        flipScaleY,
                                }}
                            >
                                <Cropper
                                    image={imageSrc}
                                    crop={crop}
                                    zoom={zoom}
                                    rotation={rotation}
                                    aspect={undefined}
                                    onCropChange={
                                        setCrop
                                    }
                                    onZoomChange={
                                        setZoom
                                    }
                                    onCropComplete={
                                        onCropComplete
                                    }
                                    objectFit="contain"
                                    showGrid={true}
                                    restrictPosition={
                                        true
                                    }
                                    style={{
                                        containerStyle: {
                                            background:
                                                "#0a0a0a",
                                        },
                                    }}
                                />
                            </div>

                            {/* ==================================================
                                CONTROLES
                               ================================================== */}

                            <div className="image-editor-controls">
                                {/* ==================================================
                                    AÇÕES
                                   ================================================== */}

                                <div className="image-editor-actions">
                                    <button
                                        type="button"
                                        className="editor-action-btn"
                                        onClick={
                                            handleRotate90
                                        }
                                        title="Rotacionar 90°"
                                    >
                                        <FiRotateCw
                                            size={18}
                                        />

                                        <span>
                                            Rotacionar
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        className="editor-action-btn"
                                        onClick={
                                            handleRotateMinus90
                                        }
                                        title="Rotacionar -90°"
                                    >
                                        <FiRotateCcw
                                            size={18}
                                        />

                                        <span>
                                            -90°
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        className={`editor-action-btn ${flipH
                                            ? "active"
                                            : ""
                                            }`}
                                        onClick={
                                            handleFlipH
                                        }
                                        title="Flip horizontal"
                                    >
                                        <MdFlip
                                            size={18}
                                        />

                                        <span>
                                            Flip H
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        className={`editor-action-btn ${flipV
                                            ? "active"
                                            : ""
                                            }`}
                                        onClick={
                                            handleFlipV
                                        }
                                        title="Flip vertical"
                                    >
                                        <MdFlip
                                            size={18}
                                            style={{
                                                transform:
                                                    "rotate(90deg)",
                                            }}
                                        />

                                        <span>
                                            Flip V
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        className="editor-action-btn editor-action-btn--reset"
                                        onClick={
                                            handleReset
                                        }
                                        title="Resetar tudo"
                                    >
                                        <FiRefreshCw
                                            size={18}
                                        />

                                        <span>
                                            Resetar
                                        </span>
                                    </button>
                                </div>

                                {/* ==================================================
                                    FILTROS
                                   ================================================== */}

                                <div className="image-editor-sliders">
                                    <SliderControl
                                        icon={
                                            <FiSun
                                                size={
                                                    16
                                                }
                                            />
                                        }
                                        label="Brilho"
                                        value={
                                            brightness
                                        }
                                        onChange={
                                            setBrightness
                                        }
                                        min={0}
                                        max={200}
                                    />

                                    <SliderControl
                                        icon={
                                            <FiSliders
                                                size={
                                                    16
                                                }
                                            />
                                        }
                                        label="Contraste"
                                        value={
                                            contrast
                                        }
                                        onChange={
                                            setContrast
                                        }
                                        min={0}
                                        max={200}
                                    />

                                    <SliderControl
                                        icon={
                                            <FiDroplet
                                                size={
                                                    16
                                                }
                                            />
                                        }
                                        label="Saturação"
                                        value={
                                            saturation
                                        }
                                        onChange={
                                            setSaturation
                                        }
                                        min={0}
                                        max={200}
                                    />

                                    <SliderControl
                                        icon={
                                            <MdBlurOn
                                                size={
                                                    16
                                                }
                                            />
                                        }
                                        label="Blur"
                                        value={
                                            blur
                                        }
                                        onChange={
                                            setBlur
                                        }
                                        min={0}
                                        max={20}
                                        step={0.5}
                                    />
                                </div>

                                {/* ==================================================
                                    ZOOM
                                   ================================================== */}

                                <div className="image-editor-zoom">
                                    <label>
                                        Zoom
                                    </label>

                                    <input
                                        type="range"
                                        min={1}
                                        max={3}
                                        step={0.01}
                                        value={
                                            zoom
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            setZoom(
                                                parseFloat(
                                                    event
                                                        .target
                                                        .value
                                                )
                                            )
                                        }
                                    />

                                    <span>
                                        {Math.round(
                                            zoom *
                                            100
                                        )}
                                        %
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* ==================================================
                            FOOTER
                           ================================================== */}

                        <div className="image-editor-footer">
                            <button
                                type="button"
                                className="image-editor-btn image-editor-btn--cancel"
                                onClick={
                                    onCancel
                                }
                                disabled={
                                    applying
                                }
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className="image-editor-btn image-editor-btn--apply"
                                onClick={
                                    handleApply
                                }
                                disabled={
                                    applying
                                }
                            >
                                {applying ? (
                                    <>
                                        <span className="image-editor-spinner" />

                                        Salvando...
                                    </>
                                ) : (
                                    <>
                                        <FiCheck
                                            size={
                                                18
                                            }
                                        />

                                        Aplicar
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}

                {/* ==================================================
                    FOOTER GIF
                   ================================================== */}

                {blocked && (
                    <div className="image-editor-footer">
                        <button
                            type="button"
                            className="image-editor-btn image-editor-btn--cancel"
                            onClick={onCancel}
                        >
                            Fechar
                        </button>
                    </div>
                )}
            </div>
        </div>,

        document.body
    );
}

/*
 * ================================================================
 * SLIDER
 * ================================================================
 */

function SliderControl({
    icon,
    label,
    value,
    onChange,
    min = 0,
    max = 200,
    step = 1,
}) {
    return (
        <div className="image-editor-slider-row">
            <div className="image-editor-slider-label">
                {icon}

                <span>
                    {label}
                </span>
            </div>

            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(event) =>
                    onChange(
                        parseFloat(
                            event.target.value
                        )
                    )
                }
            />

            <span className="image-editor-slider-value">
                {value}
            </span>
        </div>
    );
}

export default ImageEditor;