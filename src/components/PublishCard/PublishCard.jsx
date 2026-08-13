import "./PublishCard.css";

function PublishCard({ published, setPublished, saving, error }) {
    return (
        <div className="publish-card">
            <div className="publish-card-header">
                <h3>Publicação</h3>
            </div>
            <div className="publish-card-body">
                <div className="status-group">
                    <label className="status-label">
                        <span className="status-text">Status</span>
                        <span className={`status-badge ${published ? 'published' : 'draft'}`}>
                            {published ? 'Publicado' : 'Rascunho'}
                        </span>
                    </label>

                    <label className="checkbox-label publish-checkbox">
                        <input
                            type="checkbox"
                            checked={published}
                            onChange={(e) => setPublished(e.target.checked)}
                        />
                        Publicar imediatamente
                    </label>
                </div>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <button 
                    type="submit" 
                    className="btn-primary"
                    disabled={saving}
                >
                    {saving ? (
                        <>
                            <span className="spinner"></span>
                            Salvando...
                        </>
                    ) : (
                        'Salvar Projeto'
                    )}
                </button>
            </div>
        </div>
    );
}

export default PublishCard;