import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllProjectsForAdmin, deleteProject } from "../../../services/projectsApi";
import ProjectCard from "../../../components/ProjectCard/ProjectCard";
import "./ProjectList.css";

function ProjectsList() {
    const [projetos, setProjetos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProjects();
    }, []);

    function loadProjects() {
        setLoading(true);
        getAllProjectsForAdmin()
            .then(setProjetos)
            .catch((err) => console.error("Erro ao buscar projetos:", err))
            .finally(() => setLoading(false));
    }

    async function handleDelete(id) {
        const confirmar = window.confirm("Tem certeza que deseja excluir este projeto?");
        if (!confirmar) return;

        try {
            await deleteProject(id);
            setProjetos((prev) => prev.filter((p) => p.id !== id));
        } catch (err) {
            alert("Falha ao excluir o projeto.");
        }
    }

    if (loading) {
        return <p>Carregando...</p>;
    }

    const publicados = projetos.filter((p) => p.published);
    const rascunhos = projetos.filter((p) => !p.published);

    return (
        <div className="projects-list-page">
            <div className="projects-list-header">
                <div>
                    <h1>Bem-vindo, Fit</h1>
                    <p className="subtitle">Gerencie os projetos do seu portfólio</p>
                </div>

                <Link to="/dashboard/projects/new" className="add-project-button">
                    +
                </Link>
            </div>

            <section className="projects-section">
                <h2>Publicados ({publicados.length})</h2>

                {publicados.length === 0 ? (
                    <p className="empty-message">Nenhum projeto publicado ainda.</p>
                ) : (
                    <div className="projects-grid">
                        {publicados.map((projeto) => (
                            <ProjectCard
                                key={projeto.id}
                                projeto={projeto}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section className="projects-section">
                <h2>Rascunhos ({rascunhos.length})</h2>

                {rascunhos.length === 0 ? (
                    <p className="empty-message">Nenhum rascunho no momento.</p>
                ) : (
                    <div className="projects-grid">
                        {rascunhos.map((projeto) => (
                            <ProjectCard
                                key={projeto.id}
                                projeto={projeto}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default ProjectsList;