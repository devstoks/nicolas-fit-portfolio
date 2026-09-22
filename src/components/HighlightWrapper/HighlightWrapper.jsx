// components/HighlightWrapper/HighlightWrapper.jsx
import { useEffect, useRef, useState } from "react";
import "./HighlightWrapper.css";

function HighlightWrapper({ highlight, children, className = "" }) {
    const [active, setActive] = useState(false);
    const timeoutRef = useRef(null);
    const lastHighlightRef = useRef(null);

    useEffect(() => {
        // Se é o mesmo highlight, não faz nada
        if (highlight === lastHighlightRef.current) return;
        lastHighlightRef.current = highlight;

        // Se highlight é vazio/0, desativa
        if (!highlight) {
            setActive(false);
            return;
        }

        // Cancela timeout anterior
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Ativa a animação
        setActive(true);

        timeoutRef.current = setTimeout(() => {
            setActive(false);
        }, 900);

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [highlight]);

    return (
        <div
            // ✅ KEY muda a cada highlight → React destrói e recria → animação reinicia
            key={highlight || "static"}
            className={`highlight-wrapper ${active ? "highlight-wrapper--active" : ""} ${className}`}
        >
            {children}
        </div>
    );
}

export default HighlightWrapper;