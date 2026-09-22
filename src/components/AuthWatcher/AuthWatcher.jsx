import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getToken, isTokenValid, clearToken } from "../../services/api";

const CHECK_INTERVAL_MS = 30 * 1000; // 30 segundos

function AuthWatcher() {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const check = () => {
            // Só age em rotas protegidas
            if (!location.pathname.startsWith("/dashboard")) return;

            const token = getToken();

            if (!isTokenValid(token)) {
                clearToken();
                navigate("/login", {
                    replace: true,
                    state: { from: location },
                });
            }
        };

        // Checa imediatamente (ao mudar de rota)
        check();

        // E a cada 30s (mesmo sem mudar de rota)
        const interval = setInterval(check, CHECK_INTERVAL_MS);

        return () => clearInterval(interval);
    }, [location.pathname, navigate]);

    return null; // não renderiza nada
}

export default AuthWatcher;