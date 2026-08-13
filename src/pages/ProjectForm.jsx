import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { arrayMove } from "@dnd-kit/sortable";
import { uploadFile } from "../services/api";
import {
    createProject,
    updateProject,
    addProjectImage,
    removeProjectImage,
    getProjectByIdForAdmin,
} from "../services/projectsApi";
import ProjectDetails from "../components/ProjectDetails/ProjectDetails";

import GalleryGrid from "../components/GalleryGrid/GalelleryGrid";
import "./ProjectForm.css";

function ProjectForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [published, setPublished] = useState(false);
    const [thumbnail, setThumbnail] = useState("");
    const [backgroundImage, setBackgroundImage] = useState("");
    const [galleryImages, setGalleryImages] = useState([]);
    const [heroIndex, setHeroIndex] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [loadingProject, setLoadingProject] = useState(isEditMode);
    const [existingImageIds, setExistingImageIds] = useState([]);

    useEffect(() => {
        if (!isEditMode) return;

        getProjectByIdForAdmin(id)
            .then((project) => {
                setTitle(project.title);
                setDescription(project.description);
                setCategory(project.category || "");
                setPublished(project.published);
                setThumbnail(project.thumbnail);
                setBackgroundImage(project.backgroundImage);

                const orderedImages = [...project.images].sort(
                    (a, b) => a.position - b.position
                );

                setGalleryImages(orderedImages.map((img) => img.url));
                setExistingImageIds(orderedImages.map((img) => img.id));

                const heroPosition = orderedImages.findIndex(
                    (img) => img.url === project.heroImage
                );
                setHeroIndex(heroPosition !== -1 ? heroPosition : null);
            })
            .catch(() => {
                setError("Falha ao carregar o projeto.");
            })
            .finally(() => setLoadingProject(false));
    }, [id, isEditMode]);

    async function handleImageUpload(event, setImageState) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const url = await uploadFile(file);
            setImageState(url);
        } catch (err) {
            setError("Falha ao enviar imagem.");
        }
    }

    function handleAddGalleryImage(url) {
        setGalleryImages((prev) => [...prev, url]);
    }

    function handleRemoveGalleryImage(index) {
        setGalleryImages((prev) => prev.filter((_, i) => i !== index));

        setHeroIndex((prev) => {
            if (prev === null) return null;
            if (prev === index) return null;
            if (prev > index) return prev - 1;
            return prev;
        });
    }

    function moveGalleryImage(index, direction) {
        setGalleryImages((prev) => {
            const newList = [...prev];
            const targetIndex = index + direction;

            if (targetIndex < 0 || targetIndex >= newList.length) {
                return prev;
            }

            [newList[index], newList[targetIndex]] = [newList[targetIndex], newList[index]];
            return newList;
        });

        setHeroIndex((prev) => {
            if (prev === index) return index + direction;
            if (prev === index + direction) return index;
            return prev;
        });
    }

    function reorderGalleryImages(oldIndex, newIndex) {
        setGalleryImages((prev) => arrayMove(prev, oldIndex, newIndex));

        setHeroIndex((prev) => {
            if (prev === null) return null;
            if (prev === oldIndex) return newIndex;
            if (oldIndex < prev && newIndex >= prev) return prev - 1;
            if (oldIndex > prev && newIndex <= prev) return prev + 1;
            return prev;
        });
    }

    function handleSelectHero(index) {
        setHeroIndex((prev) => (prev === index ? null : index));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!thumbnail || !backgroundImage) {
            setError("Thumbnail e imagem de fundo são obrigatórias.");
            return;
        }

        setSaving(true);
        try {
            const finalHeroImage = heroIndex !== null ? galleryImages[heroIndex] : "";

            const payload = {
                title,
                description,
                category,
                thumbnail,
                heroImage: finalHeroImage,
                backgroundImage,
                published,
                displayOrder: 0,
            };

            let projectId;

            if (isEditMode) {
                await updateProject(id, payload);
                projectId = id;

                for (const imageId of existingImageIds) {
                    await removeProjectImage(projectId, imageId);
                }
            } else {
                const created = await createProject(payload);
                projectId = created.id;
            }

            for (const imageUrl of galleryImages) {
                await addProjectImage(projectId, imageUrl);
            }

            navigate("/dashboard");
        } catch (err) {
            setError("Falha ao salvar o projeto.");
        } finally {
            setSaving(false);
        }
    }

    if (loadingProject) {
        return <p>Carregando projeto...</p>;
    }

    return (
        <form onSubmit={handleSubmit} className="project-form">
            <div className="project-form-container">
                <div className="project-form-header">
                    <h1>{isEditMode ? "Editar Projeto" : "Novo Projeto"}</h1>
                    <p className="subtitle">
                        {isEditMode ? "Atualize as informações do projeto" : "Crie e configure seu novo projeto"}
                    </p>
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
                            galleryImages={galleryImages}
                            heroIndex={heroIndex}
                            onAddImage={handleAddGalleryImage}
                            onRemoveImage={handleRemoveGalleryImage}
                            onMoveImage={moveGalleryImage}
                            onReorderImages={reorderGalleryImages}
                            onSelectHero={handleSelectHero}
                        />
                    </div>

                    <div className="project-form-sidebar">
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

                        <div className="sidebar-card">
                            <div className="sidebar-card-header">
                                <h3>Hero Image</h3>
                            </div>
                            <div className="sidebar-card-body">
                                {heroIndex !== null ? (
                                    <>
                                        <div className="image-preview-small hero-selected">
                                            <img
                                                src={`http://localhost:8080${galleryImages[heroIndex]}`}
                                                alt="Hero"
                                            />
                                            <div className="hero-badge">HERO</div>
                                        </div>
                                        <p className="hero-info">
                                            Hero selecionada da galeria (Imagem #{heroIndex + 1})
                                        </p>
                                    </>
                                ) : (
                                    <div className="empty-preview hero-empty">
                                        Nenhuma hero selecionada
                                    </div>
                                )}
                                <p className="hero-hint">
                                    Clique no ícone ☆ em uma imagem da galeria para selecioná-la como Hero
                                </p>
                            </div>
                        </div>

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
    );
}

export default ProjectForm;