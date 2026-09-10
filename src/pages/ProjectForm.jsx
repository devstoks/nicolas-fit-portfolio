import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { uploadFile } from "../services/api";
import {
    createProject,
    updateProject,
    getProjectByIdForAdmin,
} from "../services/projectsApi";
import ProjectDetails from "../components/ProjectDetails/ProjectDetails";
import GalleryGrid from "../components/GalleryGrid/GalelleryGrid";
import UploadModal from "../components/UploadModal/UploadModal";
import ErrorModal from "../components/ErroModal/erroModal";
import ConfirmModal from "../components/ConfirmModel/ConfimrModal";
import "./ProjectForm.css";

// Remove o prefixo absoluto
function toRelativePath(url) {
    if (!url) return url;
    if (url.startsWith("http://localhost:8080")) {
        return url.replace("http://localhost:8080", "");
    }
    return url;
}

// ============================================================
// RECONSTRÓI OS CONTAINERS A PARTIR DA LISTA PLANA DE IMAGENS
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
                makeContainer(layout, [orderedImages[i], orderedImages[i + 1]])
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
            containers.push(makeContainer(layout, [orderedImages[i]]));
            i += 1;
        }
    }

    return containers;
}

function ProjectForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const isEditMode = Boolean(id);

    // Limite de tamanho: 5MB
    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    // Valores iniciais para comparação
    const [initialValues, setInitialValues] = useState({
        title: "",
        description: "",
        category: "",
        published: false,
        thumbnail: "",
        backgroundImage: "",
        containers: [],
        heroImageId: null,
        heroImageUrl: "",
    });

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [published, setPublished] = useState(false);
    const [thumbnail, setThumbnail] = useState("");
    const [backgroundImage, setBackgroundImage] = useState("");
    const [containers, setContainers] = useState([]);
    const [heroImageId, setHeroImageId] = useState(null);
    const [heroImageUrl, setHeroImageUrl] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Estado para o modal de upload
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [editingContainer, setEditingContainer] = useState(null);

    // Estado para o modal de erro
    const [modalError, setModalError] = useState({
        isOpen: false,
        message: ""
    });

    // Estado para o modal de confirmação de saída
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        pendingNavigation: null,
        pendingLocation: null,
        message: "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas."
    });

    const [loadingProject, setLoadingProject] = useState(isEditMode);
    const [hasChanges, setHasChanges] = useState(false);
    
    // Flag para controlar quando o projeto foi carregado
    const isInitialLoad = useRef(true);
    // Guarda a localização atual para detectar mudanças de rota
    const currentLocationRef = useRef(location.pathname);

    // ============================================================
    // FUNÇÃO PARA COMPARAR SE HOUVE MUDANÇAS
    // ============================================================
    const checkForChanges = () => {
        if (loadingProject) return false;

        const hasTitleChanged = title !== initialValues.title;
        const hasDescriptionChanged = description !== initialValues.description;
        const hasCategoryChanged = category !== initialValues.category;
        const hasPublishedChanged = published !== initialValues.published;
        const hasThumbnailChanged = thumbnail !== initialValues.thumbnail;
        const hasBackgroundChanged = backgroundImage !== initialValues.backgroundImage;
        const hasHeroImageIdChanged = heroImageId !== initialValues.heroImageId;
        const hasHeroImageUrlChanged = heroImageUrl !== initialValues.heroImageUrl;
        const hasContainersChanged = JSON.stringify(containers) !== JSON.stringify(initialValues.containers);

        return hasTitleChanged ||
            hasDescriptionChanged ||
            hasCategoryChanged ||
            hasPublishedChanged ||
            hasThumbnailChanged ||
            hasBackgroundChanged ||
            hasHeroImageIdChanged ||
            hasHeroImageUrlChanged ||
            hasContainersChanged;
    };

    // ============================================================
    // DETECTA MUDANÇAS REAIS
    // ============================================================
    useEffect(() => {
        if (isInitialLoad.current) {
            isInitialLoad.current = false;
            return;
        }

        const hasRealChanges = checkForChanges();
        setHasChanges(hasRealChanges);
    }, [
        title,
        description,
        category,
        published,
        thumbnail,
        backgroundImage,
        containers,
        heroImageId,
        heroImageUrl
    ]);

    // ============================================================
    // DETECTA TENTATIVAS DE NAVEGAÇÃO (SIDEBAR, LINKS, ETC)
    // ============================================================
    useEffect(() => {
        if (location.pathname !== currentLocationRef.current) {
            const currentPath = currentLocationRef.current;
            currentLocationRef.current = location.pathname;

            if (hasChanges && !isSubmitting && !saving) {
                setConfirmModal({
                    isOpen: true,
                    pendingLocation: location.pathname,
                    pendingNavigation: () => {
                        navigate(location.pathname);
                    },
                    message: "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas."
                });
                
                navigate(currentPath);
                return;
            }
        }
    }, [location.pathname, hasChanges, isSubmitting, saving, navigate]);

    // ============================================================
    // INTERCEPTA NAVEGAÇÃO PROGRAMÁTICA (useNavigate)
    // ============================================================
    useEffect(() => {
        let unblock = null;
        
        if (navigate && hasChanges && !isSubmitting && !saving) {
            unblock = navigate((toLocation) => {
                if (confirmModal.isOpen) {
                    return true;
                }

                setConfirmModal({
                    isOpen: true,
                    pendingLocation: toLocation.pathname,
                    pendingNavigation: () => {
                        if (unblock) {
                            unblock();
                        }
                        navigate(toLocation.pathname);
                    },
                    message: "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas."
                });
                
                return false;
            });
        }

        return () => {
            if (unblock) {
                unblock();
            }
        };
    }, [hasChanges, isSubmitting, saving, navigate, confirmModal.isOpen]);

    // ============================================================
    // BLOQUEIA FECHAMENTO DA PÁGINA (NAVEGADOR)
    // ============================================================
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (hasChanges && !isSubmitting && !saving) {
                e.preventDefault();
                e.returnValue = "Você tem alterações não salvas. Tem certeza que deseja sair?";
                return e.returnValue;
            }
        };

        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, [hasChanges, isSubmitting, saving]);

    // ============================================================
    // FUNÇÕES DO MODAL DE CONFIRMAÇÃO
    // ============================================================
    const handleConfirmNavigation = () => {
        if (confirmModal.pendingNavigation) {
            confirmModal.pendingNavigation();
        }
        setConfirmModal({
            isOpen: false,
            pendingNavigation: null,
            pendingLocation: null,
            message: "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas."
        });
    };

    const handleCancelNavigation = () => {
        if (confirmModal.pendingLocation) {
            currentLocationRef.current = confirmModal.pendingLocation;
        }
        setConfirmModal({
            isOpen: false,
            pendingNavigation: null,
            pendingLocation: null,
            message: "Você tem alterações não salvas. Tem certeza que deseja sair? Todas as mudanças serão perdidas."
        });
    };

    // ============================================================
    // FUNÇÕES DO MODAL DE UPLOAD
    // ============================================================
    const handleOpenUploadModal = (containerToEdit = null) => {
        console.log("📦 Abrindo modal com container:", containerToEdit);
        setEditingContainer(containerToEdit);
        setIsUploadModalOpen(true);
    };

    const handleCloseUploadModal = () => {
        console.log("🔒 Fechando modal de upload");
        setIsUploadModalOpen(false);
        setEditingContainer(null);
    };

    // ============================================================
    // FUNÇÃO PARA VALIDAR TAMANHO DO ARQUIVO
    // ============================================================
    function validateFileSize(file) {
        if (file.size > MAX_FILE_SIZE) {
            const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
            const maxSizeInMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
            setModalError({
                isOpen: true,
                message: `A imagem "${file.name}" tem ${sizeInMB}MB e excede o limite máximo de ${maxSizeInMB}MB. Por favor, comprima a imagem ou escolha um arquivo menor.`
            });
            return false;
        }
        return true;
    }

    // Função para fechar o modal de erro
    function closeModalError() {
        setModalError({ isOpen: false, message: "" });
    }

    // ============================================================
    // CARREGAR PROJETO
    // ============================================================
    useEffect(() => {
        if (!isEditMode) {
            setInitialValues({
                title: "",
                description: "",
                category: "",
                published: false,
                thumbnail: "",
                backgroundImage: "",
                containers: [],
                heroImageId: null,
                heroImageUrl: "",
            });
            setHasChanges(false);
            isInitialLoad.current = true;
            setLoadingProject(false);
            return;
        }

        getProjectByIdForAdmin(id)
            .then((project) => {
                const newTitle = project.title;
                const newDescription = project.description;
                const newCategory = project.category || "";
                const newPublished = project.published;
                const newThumbnail = toRelativePath(project.thumbnail);
                const newBackgroundImage = toRelativePath(project.backgroundImage);

                const orderedImages = [...project.images].sort(
                    (a, b) => a.position - b.position
                );

                const newContainers = buildContainersFromImages(orderedImages);

                let newHeroImageId = null;
                let newHeroImageUrl = "";

                const heroImage = orderedImages.find(
                    (img) => img.url === toRelativePath(project.heroImage)
                );
                if (heroImage) {
                    newHeroImageId = heroImage.id;
                    newHeroImageUrl = "";
                } else if (project.heroImage) {
                    newHeroImageUrl = toRelativePath(project.heroImage);
                    newHeroImageId = null;
                }

                setTitle(newTitle);
                setDescription(newDescription);
                setCategory(newCategory);
                setPublished(newPublished);
                setThumbnail(newThumbnail);
                setBackgroundImage(newBackgroundImage);
                setContainers(newContainers);
                setHeroImageId(newHeroImageId);
                setHeroImageUrl(newHeroImageUrl);

                setInitialValues({
                    title: newTitle,
                    description: newDescription,
                    category: newCategory,
                    published: newPublished,
                    thumbnail: newThumbnail,
                    backgroundImage: newBackgroundImage,
                    containers: newContainers,
                    heroImageId: newHeroImageId,
                    heroImageUrl: newHeroImageUrl,
                });

                setHasChanges(false);
                isInitialLoad.current = true;
                currentLocationRef.current = location.pathname;
            })
            .catch(() => {
                setError("Falha ao carregar o projeto.");
            })
            .finally(() => setLoadingProject(false));
    }, [id, isEditMode, location.pathname]);

    // ============================================================
    // FUNÇÕES DE UPLOAD E CONTAINERS
    // ============================================================
    async function handleImageUpload(event, setImageState) {
        const file = event.target.files[0];
        if (!file) return;

        if (!validateFileSize(file)) {
            event.target.value = '';
            return;
        }

        try {
            const url = await uploadFile(file);
            setImageState(url);
            setError("");
        } catch (err) {
            setError("Falha ao enviar imagem.");
        }
    }

    function handleAddContainer(container) {
        console.log("📥 Container recebido no ProjectForm:", container);
        const isEditing = containers.some(c => c.id === container.id);

        if (isEditing) {
            setContainers(prev =>
                prev.map(c => c.id === container.id ? container : c)
            );
        } else {
            setContainers(prev => [...prev, container]);
        }
    }

    function handleRemoveContainer(containerId) {
        setContainers(prev => prev.filter(c => c.id !== containerId));
    }

    // ============================================================
    // FUNÇÃO DE EDIÇÃO DE CONTAINER - CORRIGIDA
    // ============================================================
    function handleEditContainer(action, data) {
        console.log("✏️ Action recebida:", action);
        console.log("📦 Data recebida:", data);
        
        if (action === 'moveUp' || action === 'moveDown') {
            handleMoveContainer(action === 'moveUp' ? 'up' : 'down', data);
        } else if (action === 'edit') {
            console.log("📝 Editando container:", data);
            // ABRE O MODAL DE UPLOAD COM O CONTAINER PARA EDIÇÃO
            handleOpenUploadModal(data);
        } else {
            console.warn("⚠️ Ação desconhecida:", action);
        }
    }

    function handleReorderContainers(newContainers) {
        setContainers(newContainers);
    }

    function handleMoveContainer(direction, containerId) {
        const index = containers.findIndex(c => c.id === containerId);
        if (index === -1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= containers.length) return;

        const newContainers = [...containers];
        const [moved] = newContainers.splice(index, 1);
        newContainers.splice(newIndex, 0, moved);
        setContainers(newContainers);
    }

    function handleImageMoveUp(containerId, imageIndex) {
        setContainers((prev) =>
            prev.map((container) => {
                if (container.id === containerId) {
                    const newImages = [...container.images];
                    if (imageIndex > 0) {
                        [newImages[imageIndex], newImages[imageIndex - 1]] = [
                            newImages[imageIndex - 1],
                            newImages[imageIndex],
                        ];
                    }
                    return { ...container, images: newImages };
                }
                return container;
            })
        );
    }

    function handleImageMoveDown(containerId, imageIndex) {
        setContainers((prev) =>
            prev.map((container) => {
                if (container.id === containerId) {
                    const newImages = [...container.images];
                    if (imageIndex < container.images.length - 1) {
                        [newImages[imageIndex], newImages[imageIndex + 1]] = [
                            newImages[imageIndex + 1],
                            newImages[imageIndex],
                        ];
                    }
                    return { ...container, images: newImages };
                }
                return container;
            })
        );
    }

    function handleReorderImages(containerId, oldIndex, newIndex) {
        setContainers((prev) =>
            prev.map((container) => {
                if (container.id === containerId) {
                    const newImages = [...container.images];
                    const [moved] = newImages.splice(oldIndex, 1);
                    newImages.splice(newIndex, 0, moved);
                    return { ...container, images: newImages };
                }
                return container;
            })
        );
    }

    function handleCaptionChange(containerId, imageIndex, caption) {
        setContainers((prev) =>
            prev.map((container) => {
                if (container.id === containerId) {
                    const newImages = [...container.images];
                    newImages[imageIndex] = {
                        ...newImages[imageIndex],
                        caption: caption,
                        title: newImages[imageIndex].title || `Imagem ${imageIndex + 1}`
                    };
                    return { ...container, images: newImages };
                }
                return container;
            })
        );
    }

    function handleSelectHero(imageId) {
        setHeroImageId((prev) => (prev === imageId ? null : imageId));
        setHeroImageUrl("");
    }

    async function handleHeroUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!validateFileSize(file)) {
            event.target.value = '';
            return;
        }

        try {
            const url = await uploadFile(file);
            setHeroImageUrl(url);
            setHeroImageId(null);
            setError("");
        } catch (err) {
            setError("Falha ao enviar hero image.");
        }
    }

    function handleRemoveHero() {
        setHeroImageUrl("");
        setHeroImageId(null);
    }

    function getFlatImages() {
        const images = [];
        containers.forEach((container) => {
            container.images.forEach((img) => {
                images.push({
                    url: img.image,
                    position: images.length,
                    caption: img.caption || img.title || "",
                    layout: container.type,
                });
            });
        });
        return images;
    }

    // ============================================================
    // HANDLE SUBMIT - SALVAR PROJETO
    // ============================================================
    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        if (!thumbnail || !backgroundImage) {
            setError("Thumbnail e imagem de fundo são obrigatórias.");
            setIsSubmitting(false);
            return;
        }

        setSaving(true);
        try {
            const flatImages = getFlatImages();

            let finalHeroImage = "";
            
            if (heroImageUrl) {
                finalHeroImage = heroImageUrl;
            } else if (heroImageId) {
                for (const container of containers) {
                    for (const img of container.images) {
                        if (img.id === heroImageId) {
                            finalHeroImage = img.image;
                            break;
                        }
                    }
                    if (finalHeroImage) break;
                }
            }

            const payload = {
                title,
                description,
                category,
                thumbnail,
                heroImage: finalHeroImage,
                backgroundImage,
                published,
                displayOrder: 0,
                images: flatImages,
            };

            if (isEditMode) {
                await updateProject(id, payload);
            } else {
                await createProject(payload);
            }

            setInitialValues({
                title,
                description,
                category,
                published,
                thumbnail,
                backgroundImage,
                containers,
                heroImageId,
                heroImageUrl,
            });

            setHasChanges(false);
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            setError("Falha ao salvar o projeto.");
        } finally {
            setSaving(false);
            setIsSubmitting(false);
        }
    }

    const hasHeroSelected = heroImageId !== null || heroImageUrl !== "";

    if (loadingProject) {
        return <p>Carregando projeto...</p>;
    }

    return (
        <>
            <form onSubmit={handleSubmit} className="project-form">
                <div className="project-form-container">
                    <div className="project-form-header">
                        <h1>{isEditMode ? "Editar Projeto" : "Novo Projeto"}</h1>
                        <p className="subtitle">
                            {isEditMode ? "Atualize as informações do projeto" : "Crie e configure seu novo projeto"}
                        </p>
                        {hasChanges && !saving && (
                            <div className="unsaved-changes-badge">
                                <span className="unsaved-dot">●</span>
                                Alterações não salvas
                            </div>
                        )}
                    </div>

                    <div className="project-form-grid">
                        <div className="project-form-main">
                            <ProjectDetails
                                title={title}
                                setTitle={setTitle}
                                description={description}
                                setDescription={setDescription}
                                category={category}
                                setCategory={setCategory}
                            />

                            <GalleryGrid
                                containers={containers}
                                onAddContainer={handleAddContainer}
                                onRemoveContainer={handleRemoveContainer}
                                onEditContainer={handleEditContainer}
                                onImageMoveUp={handleImageMoveUp}
                                onImageMoveDown={handleImageMoveDown}
                                onSelectHero={handleSelectHero}
                                heroImageId={heroImageId}
                                onReorderContainers={handleReorderContainers}
                                onReorderImages={handleReorderImages}
                                onCaptionChange={handleCaptionChange}
                                onOpenUploadModal={handleOpenUploadModal}
                            />
                        </div>

                        <div className="project-form-sidebar">
                            {/* Publicação */}
                            <div className="sidebar-card">
                                <div className="sidebar-card-header">
                                    <h3>Publicação</h3>
                                </div>
                                <div className="sidebar-card-body">
                                    <div className="status-group">
                                        <label className="status-label">
                                            <span className="status-text">Status</span>
                                            <span className={`status-badge ${published ? 'published' : 'draft'}`}>
                                                {published ? 'Publicado' : 'Rascunho'}
                                            </span>
                                        </label>

                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={published}
                                                onChange={(e) => setPublished(e.target.checked)}
                                            />
                                            Publicar imediatamente
                                        </label>
                                    </div>

                                    {error && (
                                        <div className="error-message">
                                            {error}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span className="spinner"></span>
                                                Salvando...
                                            </>
                                        ) : (
                                            isEditMode ? "Salvar Alterações" : "Salvar Projeto"
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Thumbnail */}
                            <div className="sidebar-card">
                                <div className="sidebar-card-header">
                                    <h3>Thumbnail</h3>
                                </div>
                                <div className="sidebar-card-body">
                                    <div className="image-preview-small">
                                        {thumbnail ? (
                                            <img src={`http://localhost:8080${thumbnail}`} alt="Thumbnail" />
                                        ) : (
                                            <div className="empty-preview">Nenhuma thumbnail</div>
                                        )}
                                    </div>
                                    <div className="image-actions-horizontal">
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => document.getElementById('thumbnail-upload')?.click()}
                                        >
                                            Upload
                                        </button>
                                        {thumbnail && (
                                            <button
                                                type="button"
                                                className="btn-danger"
                                                onClick={() => setThumbnail("")}
                                            >
                                                Remover
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        id="thumbnail-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, setThumbnail)}
                                        className="hidden-input"
                                    />
                                </div>
                            </div>

                            {/* Hero Image */}
                            <div className="sidebar-card">
                                <div className="sidebar-card-header">
                                    <h3>Hero Image</h3>
                                </div>
                                <div className="sidebar-card-body">
                                    <div className="image-preview-small hero-preview">
                                        {heroImageUrl ? (
                                            <img 
                                                src={`http://localhost:8080${heroImageUrl}`} 
                                                alt="Hero Custom" 
                                            />
                                        ) : heroImageId ? (
                                            <>
                                                {containers.map((container) =>
                                                    container.images
                                                        .filter((img) => img.id === heroImageId)
                                                        .map((img) => (
                                                            <img
                                                                key={img.id}
                                                                src={`http://localhost:8080${img.image}`}
                                                                alt={img.caption || "Hero"}
                                                            />
                                                        ))
                                                )}
                                                <div className="hero-badge">HERO</div>
                                                <div className="hero-source-badge">Galeria</div>
                                            </>
                                        ) : (
                                            <div className="empty-preview">Nenhuma hero selecionada</div>
                                        )}
                                    </div>

                                    {heroImageId && (
                                        <p className="hero-info">
                                            Hero selecionada da galeria
                                        </p>
                                    )}

                                    {heroImageUrl && (
                                        <p className="hero-info hero-custom-info">
                                            Hero personalizada (upload)
                                        </p>
                                    )}

                                    <div className="hero-actions">
                                        <div className="hero-actions-buttons">
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() => document.getElementById('hero-upload')?.click()}
                                            >
                                                {heroImageUrl ? 'Substituir' : 'Upload Hero'}
                                            </button>
                                            {hasHeroSelected && (
                                                <button
                                                    type="button"
                                                    className="btn-danger"
                                                    onClick={handleRemoveHero}
                                                >
                                                    Remover
                                                </button>
                                            )}
                                        </div>
                                        <input
                                            id="hero-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleHeroUpload}
                                            className="hidden-input"
                                        />
                                    </div>

                                    <p className="hero-hint">
                                        Clique no ícone ★ em uma imagem da galeria para selecioná-la como Hero,<br/>
                                        ou faça upload de uma imagem personalizada acima.
                                    </p>
                                </div>
                            </div>

                            {/* Background */}
                            <div className="sidebar-card">
                                <div className="sidebar-card-header">
                                    <h3>Background</h3>
                                </div>
                                <div className="sidebar-card-body">
                                    <div className="image-preview-small">
                                        {backgroundImage ? (
                                            <img src={`http://localhost:8080${backgroundImage}`} alt="Background" />
                                        ) : (
                                            <div className="empty-preview">Nenhum background</div>
                                        )}
                                    </div>
                                    <div className="image-actions-horizontal">
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => document.getElementById('background-upload')?.click()}
                                        >
                                            Upload
                                        </button>
                                        {backgroundImage && (
                                            <button
                                                type="button"
                                                className="btn-danger"
                                                onClick={() => setBackgroundImage("")}
                                            >
                                                Remover
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        id="background-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, setBackgroundImage)}
                                        className="hidden-input"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>

            {/* Modal de Upload */}
            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={handleCloseUploadModal}
                onAddContainer={handleAddContainer}
                editContainer={editingContainer}
                validateFileSize={validateFileSize}
            />

            {/* Modal de Erro */}
            <ErrorModal 
                isOpen={modalError.isOpen}
                onClose={closeModalError}
                message={modalError.message}
            />

            {/* Modal de Confirmação de Saída */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={handleCancelNavigation}
                onConfirm={handleConfirmNavigation}
                title="Alterações não salvas"
                message={confirmModal.message}
            />
        </>
    );
}

export default ProjectForm;