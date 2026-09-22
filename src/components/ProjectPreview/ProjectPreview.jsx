import { useState } from "react";

import ProjectGallery from "../ProjectGallery/ProjectGallery";
import ImageViewer from "../ImageViewer/ImageViewer";

import "./ProjectPreview.css";

const API_BASE_URL =
    "http://localhost:8080";

// ============================================================
// URL
// ============================================================

function getImageUrl(url) {
    if (!url) {
        return "";
    }

    if (
        typeof url !== "string"
    ) {
        return url;
    }

    if (
        url.startsWith(
            "http://"
        ) ||
        url.startsWith(
            "https://"
        ) ||
        url.startsWith(
            "data:"
        ) ||
        url.startsWith(
            "blob:"
        )
    ) {
        return url;
    }

    if (
        url.startsWith(
            "/assets/"
        ) ||
        url.startsWith(
            "/src/"
        ) ||
        url.startsWith("./") ||
        url.startsWith("../")
    ) {
        return url;
    }

    if (
        url.startsWith(
            "/uploads/"
        )
    ) {
        return `${API_BASE_URL}${url}`;
    }

    if (
        url.startsWith(
            "uploads/"
        )
    ) {
        return `${API_BASE_URL}/${url}`;
    }

    if (
        url.startsWith("/")
    ) {
        return `${API_BASE_URL}${url}`;
    }

    return url;
}

// ============================================================
// COMPONENT
// ============================================================

function ProjectPreview({
    projeto,
    useLocalData = false,
}) {
    const [
        viewerOpen,
        setViewerOpen,
    ] = useState(false);

    const [
        viewerIndex,
        setViewerIndex,
    ] = useState(0);

    if (!projeto) {
        return null;
    }

    // ========================================================
    // IMAGENS
    // ========================================================

    function getImages() {
        const source =
            projeto.imagens?.length
                ? projeto.imagens
                : projeto.images?.length
                    ? projeto.images
                    : [];

        return [...source]
            .sort(
                (a, b) =>
                    (a.position ??
                        0) -
                    (b.position ??
                        0)
            )
            .map((img) => ({
                id: img.id,

                url: getImageUrl(
                    img.url ||
                        img.image
                ),

                title:
                    img.title ||
                    "",

                caption:
                    img.caption ||
                    img.legenda ||
                    "",

                layout:
                    img.layout ||
                    "half",

                editParams:
                    img.editParams ??
                    null,
            }));
    }

    const imagens =
        getImages();

    // ========================================================
    // CLICK
    // ========================================================

    function handleImageClick(
        index
    ) {
        setViewerIndex(
            index
        );

        setViewerOpen(
            true
        );
    }

    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section className="project-preview">

            <header className="project-header">
                <h1>
                    {projeto.title ||
                        projeto.titulo ||
                        "Título do projeto"}
                </h1>

                <p>
                    {projeto.description ||
                        projeto.descricao ||
                        "Descrição do projeto"}
                </p>
            </header>

            <div className="project-gallery-wrapper">
                <ProjectGallery
                    imagens={
                        imagens
                    }
                    onImageClick={
                        handleImageClick
                    }
                />
            </div>

            {viewerOpen && (
                <ImageViewer
                    images={
                        imagens
                    }
                    initialIndex={
                        viewerIndex
                    }
                    onClose={() =>
                        setViewerOpen(
                            false
                        )
                    }
                />
            )}

        </section>
    );
}

export default ProjectPreview;