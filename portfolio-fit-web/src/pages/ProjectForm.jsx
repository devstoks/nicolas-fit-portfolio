import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadFile } from "../services/api";
import { createProject, addProjectImage } from "../services/projectsApi";
import ImagePanel from "../components/ImagePanel/ImagePanel";
import ProjectPreview from "../components/ProjectPreview/ProjectPreview";
import "./ProjectForm.css";

function ProjectForm() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [published, setPublished] = useState(false);

    const [useHero, setUseHero] = useState(false);
    const [thumbnail, setThumbnail] = useState("");
    const [heroImage, setHeroImage] = useState("");
    const [backgroundImage, setBackgroundImage] = useState("");

    const [galleryImages, setGalleryImages] = useState([]);

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleImageUpload(event, setImageState) {
        const file = event.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const url = await uploadFile(file);
            setImageState(url);
        } catch (err) {
            setError("Falha ao enviar imagem.");
        } finally {
            setUploading(false);
        }
    }

    function handleAddGalleryImage(url) {
        setGalleryImages((prev) => [...prev, url]);
    }

    function handleRemoveGalleryImage(index) {
        setGalleryImages((prev) => prev.filter((_, i) => i !== index));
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
            const project = await createProject({
                title,
                description,
                category,
                thumbnail,
                heroImage,
                backgroundImage,
                published,
                displayOrder: 0,
            });

            for (const imageUrl of galleryImages) {
                await addProjectImage(project.id, imageUrl);
            }

            navigate("/dashboard");
        } catch (err) {
            setError("Falha ao salvar o projeto.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="project-form-layout">
            <div>
                <h2>Novo Projeto</h2>

                <form onSubmit={handleSubmit}>
                    <label>
                        Título
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Descrição
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Categoria
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        />
                    </label>

                    <label>
                        Thumbnail (carrossel de listagem)
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, setThumbnail)}
                        />
                        {thumbnail && <p>Enviada: {thumbnail}</p>}
                    </label>

                    <label className="toggle-label">
                        <input
                            type="checkbox"
                            checked={useHero}
                            onChange={(e) => {
                                setUseHero(e.target.checked);
                                if (!e.target.checked) setHeroImage("");
                            }}
                        />
                        Usar como imagem de destaque (Hero)
                    </label>

                    {useHero && (
                        <label>
                            Hero Image (banner grande da home)
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(e, setHeroImage)}
                            />
                            {heroImage && <p>Enviada: {heroImage}</p>}
                        </label>
                    )}

                    <label>
                        Background Image
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, setBackgroundImage)}
                        />
                        {backgroundImage && <p>Enviada: {backgroundImage}</p>}
                    </label>

                    <label>
                        <input
                            type="checkbox"
                            checked={published}
                            onChange={(e) => setPublished(e.target.checked)}
                        />
                        Publicar imediatamente
                    </label>

                    <div className="gallery-list">
                        <h3>Galeria ({galleryImages.length} imagens)</h3>

                        {galleryImages.map((url, index) => (
                            <div key={url + index} className="gallery-item">
                                <span className="gallery-item-order">{index + 1}</span>
                                <img src={`http://localhost:8080${url}`} alt="" />

                                <div className="gallery-item-actions">
                                    <button
                                        type="button"
                                        onClick={() => moveGalleryImage(index, -1)}
                                        disabled={index === 0}
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveGalleryImage(index, 1)}
                                        disabled={index === galleryImages.length - 1}
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveGalleryImage(index)}
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    <button type="submit" disabled={uploading || saving}>
                        {saving ? "Salvando..." : "Criar Projeto"}
                    </button>
                </form>

                // preview section
                <div className="form-preview">
                    <h3>Pré-visualização</h3>
                    <ProjectPreview
                        projeto={{
                            titulo: title,
                            descricao: description,
                            backgroundImage: backgroundImage
                                ? `http://localhost:8080${backgroundImage}`
                                : "",
                            imagens: galleryImages.map((url, index) => ({
                                id: index,
                                url: `http://localhost:8080${url}`,
                            })),
                        }}
                    />
                </div>

            </div>

            <ImagePanel onAddImage={handleAddGalleryImage} />
        </div>
    );
}

export default ProjectForm;