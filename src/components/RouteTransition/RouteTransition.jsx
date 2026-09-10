import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "./RouteTransition.css";

const FADE_IN_MS = 400;
const BLUR_HOLD_MS = 200;

const ROUTES_WITH_TRANSITION = [
    /^\/$/,                              // ← Home
    /^\/prints\/?$/,                     // ← Prints
    /^\/project\/.+/,                    // ← Página de projeto
    /^\/dashboard\/projects\/edit\/.+/,  // ← Edição no admin
];

function matchesRoute(pathname) {
    return ROUTES_WITH_TRANSITION.some((regex) => regex.test(pathname));
}

function RouteTransition({ children }) {
    const location = useLocation();

    // Controla se o overlay de blur está visível
    const [blurring, setBlurring] = useState(false);

    // Guarda a última rota vista
    const prevPathRef = useRef(location.pathname);
    const timeoutRef = useRef(null);

    useEffect(() => {
        const prevPath = prevPathRef.current;

        // Se não mudou de rota, ignora
        if (prevPath === location.pathname) return;

        prevPathRef.current = location.pathname;

        // Só anima se alguma das rotas (antiga ou nova) estiver na lista
        const shouldAnimate =
            matchesRoute(prevPath) || matchesRoute(location.pathname);

        if (!shouldAnimate) return;

        // Ativa o overlay de blur por BLUR_HOLD_MS
        setBlurring(true);
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setBlurring(false);
        }, BLUR_HOLD_MS);

        return () => clearTimeout(timeoutRef.current);
    }, [location.pathname]);

    return (
        <div className="route-transition-root">
            {/* Overlay que borra a página anterior por um instante */}
            <div
                className={`route-transition-blur ${
                    blurring ? "route-transition-blur--active" : ""
                }`}
                aria-hidden="true"
            />

            {/* Conteúdo que remonta a cada troca de rota (key força remontagem) */}
            <div
                key={location.pathname}
                className="route-transition-content"
            >
                {children}
            </div>
        </div>
    );
}

export default RouteTransition;