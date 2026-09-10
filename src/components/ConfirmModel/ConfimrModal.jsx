// src/components/ConfirmModal/ConfirmModal.jsx
import { useEffect } from "react";
import "./ConfirmModal.css";

function ConfirmModal({ isOpen, onClose, onConfirm, message, title }) {
    useEffect(() => {
        if (!isOpen) return;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="confirm-overlay" onClick={onClose}>
            <div
                className="confirm-content"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="confirm-icon">
                    <span>⚠️</span>
                </div>

                <div className="confirm-body">
                    <h3>{title || "Tem certeza?"}</h3>
                    <p>{message || "Você tem alterações não salvas. Tem certeza que deseja sair?"}</p>
                </div>

                <div className="confirm-footer">
                    <button
                        className="confirm-btn-cancel"
                        onClick={onClose}
                    >
                        Cancelar
                    </button>
                    <button
                        className="confirm-btn-confirm"
                        onClick={() => {
                            onConfirm();
                        }}
                    >
                        Sair mesmo assim
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;