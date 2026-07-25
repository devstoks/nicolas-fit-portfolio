import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header/Header";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import ProjectGallery from "../components/ProjectGallery/ProjectGallery";

import "./Project.css"; // importamos o CSS do componente
import { projetos } from "../data/projects";

function Project() {

    const { id } = useParams();

    const navigate = useNavigate();

    const projeto = projetos.find(
        (projeto) => projeto.id === Number(id)
    );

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
            `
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

                <GalleryCarousel projetos={projetos} />

            </main>
        </>

    );

}

export default Project;