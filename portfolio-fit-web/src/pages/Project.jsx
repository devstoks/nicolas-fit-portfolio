import { useParams } from "react-router-dom";

import Header from "../components/Header/Header";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import ProjectGallery from "../components/ProjectGallery/ProjectGallery";

import "./Project.css"; // importamos o CSS do componente
import { projetos } from "../data/projects";

function Project() {

    const { id } = useParams();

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
                            rgba(255,255,255,0) 00%,
                            rgba(255,255,255,0) 20%,
                            rgba(255,255,255,.35) 40%,
                            white 100%
                        ),
                        url(${projeto.backgroundImage})
                    `
                }}
            />

            <Header />

            <main className="project">

                <div className="project-header">

                    <h1>{projeto.titulo}</h1>

                    <p>{projeto.descricao}</p>

                </div>

                <ProjectGallery
                    imagens={projeto.imagens}
                />

                <GalleryCarousel
                    projetos={projetos}
                />

            </main>

        </>

    );

}

export default Project;