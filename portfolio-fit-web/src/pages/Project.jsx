import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header/Header";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import ProjectGallery from "../components/ProjectGallery/ProjectGallery";

import "./Project.css";
import { getPublishedProjectById, getPublishedProjects } from "../services/projectsApi";

function Project() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [projeto, setProjeto] = useState(null);
    const [outrosProjetos, setOutrosProjetos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);

        Promise.all([
            getPublishedProjectById(id),
            getPublishedProjects(),
        ])
            .then(([projetoEncontrado, todosProjetos]) => {
                setProjeto(projetoEncontrado);
                setOutrosProjetos(todosProjetos);
            })
            .catch((error) => console.error("Erro ao buscar projeto:", error))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return <p>Carregando...</p>;
    }

    if (!projeto) {
        return <h1>Projeto não encontrado.</h1>;
    }

    return (
        <>
            <div
                className="project-background"
                style={{
                    backgroundImage: `
                        linear-gradient(
                            to bottom,
                            rgba(255,255,255,0) 0%,
                            rgba(255,255,255,0) 45%,
                            rgba(255,255,255,.25) 65%,
                            rgba(255,255,255,.75) 82%,
                            #fff 100%
                        ),
                        url(${projeto.backgroundImage})
                    `,
                }}
            />
            <Header />

            <main className="project">
                <button
                    className="back-button"
                    onClick={() => {
                        if (window.history.length > 1) {
                            navigate("/");
                        }
                    }}
                >
                    ← Voltar
                </button>

                <div className="project-header">
                    <h1>{projeto.titulo}</h1>
                    <p>{projeto.descricao}</p>
                </div>

                <ProjectGallery imagens={projeto.imagens} />

                <GalleryCarousel projetos={outrosProjetos} />
            </main>
        </>
    );
}

export default Project;