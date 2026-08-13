import ProjectGallery from "../ProjectGallery/ProjectGallery";
import "./ProjectPreview.css";

function ProjectPreview({ projeto }) {

    if (!projeto) {
        return null;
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

            <div className="project-header">
                <h1>{projeto.titulo || "Título do projeto"}</h1>
                <p>{projeto.descricao || "Descrição do projeto"}</p>
            </div>

            <ProjectGallery imagens={projeto.imagens} />
        </>
    );
}

export default ProjectPreview;