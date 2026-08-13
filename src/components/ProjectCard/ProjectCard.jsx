import { Link } from "react-router-dom";
import "./ProjectCard.css";

function ProjectCard({ projeto, onDelete }) {
    const imagem =
        projeto.heroImage ||
        (projeto.imagens.length > 0 ? projeto.imagens[0].url : null) ||
        projeto.thumbnail;

    return (
        <div className="project-card">
            <div className="project-card-image">
                {imagem ? (
                    <img src={imagem} alt={projeto.titulo} />
                ) : (
                    <div className="project-card-placeholder">Sem imagem</div>
                )}
            </div>

            <div className="project-card-body">
                <h3>{projeto.titulo}</h3>

                <div className="project-card-actions">
                    <Link
                        to={`/dashboard/projects/edit/${projeto.id}`}
                        className="btn-secondary"
                    >
                        Editar
                    </Link>

                    <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onDelete(projeto.id)}
                    >
                        Excluir
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProjectCard;