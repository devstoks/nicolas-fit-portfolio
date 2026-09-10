import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Header from "../components/Header/Header";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import ProjectPreview from "../components/ProjectPreview/ProjectPreview";
import ContactSection from "../components/ContactSection/ContactSection";

import {
    getPublishedProjectById,
    getPublishedProjects
} from "../services/projectsApi";

import { projetos } from "../data/projects";

import "./Project.css";

function Project() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [projeto, setProjeto] = useState(null);
    const [outrosProjetos, setOutrosProjetos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [useLocalData, setUseLocalData] = useState(false);

    useEffect(() => {
        setLoading(true);

        getPublishedProjectById(id)
            .then((projetoEncontrado) => {
                if (projetoEncontrado) {
                    setProjeto(projetoEncontrado);
                    setUseLocalData(false);
                } else {
                    const localProject = projetos.find(
                        (p) => p.id === parseInt(id)
                    );

                    setProjeto(localProject || null);
                    setUseLocalData(true);
                }
            })
            .catch((error) => {
                console.error(
                    "Erro ao buscar projeto da API:",
                    error
                );

                const localProject = projetos.find(
                    (p) => p.id === parseInt(id)
                );

                setProjeto(localProject || null);
                setUseLocalData(true);
            })
            .finally(() => {
                getPublishedProjects()
                    .then((todos) => {
                        setOutrosProjetos(
                            todos.filter(
                                (p) => p.id !== parseInt(id)
                            )
                        );
                    })
                    .catch(() => {
                        const outros = projetos.filter(
                            (p) => p.id !== parseInt(id)
                        );

                        setOutrosProjetos(outros);
                    })
                    .finally(() => setLoading(false));
            });
    }, [id]);

    /*
     * Pega o background do projeto.
     *
     * O CSS usa essa variável para colocar
     * a imagem somente no topo da página.
     */
    let backgroundUrl = "none";

    const projectBackground = projeto?.backgroundImage;

    if (projectBackground) {
        if (typeof projectBackground === "string") {
            backgroundUrl = `url(${projectBackground})`;
        }
    }

    return (
        <div
            className="project-page"
            style={{
                "--project-background": backgroundUrl
            }}
        >
            <Header />

            <main className="project-main">
                <div className="project-container">

                    <button
                        className="back-button"
                        onClick={() => navigate("/")}
                    >
                        ← Voltar
                    </button>

                    {!loading && projeto && (
                        <ProjectPreview
                            projeto={projeto}
                            useLocalData={useLocalData}
                        />
                    )}

                    {!loading && (
                        <GalleryCarousel
                            projetos={outrosProjetos}
                        />
                    )}

                    <ContactSection />

                </div>
            </main>
        </div>
    );
}

export default Project;