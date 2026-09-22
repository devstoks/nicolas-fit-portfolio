import { NavLink, useNavigate } from "react-router-dom";
import { clearToken } from "../../services/api";
import "./Siderbar.css";

function Sidebar() {
    const navigate = useNavigate();

    function handleLogout() {
        clearToken();
        navigate("/login");
    }

    return (
        <aside className="sidebar">
            <h2>Dashboard</h2>

            <nav>
                <NavLink to="/dashboard" end>
                    Início
                </NavLink>

                <NavLink to="/dashboard/projects">
                    Projetos
                </NavLink>
                
                <NavLink to="/dashboard/personalization">
                    Personalização
                </NavLink>

                <NavLink to="/dashboard/settings">
                    Configurações
                </NavLink>
            </nav>

            <button onClick={handleLogout}>Logout</button>
        </aside>
    );
}

export default Sidebar;