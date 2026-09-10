import { useState } from "react";
import ProjectGallery from "../ProjectGallery/ProjectGallery";
import ImageViewer from "../ImageViewer/ImageViewer";
import "./ProjectPreview.css";

function ProjectPreview({ projeto, useLocalData = false }) {
    const [viewerOpen, setViewerOpen] = useState(false);
    const [viewerIndex, setViewerIndex] = useState(0);

    if (!projeto) {
        return null;
    }

    // Pega as imagens vindas da API ou dos dados locais
    function getImages() {
        const source = projeto.imagens?.length
            ? projeto.imagens
            : projeto.images?.length
                ? projeto.images
                : [];

        return [...source]
            .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
            .map((img) => ({
                id: img.id,
                url: img.url || img.image,
                title: img.title || "",
                caption: img.caption || img.legenda || "",
                layout: img.layout || "half",
            }));
    }

    const imagens = getImages();

    // Abre o viewer na imagem clicada
    function handleImageClick(index) {
        setViewerIndex(index);
        setViewerOpen(true);
    }

    return (
        <section className="project-preview">

            <header className="project-header">
                <h1>
                    {projeto.title || projeto.titulo || "Título do projeto"}
                </h1>

                <p>
                    {projeto.description ||
                        projeto.descricao ||
                        "Descrição do projeto"}
                </p>
            </header>

            <div className="project-gallery-wrapper">
                <ProjectGallery
                    imagens={imagens}
                    onImageClick={handleImageClick}
                />
            </div>

            {viewerOpen && (
                <ImageViewer
                    images={imagens}
                    initialIndex={viewerIndex}
                    onClose={() => setViewerOpen(false)}
                />
            )}

        </section>
    );
}

export default ProjectPreview;