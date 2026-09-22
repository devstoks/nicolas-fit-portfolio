import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Header from "../components/Header/Header";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import ProjectPreview from "../components/ProjectPreview/ProjectPreview";
import ContactSection from "../components/ContactSection/ContactSection";
import PageBackground from "../components/PageBackground/PageBackground";

import {
    getPublishedProjectById,
    getPublishedProjects,
} from "../services/projectsApi";

import { projetos } from "../data/projects";

import "./Project.css";

function Project() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [projeto, setProjeto] =
        useState(null);

    const [outrosProjetos, setOutrosProjetos] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [useLocalData, setUseLocalData] =
        useState(false);

    useEffect(() => {
        setLoading(true);

        getPublishedProjectById(id)
            .then((projetoEncontrado) => {
                if (projetoEncontrado) {
                    setProjeto(
                        projetoEncontrado
                    );

                    setUseLocalData(
                        false
                    );
                } else {
                    const localProject =
                        projetos.find(
                            (p) =>
                                p.id ===
                                parseInt(
                                    id
                                )
                        );

                    setProjeto(
                        localProject ||
                            null
                    );

                    setUseLocalData(
                        true
                    );
                }
            })
            .catch((error) => {
                console.error(
                    "Erro ao buscar projeto da API:",
                    error
                );

                const localProject =
                    projetos.find(
                        (p) =>
                            p.id ===
                            parseInt(
                                id
                            )
                    );

                setProjeto(
                    localProject ||
                        null
                );

                setUseLocalData(
                    true
                );
            })
            .finally(() => {
                getPublishedProjects()
                    .then((todos) => {
                        setOutrosProjetos(
                            todos.filter(
                                (p) =>
                                    p.id !==
                                    parseInt(
                                        id
                                    )
                            )
                        );
                    })
                    .catch(() => {
                        const outros =
                            projetos.filter(
                                (p) =>
                                    p.id !==
                                    parseInt(
                                        id
                                    )
                            );

                        setOutrosProjetos(
                            outros
                        );
                    })
                    .finally(() =>
                        setLoading(
                            false
                        )
                    );
            });
    }, [id]);

    // ============================================================
    // URL
    // ============================================================

    const getBackendUrl = (
        url
    ) => {
        if (!url) {
            return "";
        }

        if (
            typeof url !==
            "string"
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
            )
        ) {
            return url;
        }

        if (
            url.includes(
                "/assets/"
            ) ||
            url.includes(
                "/src/"
            )
        ) {
            return url;
        }

        if (
            url.startsWith("/")
        ) {
            return `http://localhost:8080${url}`;
        }

        return `http://localhost:8080/${url}`;
    };

    // ============================================================
    // BACKGROUND
    // ============================================================

    const backgroundUrl =
        getBackendUrl(
            projeto?.backgroundImage
        );

    // ============================================================
    // BACKGROUND PARAMS
    // ============================================================

    const backgroundEditParams =
        projeto?.backgroundEditParams ||
        null;

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <div className="project-page">

            <PageBackground
                background={
                    backgroundUrl
                        ? backgroundUrl
                        : ""
                }
                editParams={
                    backgroundEditParams
                }
            />

            <Header />

            <main className="project-main">
                <div className="project-container">

                    <button
                        className="back-button"
                        onClick={() =>
                            navigate("/")
                        }
                        type="button"
                    >
                        <span className="back-button-arrow">
                            ←
                        </span>

                        <span>
                            Voltar para projetos
                        </span>
                    </button>

                    {!loading &&
                        projeto && (
                            <section className="project-featured-card">
                                <div className="project-featured-content">
                                    <ProjectPreview
                                        projeto={
                                            projeto
                                        }
                                        useLocalData={
                                            useLocalData
                                        }
                                    />
                                </div>
                            </section>
                        )}

                    {!loading &&
                        outrosProjetos.length >
                            0 && (
                            <section className="project-related-card">

                                <div className="project-section-heading">
                                    <div>
                                        <span className="project-section-eyebrow">
                                            PORTFÓLIO
                                        </span>

                                        <h2>
                                            Outros projetos
                                        </h2>
                                    </div>

                                    <span className="project-section-count">
                                        {
                                            outrosProjetos.length
                                        }{" "}
                                        {
                                            outrosProjetos.length ===
                                            1
                                                ? "projeto"
                                                : "projetos"
                                        }
                                    </span>
                                </div>

                                <GalleryCarousel
                                    projetos={
                                        outrosProjetos
                                    }
                                />
                            </section>
                        )}

                    <section className="project-contact-card">
                        <ContactSection />
                    </section>

                </div>
            </main>
        </div>
    );
}

export default Project;