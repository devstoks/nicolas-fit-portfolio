import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header/Header";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import ProjectPreview from "../components/ProjectPreview/ProjectPreview";
import { getPublishedProjectById, getPublishedProjects } from "../services/projectsApi";
import  ContactSection from "../components/ContactSection/ContactSection";

import "./Project.css";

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

                <ProjectPreview projeto={projeto} />

                <GalleryCarousel projetos={outrosProjetos} />

                <ContactSection />
            </main>
        </>
    );
}

export default Project;