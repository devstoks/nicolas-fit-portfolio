import "./ProjectDetails.css";

function ProjectDetails({ title, setTitle, description, setDescription, category, setCategory }) {
    return (
        <div className="project-details-card">
            <div className="card-header">
                <h2>Informações do Projeto</h2>
            </div>

            <div className="card-body">
                <div className="form-group">
                    <label htmlFor="project-title">Título</label>
                    <input
                        id="project-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Digite o título do projeto"
                        required
                        className="form-input"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="project-description">Descrição</label>
                    <textarea
                        id="project-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Descreva seu projeto"
                        required
                        className="form-textarea"
                        rows={6}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="project-category">Categoria</label>
                    <input
                        id="project-category"
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Ex: Paisagem, Abstrato, Minimalista"
                        className="form-input"
                    />
                </div>
            </div>
        </div>
    );
}

export default ProjectDetails;