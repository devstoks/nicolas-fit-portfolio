import { useEffect } from "react";
import { createPortal } from "react-dom";
import "./SuccessModal.css";

function SuccessModal({ isOpen, onClose, message, title }) {
    useEffect(() => {
        if (!isOpen) return;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return createPortal(
        <div className="success-modal-overlay" onClick={onClose}>
            <div
                className="success-modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Ícone de check */}
                <div className="success-modal-icon">
                    <svg
                        viewBox="0 0 24 24"
                        width="32"
                        height="32"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </div>

                {/* Título e mensagem */}
                <div className="success-modal-body">
                    <h3>{title || "Sucesso!"}</h3>
                    <p>{message || "Operação realizada com sucesso."}</p>
                </div>

                {/* Botão OK */}
                <div className="success-modal-footer">
                    <button
                        type="button"
                        className="success-modal-btn"
                        onClick={onClose}
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default SuccessModal;