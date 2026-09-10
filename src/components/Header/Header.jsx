import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Header.css";

function Header() {
    const location = useLocation();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isHomeOrPrints = location.pathname === '/' || location.pathname === '/prints';

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 80);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    // Fecha o menu ao mudar de página
    useEffect(() => {
        setIsMenuOpen(false);
    }, [location]);

    // No Header.jsx
    const isHomeOrPrintsOrProject = location.pathname === '/' ||
        location.pathname === '/prints' ||
        location.pathname.startsWith('/project');

    const headerClass = `header ${isHomeOrPrintsOrProject ? 'header-transparent' : ''} ${isScrolled ? 'header-scrolled' : ''}`;

    return (
        <header className={headerClass}>
            <div className="header-inner">
                <div className="logo">
                    <NavLink to="/" className="logo-link">
                        <h1>Nicolas Fitzner</h1>
                        <span className="logo-subtitle">Visual Development / Concept Artist</span>
                    </NavLink>
                </div>

                {/* Botão Hamburguer - visível apenas no mobile */}
                <button
                    className={`menu-toggle ${isMenuOpen ? 'active' : ''}`}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                >
                    <span className="menu-toggle-bar"></span>
                    <span className="menu-toggle-bar"></span>
                    <span className="menu-toggle-bar"></span>
                </button>

                {/* Menu de navegação */}
                <nav className={`nav-menu ${isMenuOpen ? 'nav-menu-open' : ''}`}>
                    <NavLink
                        to="/"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        end
                        onClick={() => setIsMenuOpen(false)}
                    >
                        Home
                    </NavLink>
                    <NavLink
                        to="/prints"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        onClick={() => setIsMenuOpen(false)}
                    >
                        Prints
                    </NavLink>
                </nav>
            </div>
        </header>
    );
}

export default Header;