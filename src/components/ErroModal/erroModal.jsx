import { useEffect } from "react";
import "./erroModal.css"; // Certifique-se de importar o CSS

function ErrorModal({ isOpen, onClose, message }) {

    useEffect(() => {
        if (!isOpen) return;

        // Impede o scroll da página quando o modal está aberto
        document.body.style.overflow = "hidden";

        return () => {
            // Restaura o scroll quando o modal fecha
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Botão de fechar (X) */}
                <button
                    className="modal-close"
                    onClick={onClose}
                    aria-label="Fechar"
                >
                    ×
                </button>

                {/* Ícone de erro com exclamação */}
                <div className="modal-error-icon">
                    <span>!</span>
                </div>

                {/* Conteúdo do modal */}
                <div className="modal-body">
                    <h3>Erro no upload</h3>
                    <p>{message}</p>
                </div>

                {/* Botão de ação */}
                <div className="modal-footer">
                    <button
                        className="modal-btn"
                        onClick={onClose}
                    >
                        Entendi
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ErrorModal;