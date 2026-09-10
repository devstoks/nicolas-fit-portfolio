import { useEffect } from "react";
import { createPortal } from "react-dom";
import "./ErroModal.css";

function ErrorModal({ isOpen, onClose, message }) {
    useEffect(() => {
        if (!isOpen) return;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return createPortal(
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>×</button>

                <div className="modal-error-icon">
                    <span>!</span>
                </div>

                <div className="modal-body">
                    <h3>Erro no upload</h3>
                    <p>{message}</p>
                </div>

                <div className="modal-footer">
                    <button className="modal-btn" onClick={onClose}>
                        Entendi
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default ErrorModal;