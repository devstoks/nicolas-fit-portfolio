import { Navigate, useLocation } from "react-router-dom";
import { getToken, isTokenValid, clearToken } from "../services/api";

function PrivateRoute({ children }) {
    const location = useLocation();
    const token = getToken();

    // 🔍 DEBUG TEMPORÁRIO
    console.log("=== PrivateRoute ===");
    console.log("Rota:", location.pathname);
    console.log("Token:", token);
    console.log("Token válido?", isTokenValid(token));

    if (!isTokenValid(token)) {
        clearToken();
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}

export default PrivateRoute;