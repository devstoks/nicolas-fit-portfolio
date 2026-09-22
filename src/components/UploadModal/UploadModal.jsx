import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

import EditedImage from "../EditedImage/EditedImage";
import { uploadFile } from "../../services/api";

import {
    FiImage,
    FiLayout,
    FiPlus,
    FiX,
    FiCheck,
    FiUpload,
    FiTrash2,
    FiEdit2,
} from "react-icons/fi";

import { MdSwapHoriz } from "react-icons/md";

import "./UploadModal.css";

import ImageEditor from "../ImageEditor/ImageEditor";

function UploadModal({
    isOpen,
    onClose,
    onAddContainer,
    editContainer = null,
    validateFileSize = null,
}) {
    const [selectedLayout, setSelectedLayout] = useState("half");

    const [selectedFiles, setSelectedFiles] = useState([]);

    const [previews, setPreviews] = useState([]);

    /*
     * Guarda os parâmetros de edição de cada imagem.
     *
     * IMPORTANTE:
     * Esses parâmetros não representam um novo arquivo.
     * A imagem original continua sendo utilizada.
     */
    const [imageEditParams, setImageEditParams] = useState([]);

    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState("");

    // ============================================================
    // ESTADO DO EDITOR
    // ============================================================

    const [editorState, setEditorState] = useState({
        isOpen: false,
        imageIndex: null,
        imageSrc: "",
        fileName: "",
        mimeType: "image/jpeg",
        initialParams: null,
    });

    const fileInputRef = useRef(null);
    const replaceInputRef = useRef(null);

    const isEditMode = Boolean(editContainer);

    // ============================================================
    // LAYOUTS
    // ============================================================

    const layoutOptions = [
        {
            value: "half",
            label: "Half (1/2)",
            icon: "▐▌",
            description: "2 imagens lado a lado",
            count: 2,
            countLabel: "2 imagens",
        },
        {
            value: "wide",
            label: "Wide (16:9)",
            icon: "▀",
            description: "1 imagem panorâmica",
            count: 1,
            countLabel: "1 imagem",
        },
        {
            value: "third",
            label: "Third (1/3)",
            icon: "▐▀▌",
            description: "3 imagens lado a lado",
            count: 3,
            countLabel: "3 imagens",
        },
        {
            value: "full",
            label: "Full",
            icon: "█",
            description: "1 imagem em destaque",
            count: 1,
            countLabel: "1 imagem",
        },
    ];

    const currentLayout = layoutOptions.find(
        (option) => option.value === selectedLayout
    );

    const requiredCount = currentLayout?.count || 1;

    // ============================================================
    // PARÂMETROS PADRÃO
    // ============================================================

    const getDefaultEditParams = () => {
        return {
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
    };

    // ============================================================
    // NORMALIZAR PARÂMETROS DE EDIÇÃO
    // ============================================================

    const normalizeEditParams = (params = null) => {
        /*
         * O backend agora salva editParams como String JSON.
         *
         * Portanto podemos receber:
         *
         * 1. objeto
         * {
         *   zoom: 1.2
         * }
         *
         * ou:
         *
         * 2. string
         * "{\"zoom\":1.2}"
         */

        if (typeof params === "string") {
            try {
                params = JSON.parse(params);
            } catch (error) {
                console.warn(
                    "⚠️ Não foi possível interpretar editParams:",
                    params
                );

                params = null;
            }
        }

        if (!params) {
            return getDefaultEditParams();
        }

        return {
            crop: {
                x: Number(params.crop?.x) || 0,
                y: Number(params.crop?.y) || 0,
            },

            croppedAreaPixels:
                params.croppedAreaPixels || null,

            zoom:
                Number(params.zoom) > 0
                    ? Number(params.zoom)
                    : 1,

            rotation:
                Number(params.rotation) || 0,

            flipH: Boolean(params.flipH),

            flipV: Boolean(params.flipV),

            brightness:
                Number(params.brightness) || 100,

            contrast:
                Number(params.contrast) || 100,

            saturation:
                Number(params.saturation) || 100,

            blur:
                Number(params.blur) || 0,
        };
    };

    // ============================================================
    // URL DA IMAGEM
    // ============================================================

    const getAbsoluteUrl = (image) => {
        if (!image) {
            return "";
        }

        if (
            image.startsWith("http://") ||
            image.startsWith("https://") ||
            image.startsWith("data:")
        ) {
            return image;
        }

        if (image.startsWith("/uploads/")) {
            return `http://localhost:8080${image}`;
        }

        if (image.startsWith("/")) {
            return `http://localhost:8080${image}`;
        }

        return image;
    };

    // ============================================================
    // ESTILO DA IMAGEM EDITADA
    // ============================================================

    const getEditStyle = (params) => {
        const normalized = normalizeEditParams(params);

        const scaleX = normalized.flipH ? -1 : 1;
        const scaleY = normalized.flipV ? -1 : 1;

        return {
            transform: `
                scale(${normalized.zoom})
                rotate(${normalized.rotation}deg)
                scaleX(${scaleX})
                scaleY(${scaleY})
            `,

            filter: `
                brightness(${normalized.brightness}%)
                contrast(${normalized.contrast}%)
                saturate(${normalized.saturation}%)
                blur(${normalized.blur}px)
            `,

            transformOrigin: "center center",
        };
    };

    // ============================================================
    // VERIFICAR SE A IMAGEM POSSUI EDIÇÃO
    // ============================================================

    const hasImageEdits = (params) => {
        const editParams =
            normalizeEditParams(params);

        return (
            editParams.zoom !== 1 ||
            editParams.rotation !== 0 ||
            editParams.flipH ||
            editParams.flipV ||
            editParams.brightness !== 100 ||
            editParams.contrast !== 100 ||
            editParams.saturation !== 100 ||
            editParams.blur !== 0 ||
            Boolean(
                editParams.croppedAreaPixels
            )
        );
    };

    // ============================================================
    // CARREGAR CONTAINER PARA EDIÇÃO
    // ============================================================

    useEffect(() => {
        if (!editContainer || !isOpen) {
            return;
        }

        setSelectedLayout(
            editContainer.type || "half"
        );

        const images =
            editContainer.images || [];

        const previewUrls = images.map(
            (img) => {
                return getAbsoluteUrl(
                    img.image
                );
            }
        );

        const existingFiles =
            images.map(
                (img, index) => ({
                    id: img.id,

                    url:
                        previewUrls[index] ||
                        img.image,

                    isExisting: true,

                    file: null,

                    originalIndex: index,
                })
            );

        const existingEditParams =
            images.map((img) =>
                normalizeEditParams(
                    img.editParams
                )
            );

        setPreviews(previewUrls);

        setSelectedFiles(
            existingFiles
        );

        setImageEditParams(
            existingEditParams
        );

        setError("");
    }, [editContainer, isOpen]);

    // ============================================================
    // RESET AO FECHAR
    // ============================================================

    useEffect(() => {
        if (!isOpen) {
            resetModal();
        }
    }, [isOpen]);

    // ============================================================
    // BLOQUEAR SCROLL
    // ============================================================

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        document.body.style.overflow =
            "hidden";

        return () => {
            document.body.style.overflow =
                "";
        };
    }, [isOpen]);

    // ============================================================
    // ABRIR EDITOR
    // ============================================================

    const handleOpenEditor = (index) => {
        const fileData =
            selectedFiles[index];

        const previewUrl =
            previews[index];

        if (!previewUrl) {
            return;
        }

        let mimeType =
            "image/jpeg";

        let fileName =
            `imagem-${index + 1}.jpg`;

        if (fileData?.file) {
            mimeType =
                fileData.file.type ||
                "image/jpeg";

            fileName =
                fileData.file.name ||
                fileName;
        } else if (
            previewUrl.startsWith("data:")
        ) {
            const match =
                previewUrl.match(
                    /^data:([^;]+)/
                );

            if (match) {
                mimeType = match[1];
            }
        } else if (
            /\.png(\?.*)?$/i.test(
                previewUrl
            )
        ) {
            mimeType = "image/png";
        } else if (
            /\.gif(\?.*)?$/i.test(
                previewUrl
            )
        ) {
            mimeType = "image/gif";
        } else if (
            /\.webp(\?.*)?$/i.test(
                previewUrl
            )
        ) {
            mimeType = "image/webp";
        }

        setEditorState({
            isOpen: true,

            imageIndex: index,

            imageSrc: previewUrl,

            fileName,

            mimeType,

            initialParams:
                imageEditParams[index] ||
                getDefaultEditParams(),
        });
    };

    // ============================================================
    // FECHAR EDITOR
    // ============================================================

    const handleCloseEditor = () => {
        setEditorState({
            isOpen: false,

            imageIndex: null,

            imageSrc: "",

            fileName: "",

            mimeType: "image/jpeg",

            initialParams: null,
        });
    };

    // ============================================================
    // APLICAR EDIÇÃO
    // ============================================================

    const handleApplyEditor = ({
        editParams,
    }) => {
        const index =
            editorState.imageIndex;

        if (index === null) {
            return;
        }

        const normalizedParams =
            normalizeEditParams(
                editParams
            );

        /*
         * IMPORTANTE:
         *
         * Não transformamos a imagem existente
         * em uma nova imagem.
         *
         * Apenas salvamos os parâmetros.
         */

        setImageEditParams(
            (prev) => {
                const updated = [
                    ...prev,
                ];

                updated[index] =
                    normalizedParams;

                return updated;
            }
        );

        setError("");

        handleCloseEditor();
    };

    // ============================================================
    // SELECIONAR ARQUIVOS NOVOS
    // ============================================================

    const handleFileSelect = (
        event
    ) => {
        const files = Array.from(
            event.target.files
        );

        if (!files.length) {
            return;
        }

        const validFiles = [];

        let hasError = false;

        for (const file of files) {
            if (
                typeof validateFileSize ===
                "function"
            ) {
                if (
                    !validateFileSize(file)
                ) {
                    hasError = true;

                    continue;
                }
            } else {
                const MAX_SIZE =
                    20 * 1024 * 1024;

                if (
                    file.size >
                    MAX_SIZE
                ) {
                    const sizeInMB =
                        (
                            file.size /
                            (1024 * 1024)
                        ).toFixed(2);

                    setError(
                        `A imagem "${file.name}" tem ${sizeInMB}MB e excede o limite de 20MB.`
                    );

                    hasError = true;

                    continue;
                }
            }

            validFiles.push(file);
        }

        if (
            hasError &&
            validFiles.length === 0
        ) {
            event.target.value = "";

            return;
        }

        if (!validFiles.length) {
            event.target.value = "";

            return;
        }

        const totalCurrent =
            selectedFiles.length;

        const remaining =
            requiredCount -
            totalCurrent;

        if (
            remaining === 0 &&
            isEditMode
        ) {
            const existingImages =
                selectedFiles.filter(
                    (file) =>
                        file.isExisting
                );

            if (
                existingImages.length > 0
            ) {
                const confirmMessage =
                    `Todas as ${requiredCount} posições estão ocupadas. Deseja substituir uma imagem existente?`;

                if (
                    !window.confirm(
                        confirmMessage
                    )
                ) {
                    event.target.value =
                        "";

                    return;
                }

                const firstExistingIndex =
                    selectedFiles.findIndex(
                        (file) =>
                            file.isExisting
                    );

                if (
                    firstExistingIndex !==
                    -1
                ) {
                    handleRemoveFile(
                        firstExistingIndex
                    );
                }
            }
        }

        const currentNonExisting =
            selectedFiles.filter(
                (file) =>
                    !file.isExisting
            ).length;

        const newRemaining =
            requiredCount -
            (selectedFiles.length -
                currentNonExisting);

        const filesToAdd =
            validFiles.slice(
                0,
                Math.max(
                    newRemaining,
                    0
                )
            );

        const newFiles =
            filesToAdd.map(
                (file) => ({
                    id: null,

                    url: null,

                    isExisting: false,

                    file,

                    originalIndex: null,
                })
            );

        setSelectedFiles(
            (prev) => [
                ...prev,
                ...newFiles,
            ]
        );

        filesToAdd.forEach(
            (file) => {
                const reader =
                    new FileReader();

                reader.onload = (e) => {
                    setPreviews(
                        (prev) => [
                            ...prev,
                            e.target.result,
                        ]
                    );

                    setImageEditParams(
                        (prev) => [
                            ...prev,
                            getDefaultEditParams(),
                        ]
                    );
                };

                reader.readAsDataURL(file);
            }
        );

        setError("");

        event.target.value = "";
    };

    // ============================================================
    // REMOVER IMAGEM
    // ============================================================

    const handleRemoveFile = (
        index
    ) => {
        const fileToRemove =
            selectedFiles[index];

        if (
            fileToRemove?.isExisting
        ) {
            if (
                !window.confirm(
                    "Remover esta imagem existente? Ela será substituída."
                )
            ) {
                return;
            }
        }

        setSelectedFiles(
            (prev) =>
                prev.filter(
                    (_, i) =>
                        i !== index
                )
        );

        setPreviews(
            (prev) =>
                prev.filter(
                    (_, i) =>
                        i !== index
                )
        );

        setImageEditParams(
            (prev) =>
                prev.filter(
                    (_, i) =>
                        i !== index
                )
        );
    };

    // ============================================================
    // ATUALIZAR / CRIAR CONTAINER
    // ============================================================

    const handleUpload = async () => {
        if (
            selectedFiles.length !==
            requiredCount
        ) {
            setError(
                `Selecione exatamente ${requiredCount} imagem(ns) para o layout ${selectedLayout}.`
            );

            return;
        }

        setUploading(true);

        setError("");

        try {
            const uploadedImages = [];

            for (
                let index = 0;
                index <
                selectedFiles.length;
                index++
            ) {
                const fileData =
                    selectedFiles[index];

                const editParams =
                    normalizeEditParams(
                        imageEditParams[
                        index
                        ]
                    );

                // ====================================================
                // IMAGEM EXISTENTE
                // ====================================================

                if (
                    fileData.isExisting &&
                    fileData.url
                ) {
                    let url =
                        fileData.url;

                    if (
                        url.startsWith(
                            "http://localhost:8080"
                        )
                    ) {
                        url =
                            url.replace(
                                "http://localhost:8080",
                                ""
                            );
                    }

                    uploadedImages.push(
                        {
                            url,

                            /*
                             * Mantemos como objeto internamente.
                             * A conversão para JSON acontece
                             * na montagem do container.
                             */
                            editParams,
                        }
                    );

                    continue;
                }

                // ====================================================
                // IMAGEM NOVA
                // ====================================================

                if (fileData.file) {
                    const url =
                        await uploadFile(
                            fileData.file
                        );

                    uploadedImages.push(
                        {
                            url,

                            editParams,
                        }
                    );

                    continue;
                }

                // ====================================================
                // ERRO
                // ====================================================

                throw new Error(
                    `Dados da imagem ${index + 1} inválidos.`
                );
            }

            // ========================================================
            // MONTAR CONTAINER
            // ========================================================

            const container = {
                id: isEditMode
                    ? editContainer.id
                    : `container-${Date.now()}`,

                type: selectedLayout,

                title: `${selectedLayout.toUpperCase()} Container`,

                images:
                    uploadedImages.map(
                        (
                            imageData,
                            index
                        ) => {
                            const existingImg =
                                isEditMode &&
                                editContainer
                                    ?.images?.[
                                index
                                ];

                            return {
                                id:
                                    existingImg
                                        ?.id ||
                                    `img-${Date.now()}-${index}`,

                                image:
                                    imageData.url,

                                title:
                                    existingImg
                                        ?.title ||
                                    `Imagem ${index + 1}`,

                                caption:
                                    existingImg
                                        ?.caption ||
                                    "",

                                /*
                                 * IMPORTANTE:
                                 *
                                 * O backend ImageRequest agora
                                 * espera String.
                                 *
                                 * Portanto transformamos o objeto
                                 * em JSON aqui.
                                 */
                                editParams:
                                    JSON.stringify(
                                        imageData.editParams
                                    ),
                            };
                        }
                    ),
            };

            console.log(
                "📦 Container pronto para salvar:",
                container
            );

            // ========================================================
            // ENVIAR PARA O PROJECTFORM
            // ========================================================

            if (
                typeof onAddContainer ===
                "function"
            ) {
                onAddContainer(
                    container
                );

                onClose();

                resetModal();
            } else {
                setError(
                    "Erro: função de adicionar container não disponível."
                );
            }
        } catch (err) {
            console.error(
                "❌ Erro no upload:",
                err
            );

            setError(
                err.message ||
                "Falha ao enviar imagens. Tente novamente."
            );
        } finally {
            setUploading(false);
        }
    };

    // ============================================================
    // RESET
    // ============================================================

    const resetModal = () => {
        setSelectedFiles([]);

        setPreviews([]);

        setImageEditParams([]);

        setSelectedLayout("half");

        setError("");

        setUploading(false);

        setEditorState({
            isOpen: false,

            imageIndex: null,

            imageSrc: "",

            fileName: "",

            mimeType: "image/jpeg",

            initialParams: null,
        });

        if (
            fileInputRef.current
        ) {
            fileInputRef.current.value =
                "";
        }

        if (
            replaceInputRef.current
        ) {
            replaceInputRef.current.value =
                "";
        }
    };

    // ============================================================
    // FECHAR MODAL
    // ============================================================

    const handleClose = () => {
        resetModal();

        onClose();
    };

    // ============================================================
    // MUDAR LAYOUT
    // ============================================================

    const handleLayoutChange = (
        layout
    ) => {
        const hasNewFiles =
            selectedFiles.some(
                (file) =>
                    !file.isExisting
            );

        if (
            hasNewFiles &&
            selectedFiles.length > 0
        ) {
            if (
                !window.confirm(
                    "Mudar o layout irá limpar as imagens selecionadas. Continuar?"
                )
            ) {
                return;
            }

            setSelectedFiles([]);

            setPreviews([]);

            setImageEditParams([]);
        }

        setSelectedLayout(layout);

        setError("");

        if (
            fileInputRef.current
        ) {
            fileInputRef.current.value =
                "";
        }

        if (
            replaceInputRef.current
        ) {
            replaceInputRef.current.value =
                "";
        }
    };

    // ============================================================
    // SUBSTITUIR IMAGEM
    // ============================================================

    const handleReplaceImage = (
        index
    ) => {
        if (
            replaceInputRef.current
        ) {
            replaceInputRef.current.value =
                "";

            replaceInputRef.current.dataset.replaceIndex =
                index;

            replaceInputRef.current.click();
        }
    };

    // ============================================================
    // ARQUIVO DE SUBSTITUIÇÃO
    // ============================================================

    const handleReplaceFileSelect = (
        event
    ) => {
        const files = Array.from(
            event.target.files
        );

        if (!files.length) {
            return;
        }

        const file = files[0];

        const index = parseInt(
            event.target.dataset
                .replaceIndex || "0",
            10
        );

        if (
            typeof validateFileSize ===
            "function"
        ) {
            if (
                !validateFileSize(file)
            ) {
                event.target.value =
                    "";

                return;
            }
        } else {
            const MAX_SIZE =
                20 * 1024 * 1024;

            if (
                file.size >
                MAX_SIZE
            ) {
                const sizeInMB =
                    (
                        file.size /
                        (1024 * 1024)
                    ).toFixed(2);

                setError(
                    `A imagem "${file.name}" tem ${sizeInMB}MB e excede o limite de 20MB.`
                );

                event.target.value =
                    "";

                return;
            }
        }

        setSelectedFiles(
            (prev) => {
                const updated = [
                    ...prev,
                ];

                if (updated[index]) {
                    updated[index] = {
                        ...updated[
                        index
                        ],

                        isExisting: false,

                        file,

                        url: null,

                        id: null,
                    };
                }

                return updated;
            }
        );

        const reader =
            new FileReader();

        reader.onload = (e) => {
            setPreviews(
                (prev) => {
                    const updated = [
                        ...prev,
                    ];

                    updated[index] =
                        e.target.result;

                    return updated;
                }
            );

            /*
             * Quando uma imagem existente é
             * substituída, apagamos os parâmetros
             * antigos da imagem anterior.
             */
            setImageEditParams(
                (prev) => {
                    const updated = [
                        ...prev,
                    ];

                    updated[index] =
                        getDefaultEditParams();

                    return updated;
                }
            );
        };

        reader.readAsDataURL(file);

        event.target.value = "";

        setError("");
    };

    // ============================================================
    // MODAL FECHADO
    // ============================================================

    if (!isOpen) {
        return null;
    }

    // ============================================================
    // RENDER
    // ============================================================

    return createPortal(
        <div
            className="upload-modal-overlay"
            onClick={handleClose}
        >
            <div
                className="upload-modal"
                onClick={(e) =>
                    e.stopPropagation()
                }
            >
                {/* ==================================================
                    HEADER
                ================================================== */}

                <div className="upload-modal-header">
                    <div className="upload-modal-title">
                        <FiImage
                            size={24}
                            color="#3b82f6"
                        />

                        <h2>
                            {isEditMode
                                ? "Editar Container"
                                : "Adicionar Container"}
                        </h2>
                    </div>

                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={
                            handleClose
                        }
                    >
                        <FiX size={20} />
                    </button>
                </div>

                {/* ==================================================
                    BODY
                ================================================== */}

                <div className="upload-modal-body">
                    {/* ==================================================
                        LAYOUT
                    ================================================== */}

                    <div className="upload-section">
                        <div className="upload-section-header">
                            <FiLayout size={18} />

                            <label className="upload-label">
                                LAYOUT
                            </label>
                        </div>

                        <div className="layout-grid">
                            {layoutOptions.map(
                                (
                                    option
                                ) => (
                                    <button
                                        key={
                                            option.value
                                        }
                                        type="button"
                                        className={`layout-card ${selectedLayout ===
                                            option.value
                                            ? "active"
                                            : ""
                                            }`}
                                        onClick={() =>
                                            handleLayoutChange(
                                                option.value
                                            )
                                        }
                                    >
                                        <div className="layout-icon-wrapper">
                                            <span className="layout-icon-large">
                                                {
                                                    option.icon
                                                }
                                            </span>
                                        </div>

                                        <span className="layout-label-large">
                                            {
                                                option.label
                                            }
                                        </span>

                                        <span className="layout-description">
                                            {
                                                option.description
                                            }
                                        </span>

                                        <span className="layout-count-badge">
                                            <FiImage
                                                size={
                                                    12
                                                }
                                            />

                                            {
                                                option.countLabel
                                            }
                                        </span>
                                    </button>
                                )
                            )}
                        </div>
                    </div>

                    {/* ==================================================
                        IMAGENS
                    ================================================== */}

                    <div className="upload-section">
                        <div className="upload-status">
                            <div className="upload-status-left">
                                <FiImage
                                    size={
                                        16
                                    }
                                    color="#6b7280"
                                />

                                <span className="upload-status-label">
                                    {
                                        selectedFiles.length
                                    }{" "}
                                    /{" "}
                                    {
                                        requiredCount
                                    }{" "}
                                    imagens
                                    selecionadas
                                </span>
                            </div>

                            <div className="upload-status-right">
                                {selectedFiles.length ===
                                    requiredCount && (
                                        <span className="upload-status-complete">
                                            <FiCheck
                                                size={
                                                    14
                                                }
                                            />

                                            Completo
                                        </span>
                                    )}

                                {isEditMode &&
                                    selectedFiles.some(
                                        (
                                            file
                                        ) =>
                                            file.isExisting
                                    ) && (
                                        <span className="upload-status-existing">
                                            📷{" "}
                                            {
                                                selectedFiles.filter(
                                                    (
                                                        file
                                                    ) =>
                                                        file.isExisting
                                                ).length
                                            }{" "}
                                            existente(s)
                                        </span>
                                    )}
                            </div>
                        </div>

                        <div
                            className={`upload-area ${previews.length >
                                0
                                ? "has-preview"
                                : ""
                                }`}
                            onClick={() => {
                                if (
                                    selectedFiles.length <
                                    requiredCount
                                ) {
                                    fileInputRef.current?.click();
                                }
                            }}
                        >
                            {previews.length >
                                0 ? (
                                <div
                                    className={`previews-grid previews-grid--${selectedLayout}`}
                                >
                                    {previews.map(
                                        (
                                            preview,
                                            index
                                        ) => {
                                            const fileData =
                                                selectedFiles[
                                                index
                                                ];

                                            const isExisting =
                                                fileData?.isExisting ||
                                                false;

                                            const editParams =
                                                imageEditParams[
                                                index
                                                ];

                                            return (
                                                <div
                                                    key={
                                                        index
                                                    }
                                                    className="preview-card"
                                                >
                                                    <div className="preview-card-image-wrapper">
                                                        <EditedImage
                                                            src={preview}
                                                            alt={`Preview ${index + 1}`}
                                                            editParams={editParams}
                                                            className="preview-card-edited-image"
                                                        />

                                                        <div className="preview-card-overlay">
                                                            <span className="preview-card-number">
                                                                #
                                                                {index +
                                                                    1}
                                                            </span>

                                                            {/* EDITAR */}

                                                            <button
                                                                type="button"
                                                                className="preview-card-edit"
                                                                onClick={(
                                                                    e
                                                                ) => {
                                                                    e.stopPropagation();
                                                                    e.preventDefault();

                                                                    handleOpenEditor(
                                                                        index
                                                                    );
                                                                }}
                                                                title="Editar imagem"
                                                            >
                                                                <FiEdit2
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            </button>

                                                            {/* EXISTENTE */}

                                                            {isExisting ? (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        className="preview-card-replace"
                                                                        onClick={(
                                                                            e
                                                                        ) => {
                                                                            e.stopPropagation();
                                                                            e.preventDefault();

                                                                            handleReplaceImage(
                                                                                index
                                                                            );
                                                                        }}
                                                                        title="Substituir imagem"
                                                                    >
                                                                        <MdSwapHoriz
                                                                            size={
                                                                                16
                                                                            }
                                                                        />
                                                                    </button>

                                                                    <span className="preview-card-existing">
                                                                        <FiCheck
                                                                            size={
                                                                                12
                                                                            }
                                                                        />

                                                                        Existente
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    className="preview-card-remove"
                                                                    onClick={(
                                                                        e
                                                                    ) => {
                                                                        e.stopPropagation();
                                                                        e.preventDefault();

                                                                        handleRemoveFile(
                                                                            index
                                                                        );
                                                                    }}
                                                                    title="Remover imagem"
                                                                >
                                                                    <FiTrash2
                                                                        size={
                                                                            16
                                                                        }
                                                                    />
                                                                </button>
                                                            )}
                                                        </div>

                                                        {isExisting && (
                                                            <div className="preview-card-existing-badge">
                                                                📷
                                                                Existente
                                                            </div>
                                                        )}

                                                        {!isExisting && (
                                                            <div className="preview-card-new-badge">
                                                                ✨
                                                                Nova
                                                            </div>
                                                        )}

                                                        {/* INDICA QUE EXISTE EDIÇÃO */}

                                                        {hasImageEdits(
                                                            editParams
                                                        ) && (
                                                                <div className="preview-card-edited-badge">
                                                                    ✨
                                                                    Editada
                                                                </div>
                                                            )}
                                                    </div>

                                                    <span className="preview-card-label">
                                                        {isExisting
                                                            ? `Imagem ${index +
                                                            1
                                                            } (existente)`
                                                            : `Imagem ${index +
                                                            1
                                                            } (nova)`}
                                                    </span>
                                                </div>
                                            );
                                        }
                                    )}

                                    {previews.length <
                                        requiredCount && (
                                            <div
                                                className="preview-card preview-card-placeholder"
                                                onClick={(
                                                    e
                                                ) => {
                                                    e.stopPropagation();

                                                    if (
                                                        selectedFiles.length <
                                                        requiredCount
                                                    ) {
                                                        fileInputRef.current?.click();
                                                    }
                                                }}
                                            >
                                                <div className="preview-card-image-wrapper placeholder-wrapper">
                                                    <FiPlus
                                                        size={
                                                            28
                                                        }
                                                        color="#94a3b8"
                                                    />

                                                    <span className="placeholder-text">
                                                        +
                                                        {requiredCount -
                                                            previews.length}
                                                    </span>
                                                </div>

                                                <span className="preview-card-label">
                                                    Adicionar
                                                    mais
                                                </span>
                                            </div>
                                        )}
                                </div>
                            ) : (
                                <div
                                    className="upload-placeholder"
                                    onClick={(
                                        e
                                    ) => {
                                        e.stopPropagation();

                                        fileInputRef.current?.click();
                                    }}
                                >
                                    <FiImage
                                        size={
                                            48
                                        }
                                        color="#94a3b8"
                                    />

                                    <p>
                                        Clique
                                        para
                                        selecionar{" "}
                                        {
                                            requiredCount
                                        }{" "}
                                        imagem(ns)
                                    </p>

                                    <span>
                                        <FiImage
                                            size={
                                                14
                                            }
                                        />

                                        PNG,
                                        JPG,
                                        WEBP,
                                        GIF até
                                        20MB
                                        cada
                                    </span>

                                    {isEditMode &&
                                        editContainer
                                            ?.images
                                            ?.length >
                                        0 && (
                                            <span className="edit-info">
                                                <MdSwapHoriz
                                                    size={
                                                        14
                                                    }
                                                />

                                                Clique
                                                em{" "}
                                                <strong>
                                                    ↺
                                                </strong>{" "}
                                                para
                                                substituir
                                                uma
                                                imagem
                                                existente
                                            </span>
                                        )}
                                </div>
                            )}
                        </div>

                        <input
                            ref={
                                fileInputRef
                            }
                            type="file"
                            accept="image/*"
                            onChange={
                                handleFileSelect
                            }
                            className="hidden-input"
                            multiple
                        />

                        <input
                            ref={
                                replaceInputRef
                            }
                            type="file"
                            accept="image/*"
                            onChange={
                                handleReplaceFileSelect
                            }
                            className="hidden-input"
                            data-replace-index="0"
                        />
                    </div>

                    {/* ==================================================
                        ERRO
                    ================================================== */}

                    {error && (
                        <div className="upload-error">
                            <FiX
                                size={
                                    16
                                }
                            />

                            {error}
                        </div>
                    )}
                </div>

                {/* ==================================================
                    FOOTER
                ================================================== */}

                <div className="upload-modal-footer">
                    <button
                        type="button"
                        className="modal-btn modal-btn-secondary"
                        onClick={
                            handleClose
                        }
                    >
                        <FiX size={16} />

                        Cancelar
                    </button>

                    <button
                        type="button"
                        className="modal-btn modal-btn-primary"
                        onClick={
                            handleUpload
                        }
                        disabled={
                            selectedFiles.length !==
                            requiredCount ||
                            uploading
                        }
                    >
                        {uploading ? (
                            <>
                                <span className="spinner-small"></span>

                                {isEditMode
                                    ? "Atualizando Container..."
                                    : "Criando Container..."}
                            </>
                        ) : (
                            <>
                                <FiUpload
                                    size={
                                        18
                                    }
                                />

                                {isEditMode
                                    ? `Atualizar Container (${selectedFiles.length} imagens)`
                                    : `Criar Container (${selectedFiles.length} imagens)`}
                            </>
                        )}
                    </button>
                </div>

                {/* ==================================================
                    IMAGE EDITOR
                ================================================== */}

                <ImageEditor
                    isOpen={
                        editorState.isOpen
                    }
                    imageSrc={
                        editorState.imageSrc
                    }
                    fileName={
                        editorState.fileName
                    }
                    mimeType={
                        editorState.mimeType
                    }
                    initialParams={
                        editorState.initialParams
                    }
                    onCancel={
                        handleCloseEditor
                    }
                    onApply={
                        handleApplyEditor
                    }
                />
            </div>
        </div>,
        document.body
    );
}

export default UploadModal;