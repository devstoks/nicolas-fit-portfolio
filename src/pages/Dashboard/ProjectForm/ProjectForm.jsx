import { useHistory } from "../../../hooks/useHistory";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

import { uploadFile } from "../../../services/api";

import {
    createProject,
    updateProject,
    getProjectByIdForAdmin,
} from "../../../services/projectsApi";

import ProjectDetails from "../../../components/ProjectDetails/ProjectDetails";
import GalleryGrid from "../../../components/GalleryGrid/GalelleryGrid";
import UploadModal from "../../../components/UploadModal/UploadModal";
import ErrorModal from "../../../components/ErroModal/ErroModal";
import HighlightWrapper from "../../../components/HighlightWrapper/HighlightWrapper";
import SuccessModal from "../../../components/SuccessModal/SuccessModal";
import ConfirmModal from "../../../components/ConfirmModel/ConfimrModal";
import ImageEditor from "../../../components/ImageEditor/ImageEditor";

import EditedImage from "../../../components/EditedImage/EditedImage";

import "./ProjectForm.css";

// ============================================================
// CONSTANTES
// ============================================================

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const EMPTY_EDIT_PARAMS = {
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

// ============================================================
// HELPERS
// ============================================================

function cloneEditParams(params) {
    if (!params) {
        return null;
    }

    let parsedParams = params;

    // ============================================================
    // O BACKEND PODE DEVOLVER editParams COMO STRING JSON
    // ============================================================

    if (typeof parsedParams === "string") {
        try {
            parsedParams = JSON.parse(parsedParams);
        } catch (error) {
            console.error(
                "❌ Erro ao fazer parse de editParams:",
                parsedParams,
                error
            );

            return null;
        }
    }

    if (
        typeof parsedParams !== "object" ||
        parsedParams === null
    ) {
        return null;
    }

    return {
        crop: {
            x: Number(
                parsedParams.crop?.x ?? 0
            ),
            y: Number(
                parsedParams.crop?.y ?? 0
            ),
        },

        croppedAreaPixels:
            parsedParams.croppedAreaPixels
                ? {
                    x: Number(
                        parsedParams
                            .croppedAreaPixels
                            .x ?? 0
                    ),

                    y: Number(
                        parsedParams
                            .croppedAreaPixels
                            .y ?? 0
                    ),

                    width: Number(
                        parsedParams
                            .croppedAreaPixels
                            .width ?? 0
                    ),

                    height: Number(
                        parsedParams
                            .croppedAreaPixels
                            .height ?? 0
                    ),
                }
                : null,

        zoom:
            typeof parsedParams.zoom ===
                "number"
                ? parsedParams.zoom
                : Number(
                    parsedParams.zoom ?? 1
                ),

        rotation:
            typeof parsedParams.rotation ===
                "number"
                ? parsedParams.rotation
                : Number(
                    parsedParams.rotation ?? 0
                ),

        flipH:
            typeof parsedParams.flipH ===
                "boolean"
                ? parsedParams.flipH
                : Boolean(
                    parsedParams.flipH
                ),

        flipV:
            typeof parsedParams.flipV ===
                "boolean"
                ? parsedParams.flipV
                : Boolean(
                    parsedParams.flipV
                ),

        brightness:
            typeof parsedParams.brightness ===
                "number"
                ? parsedParams.brightness
                : Number(
                    parsedParams.brightness ??
                    100
                ),

        contrast:
            typeof parsedParams.contrast ===
                "number"
                ? parsedParams.contrast
                : Number(
                    parsedParams.contrast ??
                    100
                ),

        saturation:
            typeof parsedParams.saturation ===
                "number"
                ? parsedParams.saturation
                : Number(
                    parsedParams.saturation ??
                    100
                ),

        blur:
            typeof parsedParams.blur ===
                "number"
                ? parsedParams.blur
                : Number(
                    parsedParams.blur ?? 0
                ),
    };
}

function normalizeEditParams(params) {
    if (!params) return null;

    return cloneEditParams(params);
}

function toRelativePath(url) {
    if (!url) return url;

    if (url.startsWith("http://localhost:8080")) {
        return url.replace("http://localhost:8080", "");
    }

    return url;
}

function getAbsoluteUrl(url) {
    if (!url) return "";

    if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
    }

    return `http://localhost:8080${url}`;
}

// ============================================================
// RECONSTRÓI OS CONTAINERS A PARTIR DA LISTA PLANA
// ============================================================

function buildContainersFromImages(orderedImages) {
    const containers = [];

    let i = 0;
    let containerCounter = 0;

    const layoutOf = (img) => img.layout || "half";

    const makeContainer = (type, imgs) => ({
        id: `container-${containerCounter++}`,

        type,

        images: imgs.map((img, idx) => ({
            id: img.id,
            image: img.url,
            title: img.caption || `Imagem ${idx + 1}`,
            caption: img.caption || "",
            editParams: normalizeEditParams(img.editParams),
        })),
    });

    while (i < orderedImages.length) {
        const layout = layoutOf(orderedImages[i]);

        if (
            layout === "half" &&
            i + 1 < orderedImages.length &&
            layoutOf(orderedImages[i + 1]) === "half"
        ) {
            containers.push(
                makeContainer(layout, [
                    orderedImages[i],
                    orderedImages[i + 1],
                ])
            );

            i += 2;
        } else if (
            layout === "third" &&
            i + 2 < orderedImages.length &&
            layoutOf(orderedImages[i + 1]) === "third" &&
            layoutOf(orderedImages[i + 2]) === "third"
        ) {
            containers.push(
                makeContainer(layout, [
                    orderedImages[i],
                    orderedImages[i + 1],
                    orderedImages[i + 2],
                ])
            );

            i += 3;
        } else {
            containers.push(
                makeContainer(layout, [
                    orderedImages[i],
                ])
            );

            i += 1;
        }
    }

    return containers;
}

// ============================================================
// COMPONENT
// ============================================================

function ProjectForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();

    const isEditMode = Boolean(id);

    // ============================================================
    // VALORES INICIAIS
    // ============================================================

    const [initialValues, setInitialValues] = useState({
        title: "",
        description: "",
        category: "",
        published: false,

        thumbnail: "",
        thumbnailEditParams: null,

        backgroundImage: "",
        backgroundEditParams: null,

        containers: [],

        heroImageId: null,
        heroImageUrl: "",
        heroEditParams: null,
    });

    // ============================================================
    // DADOS PRINCIPAIS
    // ============================================================

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [published, setPublished] = useState(false);

    const [thumbnail, setThumbnail] = useState("");
    const [thumbnailParams, setThumbnailParams] = useState(null);

    const [backgroundImage, setBackgroundImage] = useState("");
    const [backgroundParams, setBackgroundParams] = useState(null);

    const [containers, setContainers] = useState([]);

    const [heroImageId, setHeroImageId] = useState(null);
    const [heroImageUrl, setHeroImageUrl] = useState("");
    const [heroParams, setHeroParams] = useState(null);

    // ============================================================
    // ESTADOS DE SALVAMENTO
    // ============================================================

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // ============================================================
    // MODAL DE UPLOAD
    // ============================================================

    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [editingContainer, setEditingContainer] = useState(null);

    // ============================================================
    // MODAL DE ERRO
    // ============================================================

    const [modalError, setModalError] = useState({
        isOpen: false,
        message: "",
    });

    // ============================================================
    // MODAL DE SUCESSO
    // ============================================================

    const [successModal, setSuccessModal] = useState({
        isOpen: false,
        title: "",
        message: "",
        redirectTo: null,
    });

    // ============================================================
    // EDITOR DE IMAGEM
    // ============================================================

    const [editorState, setEditorState] = useState({
        isOpen: false,
        target: null,
        imageSrc: "",
        fileName: "",
        mimeType: "image/jpeg",
        initialParams: null,
        aspect: undefined,
    });

    // ============================================================
    // MODAL DE CONFIRMAÇÃO
    // ============================================================

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        pendingNavigation: null,
        pendingLocation: null,
        message:
            "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas.",
    });

    // ============================================================
    // OUTROS ESTADOS
    // ============================================================

    const [loadingProject, setLoadingProject] =
        useState(isEditMode);

    const [hasChanges, setHasChanges] = useState(false);

    const [highlightedFields, setHighlightedFields] =
        useState({});

    const isInitialLoad = useRef(true);

    const currentLocationRef = useRef(
        location.pathname
    );

    const isRestoringHistoryRef = useRef(false);

    // ============================================================
    // SNAPSHOT COMPLETO
    // ============================================================

    const createSnapshot = () => ({
        title,
        description,
        category,
        published,

        thumbnail,
        thumbnailParams: cloneEditParams(
            thumbnailParams
        ),

        backgroundImage,
        backgroundParams: cloneEditParams(
            backgroundParams
        ),

        containers,

        heroImageId,
        heroImageUrl,

        heroParams: cloneEditParams(heroParams),
    });

    const pageSnapshot = createSnapshot();

    const history = useHistory(pageSnapshot);

    // ============================================================
    // PUSH SNAPSHOT
    // ============================================================

    const pushSnapshot = () => {
        if (isRestoringHistoryRef.current) {
            return;
        }

        history.push(createSnapshot());
    };

    // ============================================================
    // COMPARAÇÃO
    // ============================================================

    const checkForChanges = () => {
        if (loadingProject) {
            return false;
        }

        return (
            title !== initialValues.title ||
            description !== initialValues.description ||
            category !== initialValues.category ||
            published !== initialValues.published ||
            thumbnail !== initialValues.thumbnail ||
            backgroundImage !==
            initialValues.backgroundImage ||
            heroImageId !== initialValues.heroImageId ||
            heroImageUrl !== initialValues.heroImageUrl ||
            JSON.stringify(thumbnailParams) !==
            JSON.stringify(
                initialValues.thumbnailEditParams
            ) ||
            JSON.stringify(backgroundParams) !==
            JSON.stringify(
                initialValues.backgroundEditParams
            ) ||
            JSON.stringify(heroParams) !==
            JSON.stringify(
                initialValues.heroEditParams
            ) ||
            JSON.stringify(containers) !==
            JSON.stringify(initialValues.containers)
        );
    };

    // ============================================================
    // APLICAR SNAPSHOT
    // ============================================================

    const applySnapshot = (snap) => {
        if (!snap) {
            return;
        }

        isRestoringHistoryRef.current = true;

        const now = Date.now();
        const newHighlights = {};

        if (snap.title !== title) {
            newHighlights.title = now;
        }

        if (snap.description !== description) {
            newHighlights.description = now;
        }

        if (snap.category !== category) {
            newHighlights.category = now;
        }

        if (snap.published !== published) {
            newHighlights.published = now;
        }

        if (snap.thumbnail !== thumbnail) {
            newHighlights.thumbnail = now;
        }

        if (
            JSON.stringify(
                snap.thumbnailParams
            ) !== JSON.stringify(thumbnailParams)
        ) {
            newHighlights.thumbnail = now;
        }

        if (
            snap.backgroundImage !==
            backgroundImage
        ) {
            newHighlights.backgroundImage = now;
        }

        if (
            JSON.stringify(
                snap.backgroundParams
            ) !== JSON.stringify(backgroundParams)
        ) {
            newHighlights.backgroundImage = now;
        }

        if (snap.heroImageId !== heroImageId) {
            newHighlights.heroImageId = now;
        }

        if (snap.heroImageUrl !== heroImageUrl) {
            newHighlights.heroImageUrl = now;
        }

        if (
            JSON.stringify(snap.heroParams) !==
            JSON.stringify(heroParams)
        ) {
            newHighlights.heroImageUrl = now;
        }

        const currentContainers = containers || [];
        const nextContainers = snap.containers || [];

        if (
            currentContainers.length !==
            nextContainers.length
        ) {
            nextContainers.forEach((container) => {
                newHighlights[
                    `container:${container.id}`
                ] = now;
            });
        } else {
            const currentIds = currentContainers
                .map((container) => container.id)
                .join(",");

            const nextIds = nextContainers
                .map((container) => container.id)
                .join(",");

            if (currentIds !== nextIds) {
                nextContainers.forEach((container) => {
                    newHighlights[
                        `container:${container.id}`
                    ] = now;
                });
            } else {
                nextContainers.forEach(
                    (nextContainer, index) => {
                        const currentContainer =
                            currentContainers[index];

                        if (!currentContainer) {
                            newHighlights[
                                `container:${nextContainer.id}`
                            ] = now;

                            return;
                        }

                        if (
                            currentContainer.type !==
                            nextContainer.type
                        ) {
                            newHighlights[
                                `container:${nextContainer.id}`
                            ] = now;
                        }

                        const currentImages =
                            currentContainer.images || [];

                        const nextImages =
                            nextContainer.images || [];

                        if (
                            currentImages.length !==
                            nextImages.length
                        ) {
                            newHighlights[
                                `container:${nextContainer.id}`
                            ] = now;

                            return;
                        }

                        nextImages.forEach(
                            (nextImage, imageIndex) => {
                                const currentImage =
                                    currentImages[
                                    imageIndex
                                    ];

                                if (
                                    !currentImage ||
                                    currentImage.id !==
                                    nextImage.id ||
                                    currentImage.image !==
                                    nextImage.image ||
                                    currentImage.caption !==
                                    nextImage.caption ||
                                    JSON.stringify(
                                        currentImage.editParams
                                    ) !==
                                    JSON.stringify(
                                        nextImage.editParams
                                    )
                                ) {
                                    newHighlights[
                                        `img:${nextImage.id}`
                                    ] = now;
                                }
                            }
                        );
                    }
                );
            }
        }

        setHighlightedFields(newHighlights);

        setTitle(snap.title);
        setDescription(snap.description);
        setCategory(snap.category);
        setPublished(snap.published);

        setThumbnail(snap.thumbnail);
        setThumbnailParams(
            cloneEditParams(
                snap.thumbnailParams
            )
        );

        setBackgroundImage(
            snap.backgroundImage
        );

        setBackgroundParams(
            cloneEditParams(
                snap.backgroundParams
            )
        );

        setContainers(snap.containers || []);

        setHeroImageId(snap.heroImageId);
        setHeroImageUrl(snap.heroImageUrl);

        setHeroParams(
            cloneEditParams(snap.heroParams)
        );

        setTimeout(() => {
            isRestoringHistoryRef.current = false;
        }, 0);
    };

    // ============================================================
    // DETECTAR ALTERAÇÕES
    // ============================================================

    useEffect(() => {
        if (isInitialLoad.current) {
            isInitialLoad.current = false;
            return;
        }

        setHasChanges(checkForChanges());
    }, [
        title,
        description,
        category,
        published,

        thumbnail,
        thumbnailParams,

        backgroundImage,
        backgroundParams,

        containers,

        heroImageId,
        heroImageUrl,
        heroParams,
    ]);

    // ============================================================
    // NAVEGAÇÃO
    // ============================================================

    useEffect(() => {
        if (
            location.pathname !==
            currentLocationRef.current
        ) {
            const currentPath =
                currentLocationRef.current;

            currentLocationRef.current =
                location.pathname;

            if (
                hasChanges &&
                !isSubmitting &&
                !saving
            ) {
                setConfirmModal({
                    isOpen: true,
                    pendingLocation:
                        location.pathname,
                    pendingNavigation: () => {
                        navigate(
                            location.pathname
                        );
                    },
                    message:
                        "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas.",
                });

                navigate(currentPath);

                return;
            }
        }
    }, [
        location.pathname,
        hasChanges,
        isSubmitting,
        saving,
        navigate,
    ]);

    // ============================================================
    // CTRL+Z / CTRL+Y
    // ============================================================

    useEffect(() => {
        const handleKeyDown = (event) => {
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

            if (editorState.isOpen) {
                return;
            }

            const tag =
                event.target.tagName;

            if (
                tag === "INPUT" ||
                tag === "TEXTAREA"
            ) {
                return;
            }

            if (
                event.key === "z" &&
                !event.shiftKey
            ) {
                event.preventDefault();

                const snap = history.undo();

                if (snap) {
                    applySnapshot(snap);
                }
            }

            if (
                (event.key === "z" &&
                    event.shiftKey) ||
                event.key === "y"
            ) {
                event.preventDefault();

                const snap = history.redo();

                if (snap) {
                    applySnapshot(snap);
                }
            }
        };

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [editorState.isOpen]);

    // ============================================================
    // BEFOREUNLOAD
    // ============================================================

    useEffect(() => {
        const handleBeforeUnload = (event) => {
            if (
                hasChanges &&
                !isSubmitting &&
                !saving
            ) {
                event.preventDefault();

                event.returnValue =
                    "Você tem alterações não salvas. Tem certeza que deseja sair?";

                return event.returnValue;
            }
        };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {
            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
        };
    }, [
        hasChanges,
        isSubmitting,
        saving,
    ]);

    // ============================================================
    // CONFIRMAÇÃO DE NAVEGAÇÃO
    // ============================================================

    const handleConfirmNavigation = () => {
        if (
            confirmModal.pendingNavigation
        ) {
            confirmModal.pendingNavigation();
        }

        setConfirmModal({
            isOpen: false,
            pendingNavigation: null,
            pendingLocation: null,
            message:
                "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas.",
        });
    };

    const handleCancelNavigation = () => {
        setConfirmModal({
            isOpen: false,
            pendingNavigation: null,
            pendingLocation: null,
            message:
                "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas.",
        });
    };

    // ============================================================
    // UPLOAD MODAL
    // ============================================================

    const handleOpenUploadModal = (
        containerToEdit = null
    ) => {
        setEditingContainer(
            containerToEdit
        );

        setIsUploadModalOpen(true);
    };

    const handleCloseUploadModal = () => {
        setIsUploadModalOpen(false);
        setEditingContainer(null);
    };

    // ============================================================
    // VALIDAR TAMANHO
    // ============================================================

    function validateFileSize(file) {
        if (!file) {
            return false;
        }

        if (file.size > MAX_FILE_SIZE) {
            const sizeInMB = (
                file.size /
                (1024 * 1024)
            ).toFixed(2);

            setModalError({
                isOpen: true,
                message: `A imagem "${file.name}" tem ${sizeInMB}MB e excede o limite máximo de 20MB. Por favor, comprima a imagem ou escolha um arquivo menor.`,
            });

            return false;
        }

        return true;
    }

    // ============================================================
    // MODAIS
    // ============================================================

    const closeModalError = () => {
        setModalError({
            isOpen: false,
            message: "",
        });
    };

    const handleCloseSuccessModal = () => {
        const redirectTo =
            successModal.redirectTo;

        setSuccessModal({
            isOpen: false,
            title: "",
            message: "",
            redirectTo: null,
        });

        if (redirectTo) {
            navigate(redirectTo);
        }
    };

    // ============================================================
    // CARREGAR PROJETO
    // ============================================================

    useEffect(() => {
        if (!isEditMode) {
            const emptyValues = {
                title: "",
                description: "",
                category: "",
                published: false,

                thumbnail: "",
                thumbnailEditParams: null,

                backgroundImage: "",
                backgroundEditParams: null,

                containers: [],

                heroImageId: null,
                heroImageUrl: "",
                heroEditParams: null,
            };

            setTitle("");
            setDescription("");
            setCategory("");
            setPublished(false);

            setThumbnail("");
            setThumbnailParams(null);

            setBackgroundImage("");
            setBackgroundParams(null);

            setContainers([]);

            setHeroImageId(null);
            setHeroImageUrl("");
            setHeroParams(null);

            setInitialValues(emptyValues);

            history.reset({
                title: "",
                description: "",
                category: "",
                published: false,

                thumbnail: "",
                thumbnailParams: null,

                backgroundImage: "",
                backgroundParams: null,

                containers: [],

                heroImageId: null,
                heroImageUrl: "",
                heroParams: null,
            });

            setHasChanges(false);

            isInitialLoad.current = true;

            setLoadingProject(false);

            return;
        }

        setLoadingProject(true);

        getProjectByIdForAdmin(id)
            .then((project) => {
                const newTitle =
                    project.title || "";

                const newDescription =
                    project.description || "";

                const newCategory =
                    project.category || "";

                const newPublished =
                    Boolean(project.published);

                const newThumbnail =
                    toRelativePath(
                        project.thumbnail
                    );

                const newBackgroundImage =
                    toRelativePath(
                        project.backgroundImage
                    );

                const newThumbnailParams =
                    normalizeEditParams(
                        project.thumbnailEditParams
                    );

                const newBackgroundParams =
                    normalizeEditParams(
                        project.backgroundEditParams
                    );

                const orderedImages =
                    [...(project.images || [])].sort(
                        (a, b) =>
                            a.position -
                            b.position
                    );

                const newContainers =
                    buildContainersFromImages(
                        orderedImages
                    );

                let newHeroImageId = null;
                let newHeroImageUrl = "";
                let newHeroParams = null;

                const relativeHero =
                    toRelativePath(
                        project.heroImage
                    );

                const heroImage =
                    orderedImages.find(
                        (img) =>
                            toRelativePath(
                                img.url
                            ) ===
                            relativeHero
                    );

                if (heroImage) {
                    newHeroImageId =
                        heroImage.id;

                    newHeroImageUrl = "";

                    newHeroParams =
                        normalizeEditParams(
                            heroImage.editParams
                        );
                } else if (
                    project.heroImage
                ) {
                    newHeroImageUrl =
                        relativeHero;

                    newHeroImageId = null;

                    newHeroParams =
                        normalizeEditParams(
                            project.heroEditParams
                        );
                }

                setTitle(newTitle);
                setDescription(
                    newDescription
                );
                setCategory(newCategory);
                setPublished(
                    newPublished
                );

                setThumbnail(
                    newThumbnail
                );

                setThumbnailParams(
                    newThumbnailParams
                );

                setBackgroundImage(
                    newBackgroundImage
                );

                setBackgroundParams(
                    newBackgroundParams
                );

                setContainers(
                    newContainers
                );

                setHeroImageId(
                    newHeroImageId
                );

                setHeroImageUrl(
                    newHeroImageUrl
                );

                setHeroParams(
                    newHeroParams
                );

                const loadedValues = {
                    title: newTitle,
                    description:
                        newDescription,
                    category: newCategory,
                    published:
                        newPublished,

                    thumbnail:
                        newThumbnail,

                    thumbnailEditParams:
                        newThumbnailParams,

                    backgroundImage:
                        newBackgroundImage,

                    backgroundEditParams:
                        newBackgroundParams,

                    containers:
                        newContainers,

                    heroImageId:
                        newHeroImageId,

                    heroImageUrl:
                        newHeroImageUrl,

                    heroEditParams:
                        newHeroParams,
                };

                setInitialValues(
                    loadedValues
                );

                history.reset({
                    title: newTitle,
                    description:
                        newDescription,
                    category: newCategory,
                    published:
                        newPublished,

                    thumbnail:
                        newThumbnail,

                    thumbnailParams:
                        newThumbnailParams,

                    backgroundImage:
                        newBackgroundImage,

                    backgroundParams:
                        newBackgroundParams,

                    containers:
                        newContainers,

                    heroImageId:
                        newHeroImageId,

                    heroImageUrl:
                        newHeroImageUrl,

                    heroParams:
                        newHeroParams,
                });

                setHasChanges(false);

                isInitialLoad.current =
                    true;

                currentLocationRef.current =
                    location.pathname;
            })
            .catch((err) => {
                console.error(err);

                setError(
                    "Falha ao carregar o projeto."
                );
            })
            .finally(() => {
                setLoadingProject(false);
            });
    }, [
        id,
        isEditMode,
        location.pathname,
    ]);

    // ============================================================
    // UPLOAD GENÉRICO
    // ============================================================

    async function handleImageUpload(
        event,
        setImageState,
        setParamsState = null
    ) {
        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        if (!validateFileSize(file)) {
            event.target.value = "";
            return;
        }

        try {
            const url =
                await uploadFile(file);

            pushSnapshot();

            setImageState(url);

            if (setParamsState) {
                setParamsState(null);
            }

            setError("");
        } catch (err) {
            console.error(err);

            setError(
                "Falha ao enviar imagem."
            );
        } finally {
            event.target.value = "";
        }
    }

    // ============================================================
    // CONTAINERS
    // ============================================================

    function handleAddContainer(
        container
    ) {
        pushSnapshot();

        const isEditing =
            containers.some(
                (current) =>
                    current.id ===
                    container.id
            );

        if (isEditing) {
            setContainers((prev) =>
                prev.map((current) =>
                    current.id ===
                        container.id
                        ? container
                        : current
                )
            );
        } else {
            setContainers((prev) => [
                ...prev,
                container,
            ]);
        }
    }

    function handleRemoveContainer(
        containerId
    ) {
        pushSnapshot();

        setContainers((prev) =>
            prev.filter(
                (container) =>
                    container.id !==
                    containerId
            )
        );
    }

    function handleEditContainer(
        action,
        data
    ) {
        if (
            action === "moveUp" ||
            action === "moveDown"
        ) {
            handleMoveContainer(
                action === "moveUp"
                    ? "up"
                    : "down",
                data
            );
        } else if (
            action === "edit"
        ) {
            handleOpenUploadModal(data);
        }
    }

    function handleReorderContainers(
        newContainers
    ) {
        pushSnapshot();

        setContainers(newContainers);
    }

    function handleMoveContainer(
        direction,
        containerId
    ) {
        const index =
            containers.findIndex(
                (container) =>
                    container.id ===
                    containerId
            );

        if (index === -1) {
            return;
        }

        const newIndex =
            direction === "up"
                ? index - 1
                : index + 1;

        if (
            newIndex < 0 ||
            newIndex >=
            containers.length
        ) {
            return;
        }

        pushSnapshot();

        const newContainers = [
            ...containers,
        ];

        const [moved] =
            newContainers.splice(
                index,
                1
            );

        newContainers.splice(
            newIndex,
            0,
            moved
        );

        setContainers(
            newContainers
        );
    }

    function handleImageMoveUp(
        containerId,
        imageIndex
    ) {
        if (imageIndex <= 0) {
            return;
        }

        pushSnapshot();

        setContainers((prev) =>
            prev.map((container) => {
                if (
                    container.id !==
                    containerId
                ) {
                    return container;
                }

                const newImages = [
                    ...container.images,
                ];

                [
                    newImages[imageIndex],
                    newImages[
                    imageIndex - 1
                    ],
                ] = [
                        newImages[
                        imageIndex - 1
                        ],
                        newImages[imageIndex],
                    ];

                return {
                    ...container,
                    images: newImages,
                };
            })
        );
    }

    function handleImageMoveDown(
        containerId,
        imageIndex
    ) {
        const container =
            containers.find(
                (item) =>
                    item.id ===
                    containerId
            );

        if (!container) {
            return;
        }

        if (
            imageIndex >=
            container.images.length - 1
        ) {
            return;
        }

        pushSnapshot();

        setContainers((prev) =>
            prev.map((current) => {
                if (
                    current.id !==
                    containerId
                ) {
                    return current;
                }

                const newImages = [
                    ...current.images,
                ];

                [
                    newImages[imageIndex],
                    newImages[
                    imageIndex + 1
                    ],
                ] = [
                        newImages[
                        imageIndex + 1
                        ],
                        newImages[imageIndex],
                    ];

                return {
                    ...current,
                    images: newImages,
                };
            })
        );
    }

    function handleReorderImages(
        containerId,
        oldIndex,
        newIndex
    ) {
        if (
            oldIndex === newIndex
        ) {
            return;
        }

        pushSnapshot();

        setContainers((prev) =>
            prev.map((container) => {
                if (
                    container.id !==
                    containerId
                ) {
                    return container;
                }

                const newImages = [
                    ...container.images,
                ];

                const [moved] =
                    newImages.splice(
                        oldIndex,
                        1
                    );

                newImages.splice(
                    newIndex,
                    0,
                    moved
                );

                return {
                    ...container,
                    images: newImages,
                };
            })
        );
    }

    function handleCaptionChange(
        containerId,
        imageIndex,
        caption
    ) {
        if (
            window.__captionDebounce
        ) {
            clearTimeout(
                window.__captionDebounce
            );
        }

        const snapshotBefore =
            createSnapshot();

        window.__captionDebounce =
            setTimeout(() => {
                history.push(
                    snapshotBefore
                );
            }, 500);

        setContainers((prev) =>
            prev.map((container) => {
                if (
                    container.id !==
                    containerId
                ) {
                    return container;
                }

                const newImages = [
                    ...container.images,
                ];

                const currentImage =
                    newImages[
                    imageIndex
                    ];

                if (!currentImage) {
                    return container;
                }

                newImages[imageIndex] = {
                    ...currentImage,
                    caption,
                    title:
                        currentImage.title ||
                        `Imagem ${imageIndex + 1
                        }`,
                };

                return {
                    ...container,
                    images: newImages,
                };
            })
        );
    }

    // ============================================================
    // HERO
    // ============================================================

    function handleSelectHero(
        imageId
    ) {
        pushSnapshot();

        setHeroImageId((prev) =>
            prev === imageId
                ? null
                : imageId
        );

        setHeroImageUrl("");

        // Procura os parâmetros da imagem
        if (imageId) {
            let foundParams = null;

            for (const container of containers) {
                const image =
                    container.images.find(
                        (img) =>
                            img.id ===
                            imageId
                    );

                if (image) {
                    foundParams =
                        cloneEditParams(
                            image.editParams
                        );

                    break;
                }
            }

            setHeroParams(
                foundParams
            );
        } else {
            setHeroParams(null);
        }
    }

    async function handleHeroUpload(
        event
    ) {
        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        if (!validateFileSize(file)) {
            event.target.value = "";
            return;
        }

        try {
            const url =
                await uploadFile(file);

            pushSnapshot();

            setHeroImageUrl(url);
            setHeroImageId(null);
            setHeroParams(null);

            setError("");
        } catch (err) {
            console.error(err);

            setError(
                "Falha ao enviar hero image."
            );
        } finally {
            event.target.value = "";
        }
    }

    function handleRemoveHero() {
        pushSnapshot();

        setHeroImageUrl("");
        setHeroImageId(null);
        setHeroParams(null);
    }

    // ============================================================
    // FLAT IMAGES
    // ============================================================

    function getFlatImages() {
        const images = [];

        containers.forEach(
            (container) => {
                container.images.forEach(
                    (img) => {
                        images.push({
                            id: img.id,
                            url: img.image,
                            position:
                                images.length,
                            caption:
                                img.caption ||
                                img.title ||
                                "",
                            layout:
                                container.type,

                            editParams:
                                cloneEditParams(
                                    img.editParams
                                ),
                        });
                    }
                );
            }
        );

        return images;
    }

    // ============================================================
    // ACHAR PARÂMETROS DE UMA IMAGEM
    // ============================================================

    function findImageParams(
        imageId
    ) {
        if (!imageId) {
            return null;
        }

        for (const container of containers) {
            const image =
                container.images.find(
                    (img) =>
                        img.id ===
                        imageId
                );

            if (image) {
                return cloneEditParams(
                    image.editParams
                );
            }
        }

        return null;
    }

    // ============================================================
    // ABRIR EDITOR
    // ============================================================

const handleOpenEditor = (
    target,
    currentUrl
) => {
    if (!currentUrl) {
        return;
    }

    const fullUrl = getAbsoluteUrl(currentUrl);

    let initialParams = null;

    // ============================================================
    // ASPECT RATIO DO EDITOR
    // ============================================================

    let editorAspect = undefined;

    /*
     * HERO
     *
     * Desktop:
     * 2.4 / 1
     *
     * No mobile o CSS usa 16 / 9.
     * O crop salvo continua sendo compatível com o
     * formato principal do Hero.
     */
    if (target === "hero") {
        editorAspect = 2.4;
    }

    /*
     * THUMBNAIL
     *
     * Por enquanto deixamos 1:1.
     * Se o preview da thumbnail tiver outro formato,
     * podemos ajustar depois para o formato exato.
     */
    else if (target === "thumbnail") {
        editorAspect = 1;
    }

    /*
     * BACKGROUND
     *
     * Deixamos undefined para permitir crop livre.
     */
    else if (target === "background") {
        editorAspect = undefined;
    }

    /*
     * IMAGENS DOS CONTAINERS
     *
     * O formato depende do layout do container,
     * então por enquanto deixamos livre.
     */
    else if (target.startsWith("img:")) {
        editorAspect = undefined;
    }

    // ============================================================
    // PARÂMETROS EXISTENTES
    // ============================================================

    if (target === "thumbnail") {
        initialParams = cloneEditParams(
            thumbnailParams
        );
    }

    else if (target === "background") {
        initialParams = cloneEditParams(
            backgroundParams
        );
    }

    else if (target === "hero") {
        initialParams = cloneEditParams(
            heroParams
        );
    }

    else if (target.startsWith("img:")) {
        const imgId = target.replace(
            "img:",
            ""
        );

        initialParams = findImageParams(
            imgId
        );
    }

    // ============================================================
    // DESCOBRIR EXTENSÃO
    // ============================================================

    let extension = "jpg";

    try {
        const cleanUrl = currentUrl.split("?")[0];

        const parts = cleanUrl.split(".");

        if (parts.length > 1) {
            const detectedExtension =
                parts[
                    parts.length - 1
                ].toLowerCase();

            if (
                [
                    "jpg",
                    "jpeg",
                    "png",
                    "webp",
                    "gif",
                    "bmp",
                    "avif",
                ].includes(
                    detectedExtension
                )
            ) {
                extension =
                    detectedExtension;
            }
        }
    } catch (error) {
        console.warn(
            "Não foi possível identificar a extensão da imagem:",
            error
        );

        extension = "jpg";
    }

    // ============================================================
    // MIME TYPE
    // ============================================================

    let mimeType = "image/jpeg";

    if (
        extension === "png"
    ) {
        mimeType = "image/png";
    }

    else if (
        extension === "webp"
    ) {
        mimeType = "image/webp";
    }

    else if (
        extension === "gif"
    ) {
        mimeType = "image/gif";
    }

    else if (
        extension === "bmp"
    ) {
        mimeType = "image/bmp";
    }

    else if (
        extension === "avif"
    ) {
        mimeType = "image/avif";
    }

    // ============================================================
    // ABRIR EDITOR
    // ============================================================

    setEditorState({
        isOpen: true,

        target,

        imageSrc: fullUrl,

        fileName: `${target.replace(
            /[:/]/g,
            "-"
        )}.${extension}`,

        mimeType,

        initialParams,

        aspect: editorAspect,
    });
};

    // ============================================================
    // FECHAR EDITOR
    // ============================================================

    const handleCloseEditor = () => {
        setEditorState({
            isOpen: false,
            target: null,
            imageSrc: "",
            fileName: "",
            mimeType: "image/jpeg",
            initialParams: null,
        });
    };

    // ============================================================
    // APLICAR EDITOR
    // ============================================================

    const handleApplyEditor = ({
        editParams,
    }) => {
        const { target } =
            editorState;

        if (
            !target ||
            !editParams
        ) {
            return;
        }

        const normalizedParams =
            cloneEditParams(
                editParams
            );

        pushSnapshot();

        // --------------------------------------------------------
        // THUMBNAIL
        // --------------------------------------------------------

        if (
            target ===
            "thumbnail"
        ) {
            setThumbnailParams(
                normalizedParams
            );
        }

        // --------------------------------------------------------
        // BACKGROUND
        // --------------------------------------------------------

        else if (
            target ===
            "background"
        ) {
            setBackgroundParams(
                normalizedParams
            );
        }

        // --------------------------------------------------------
        // HERO
        // --------------------------------------------------------

        else if (
            target === "hero"
        ) {
            setHeroParams(
                normalizedParams
            );

            // Se for uma hero da galeria,
            // também salva os parâmetros
            // diretamente na imagem.

            if (heroImageId) {
                setContainers((prev) =>
                    prev.map(
                        (container) => ({
                            ...container,
                            images:
                                container.images.map(
                                    (img) =>
                                        img.id ===
                                            heroImageId
                                            ? {
                                                ...img,
                                                editParams:
                                                    normalizedParams,
                                            }
                                            : img
                                ),
                        })
                    )
                );
            }
        }

        // --------------------------------------------------------
        // IMAGEM DA GALERIA
        // --------------------------------------------------------

        else if (
            target.startsWith(
                "img:"
            )
        ) {
            const imageId =
                target.replace(
                    "img:",
                    ""
                );

            setContainers((prev) =>
                prev.map(
                    (container) => ({
                        ...container,

                        images:
                            container.images.map(
                                (img) =>
                                    String(
                                        img.id
                                    ) ===
                                        String(
                                            imageId
                                        )
                                        ? {
                                            ...img,
                                            editParams:
                                                normalizedParams,
                                        }
                                        : img
                            ),
                    })
                )
            );

            // Caso a imagem editada seja
            // a hero selecionada.
            if (
                String(
                    heroImageId
                ) ===
                String(imageId)
            ) {
                setHeroParams(
                    normalizedParams
                );
            }
        }

        handleCloseEditor();
    };

    // ============================================================
    // SUBMIT
    // ============================================================

    async function handleSubmit(
        event
    ) {
        event.preventDefault();

        setError("");
        setIsSubmitting(true);

        if (
            !thumbnail ||
            !backgroundImage
        ) {
            setError(
                "Thumbnail e imagem de fundo são obrigatórias."
            );

            setIsSubmitting(false);

            return;
        }

        setSaving(true);

        try {
            const flatImages =
                getFlatImages();

            let finalHeroImage = "";
            let finalHeroEditParams =
                heroParams;

            if (heroImageUrl) {
                finalHeroImage =
                    heroImageUrl;
            } else if (
                heroImageId
            ) {
                for (const container of containers) {
                    for (const img of container.images) {
                        if (
                            img.id ===
                            heroImageId
                        ) {
                            finalHeroImage =
                                img.image;

                            finalHeroEditParams =
                                cloneEditParams(
                                    img.editParams
                                );

                            break;
                        }
                    }

                    if (
                        finalHeroImage
                    ) {
                        break;
                    }
                }
            }

            const payload = {
                title,
                description,
                category,

                thumbnail,
                thumbnailEditParams:
                    cloneEditParams(
                        thumbnailParams
                    ),

                heroImage:
                    finalHeroImage,

                heroEditParams:
                    cloneEditParams(
                        finalHeroEditParams
                    ),

                backgroundImage,
                backgroundEditParams:
                    cloneEditParams(
                        backgroundParams
                    ),

                published,

                displayOrder: 0,

                images:
                    flatImages,
            };

            console.log(
                "📦 Payload do projeto:",
                payload
            );

            if (isEditMode) {
                await updateProject(
                    id,
                    payload
                );
            } else {
                await createProject(
                    payload
                );
            }

            const savedValues = {
                title,
                description,
                category,
                published,

                thumbnail,

                thumbnailEditParams:
                    cloneEditParams(
                        thumbnailParams
                    ),

                backgroundImage,

                backgroundEditParams:
                    cloneEditParams(
                        backgroundParams
                    ),

                containers,

                heroImageId,
                heroImageUrl,

                heroEditParams:
                    cloneEditParams(
                        finalHeroEditParams
                    ),
            };

            setInitialValues(
                savedValues
            );

            setHasChanges(false);

            history.reset({
                title,
                description,
                category,
                published,

                thumbnail,

                thumbnailParams:
                    cloneEditParams(
                        thumbnailParams
                    ),

                backgroundImage,

                backgroundParams:
                    cloneEditParams(
                        backgroundParams
                    ),

                containers,

                heroImageId,
                heroImageUrl,

                heroParams:
                    cloneEditParams(
                        finalHeroEditParams
                    ),
            });

            setSuccessModal({
                isOpen: true,
                title: isEditMode
                    ? "Projeto atualizado!"
                    : "Projeto criado!",
                message: isEditMode
                    ? "As alterações foram salvas com sucesso."
                    : "Seu novo projeto foi criado com sucesso.",
                redirectTo:
                    "/dashboard/projects",
            });

            setIsSubmitting(false);
            setSaving(false);
        } catch (err) {
            console.error(
                "Erro ao salvar projeto:",
                err
            );

            setError(
                "Falha ao salvar o projeto."
            );

            setIsSubmitting(false);
            setSaving(false);
        }
    }

    // ============================================================
    // HERO SELECIONADA
    // ============================================================

    const hasHeroSelected =
        heroImageId !== null ||
        heroImageUrl !== "";

    // ============================================================
    // LOADING
    // ============================================================

    if (loadingProject) {
        return (
            <p>
                Carregando projeto...
            </p>
        );
    }

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <>
            <form
                onSubmit={handleSubmit}
                className="project-form"
            >
                <div className="project-form-container">
                    {/* ==================================================
                        HEADER
                    ================================================== */}

                    <div className="project-form-header">
                        <h1>
                            {isEditMode
                                ? "Editar Projeto"
                                : "Novo Projeto"}
                        </h1>

                        <p className="subtitle">
                            {isEditMode
                                ? "Atualize as informações do projeto"
                                : "Crie e configure seu novo projeto"}
                        </p>

                        {hasChanges &&
                            !saving && (
                                <div className="unsaved-changes-badge">
                                    <span className="unsaved-dot">
                                        ●
                                    </span>

                                    Alterações
                                    não salvas
                                </div>
                            )}

                        <div className="history-buttons">
                            <button
                                type="button"
                                className="history-btn"
                                onClick={() => {
                                    const snap =
                                        history.undo();

                                    if (
                                        snap
                                    ) {
                                        applySnapshot(
                                            snap
                                        );
                                    }
                                }}
                                disabled={
                                    !history.canUndo
                                }
                                title="Desfazer (Ctrl+Z)"
                            >
                                ↶
                            </button>

                            <button
                                type="button"
                                className="history-btn"
                                onClick={() => {
                                    const snap =
                                        history.redo();

                                    if (
                                        snap
                                    ) {
                                        applySnapshot(
                                            snap
                                        );
                                    }
                                }}
                                disabled={
                                    !history.canRedo
                                }
                                title="Refazer (Ctrl+Y)"
                            >
                                ↷
                            </button>
                        </div>
                    </div>

                    {/* ==================================================
                        GRID
                    ================================================== */}

                    <div className="project-form-grid">
                        <div className="project-form-main">
                            <HighlightWrapper
                                highlight={
                                    highlightedFields.title
                                }
                            >
                                <ProjectDetails
                                    title={title}
                                    setTitle={
                                        setTitle
                                    }
                                    description={
                                        description
                                    }
                                    setDescription={
                                        setDescription
                                    }
                                    category={
                                        category
                                    }
                                    setCategory={
                                        setCategory
                                    }
                                />
                            </HighlightWrapper>

                            <GalleryGrid
                                containers={
                                    containers
                                }
                                onAddContainer={
                                    handleAddContainer
                                }
                                onRemoveContainer={
                                    handleRemoveContainer
                                }
                                onEditContainer={
                                    handleEditContainer
                                }
                                onImageMoveUp={
                                    handleImageMoveUp
                                }
                                onImageMoveDown={
                                    handleImageMoveDown
                                }
                                onSelectHero={
                                    handleSelectHero
                                }
                                heroImageId={
                                    heroImageId
                                }
                                onReorderContainers={
                                    handleReorderContainers
                                }
                                onReorderImages={
                                    handleReorderImages
                                }
                                onCaptionChange={
                                    handleCaptionChange
                                }
                                onOpenUploadModal={
                                    handleOpenUploadModal
                                }
                                highlightedFields={
                                    highlightedFields
                                }

                                /*
                                 * Se o GalleryGrid aceitar
                                 * essa propriedade, ela pode
                                 * usar os parâmetros para
                                 * mostrar visualmente os edits.
                                 */
                                onOpenEditor={
                                    handleOpenEditor
                                }
                            />
                        </div>

                        {/* ==================================================
                            SIDEBAR
                        ================================================== */}

                        <div className="project-form-sidebar">
                            {/* PUBLICAÇÃO */}

                            <div className="sidebar-card">
                                <div className="sidebar-card-header">
                                    <h3>
                                        Publicação
                                    </h3>
                                </div>

                                <div className="sidebar-card-body">
                                    <div className="status-group">
                                        <label className="status-label">
                                            <span className="status-text">
                                                Status
                                            </span>

                                            <span
                                                className={`status-badge ${published
                                                    ? "published"
                                                    : "draft"
                                                    }`}
                                            >
                                                {published
                                                    ? "Publicado"
                                                    : "Rascunho"}
                                            </span>
                                        </label>

                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    published
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    setPublished(
                                                        event
                                                            .target
                                                            .checked
                                                    )
                                                }
                                            />

                                            Publicar
                                            imediatamente
                                        </label>
                                    </div>

                                    {error && (
                                        <div className="error-message">
                                            {
                                                error
                                            }
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        disabled={
                                            saving
                                        }
                                    >
                                        {saving ? (
                                            <>
                                                <span className="spinner" />

                                                Salvando...
                                            </>
                                        ) : isEditMode ? (
                                            "Salvar Alterações"
                                        ) : (
                                            "Salvar Projeto"
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* THUMBNAIL */}

                            <HighlightWrapper
                                highlight={
                                    highlightedFields.thumbnail
                                }
                            >
                                <div className="sidebar-card">
                                    <div className="sidebar-card-header">
                                        <h3>
                                            Thumbnail
                                        </h3>
                                    </div>

                                    <div className="sidebar-card-body">
                                        <div className="image-preview-small">
                                            {thumbnail ? (
                                                <EditedImage
                                                    src={getAbsoluteUrl(thumbnail)}
                                                    alt="Thumbnail"
                                                    editParams={thumbnailParams}
                                                />
                                            ) : (
                                                <div className="empty-preview">
                                                    Nenhuma
                                                    thumbnail
                                                </div>
                                            )}
                                        </div>

                                        <div className="image-actions-horizontal">
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() =>
                                                    document
                                                        .getElementById(
                                                            "thumbnail-upload"
                                                        )
                                                        ?.click()
                                                }
                                            >
                                                Upload
                                            </button>

                                            {thumbnail && (
                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    onClick={() =>
                                                        handleOpenEditor(
                                                            "thumbnail",
                                                            thumbnail
                                                        )
                                                    }
                                                >
                                                    ✎ Editar
                                                </button>
                                            )}

                                            {thumbnail && (
                                                <button
                                                    type="button"
                                                    className="btn-danger"
                                                    onClick={() => {
                                                        pushSnapshot();

                                                        setThumbnail(
                                                            ""
                                                        );

                                                        setThumbnailParams(
                                                            null
                                                        );
                                                    }}
                                                >
                                                    Remover
                                                </button>
                                            )}
                                        </div>

                                        <input
                                            id="thumbnail-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={(
                                                event
                                            ) =>
                                                handleImageUpload(
                                                    event,
                                                    setThumbnail,
                                                    setThumbnailParams
                                                )
                                            }
                                            className="hidden-input"
                                        />

                                        {thumbnailParams && (
                                            <small className="image-edit-info">
                                                ✓ Possui
                                                edições
                                                salvas
                                            </small>
                                        )}
                                    </div>
                                </div>
                            </HighlightWrapper>

                            {/* HERO */}

                            <HighlightWrapper
                                highlight={
                                    highlightedFields.heroImageUrl
                                }
                            >
                                <div className="sidebar-card">
                                    <div className="sidebar-card-header">
                                        <h3>
                                            Hero Image
                                        </h3>
                                    </div>

                                    <div className="sidebar-card-body">
                                        <div className="image-preview-small hero-preview">
                                            {heroImageUrl ? (
                                                <EditedImage
                                                    src={getAbsoluteUrl(heroImageUrl)}
                                                    alt="Hero Custom"
                                                    editParams={heroParams}
                                                />
                                            ) : heroImageId ? (
                                                <>
                                                    {containers.map(
                                                        (
                                                            container
                                                        ) =>
                                                            container.images
                                                                .filter(
                                                                    (
                                                                        img
                                                                    ) =>
                                                                        img.id ===
                                                                        heroImageId
                                                                )
                                                                .map(
                                                                    (
                                                                        img
                                                                    ) => (
                                                                        <EditedImage
                                                                            key={img.id}
                                                                            src={getAbsoluteUrl(img.image)}
                                                                            alt={
                                                                                img.caption ||
                                                                                "Hero"
                                                                            }
                                                                            editParams={img.editParams}
                                                                        />
                                                                    )
                                                                )
                                                    )}

                                                    <div className="hero-badge">
                                                        HERO
                                                    </div>

                                                    <div className="hero-source-badge">
                                                        Galeria
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="empty-preview">
                                                    Nenhuma
                                                    hero
                                                    selecionada
                                                </div>
                                            )}
                                        </div>

                                        {heroImageId && (
                                            <p className="hero-info">
                                                Hero
                                                selecionada
                                                da
                                                galeria
                                            </p>
                                        )}

                                        {heroImageUrl && (
                                            <p className="hero-info hero-custom-info">
                                                Hero
                                                personalizada
                                                (upload)
                                            </p>
                                        )}

                                        <div className="hero-actions">
                                            <div className="hero-actions-buttons">
                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    onClick={() =>
                                                        document
                                                            .getElementById(
                                                                "hero-upload"
                                                            )
                                                            ?.click()
                                                    }
                                                >
                                                    {heroImageUrl
                                                        ? "Substituir"
                                                        : "Upload Hero"}
                                                </button>

                                                {hasHeroSelected && (
                                                    <button
                                                        type="button"
                                                        className="btn-secondary"
                                                        onClick={() => {
                                                            const url =
                                                                heroImageUrl ||
                                                                (() => {
                                                                    for (const container of containers) {
                                                                        const img =
                                                                            container.images.find(
                                                                                (
                                                                                    item
                                                                                ) =>
                                                                                    item.id ===
                                                                                    heroImageId
                                                                            );

                                                                        if (
                                                                            img
                                                                        ) {
                                                                            return img.image;
                                                                        }
                                                                    }

                                                                    return null;
                                                                })();

                                                            if (
                                                                url
                                                            ) {
                                                                handleOpenEditor(
                                                                    "hero",
                                                                    url
                                                                );
                                                            }
                                                        }}
                                                    >
                                                        ✎ Editar
                                                    </button>
                                                )}

                                                {hasHeroSelected && (
                                                    <button
                                                        type="button"
                                                        className="btn-danger"
                                                        onClick={
                                                            handleRemoveHero
                                                        }
                                                    >
                                                        Remover
                                                    </button>
                                                )}
                                            </div>

                                            <input
                                                id="hero-upload"
                                                type="file"
                                                accept="image/*"
                                                onChange={
                                                    handleHeroUpload
                                                }
                                                className="hidden-input"
                                            />
                                        </div>

                                        {heroParams && (
                                            <small className="image-edit-info">
                                                ✓ Possui
                                                edições
                                                salvas
                                            </small>
                                        )}

                                        <p className="hero-hint">
                                            Clique no
                                            ícone ★ em
                                            uma imagem
                                            da galeria
                                            para
                                            selecioná-la
                                            como Hero,
                                            ou faça
                                            upload de
                                            uma imagem
                                            personalizada
                                            acima.
                                        </p>
                                    </div>
                                </div>
                            </HighlightWrapper>

                            {/* BACKGROUND */}

                            <HighlightWrapper
                                highlight={
                                    highlightedFields.backgroundImage
                                }
                            >
                                <div className="sidebar-card">
                                    <div className="sidebar-card-header">
                                        <h3>
                                            Background
                                        </h3>
                                    </div>

                                    <div className="sidebar-card-body">
                                        <div className="image-preview-small">
                                            {backgroundImage ? (
                                                <EditedImage
                                                    src={getAbsoluteUrl(backgroundImage)}
                                                    alt="Background"
                                                    editParams={backgroundParams}
                                                />
                                            ) : (
                                                <div className="empty-preview">
                                                    Nenhum
                                                    background
                                                </div>
                                            )}
                                        </div>

                                        <div className="image-actions-horizontal">
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() =>
                                                    document
                                                        .getElementById(
                                                            "background-upload"
                                                        )
                                                        ?.click()
                                                }
                                            >
                                                Upload
                                            </button>

                                            {backgroundImage && (
                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    onClick={() =>
                                                        handleOpenEditor(
                                                            "background",
                                                            backgroundImage
                                                        )
                                                    }
                                                >
                                                    ✎ Editar
                                                </button>
                                            )}

                                            {backgroundImage && (
                                                <button
                                                    type="button"
                                                    className="btn-danger"
                                                    onClick={() => {
                                                        pushSnapshot();

                                                        setBackgroundImage(
                                                            ""
                                                        );

                                                        setBackgroundParams(
                                                            null
                                                        );
                                                    }}
                                                >
                                                    Remover
                                                </button>
                                            )}
                                        </div>

                                        <input
                                            id="background-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={(
                                                event
                                            ) =>
                                                handleImageUpload(
                                                    event,
                                                    setBackgroundImage,
                                                    setBackgroundParams
                                                )
                                            }
                                            className="hidden-input"
                                        />

                                        {backgroundParams && (
                                            <small className="image-edit-info">
                                                ✓ Possui
                                                edições
                                                salvas
                                            </small>
                                        )}
                                    </div>
                                </div>
                            </HighlightWrapper>
                        </div>
                    </div>
                </div>
            </form>

            {/* ==================================================
                UPLOAD MODAL
            ================================================== */}

            <UploadModal
                isOpen={
                    isUploadModalOpen
                }
                onClose={
                    handleCloseUploadModal
                }
                onAddContainer={
                    handleAddContainer
                }
                editContainer={
                    editingContainer
                }
                validateFileSize={
                    validateFileSize
                }
            />

            {/* ==================================================
                ERROR MODAL
            ================================================== */}

            <ErrorModal
                isOpen={
                    modalError.isOpen
                }
                onClose={
                    closeModalError
                }
                message={
                    modalError.message
                }
            />

            {/* ==================================================
                CONFIRM MODAL
            ================================================== */}

            <ConfirmModal
                isOpen={
                    confirmModal.isOpen
                }
                onClose={
                    handleCancelNavigation
                }
                onConfirm={
                    handleConfirmNavigation
                }
                title="Alterações não salvas"
                message={
                    confirmModal.message
                }
            />

            {/* ==================================================
                SUCCESS MODAL
            ================================================== */}

            <SuccessModal
                isOpen={
                    successModal.isOpen
                }
                onClose={
                    handleCloseSuccessModal
                }
                title={
                    successModal.title
                }
                message={
                    successModal.message
                }
            />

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
        </>
    );
}

export default ProjectForm;