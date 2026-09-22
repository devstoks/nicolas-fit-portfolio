import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Header.css";

function Header({ forceTransparent = false }) {
    const location = useLocation();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isHomeOrPrintsOrProject =
        location.pathname === '/' ||
        location.pathname === '/prints' ||
        location.pathname.startsWith('/project');

    // ✅ Se forceTransparent, ignora o pathname
    const shouldBeTransparent = forceTransparent || isHomeOrPrintsOrProject;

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

    useEffect(() => {
        setIsMenuOpen(false);
    }, [location]);

    const headerClass = `header ${shouldBeTransparent ? 'header-transparent' : ''} ${isScrolled ? 'header-scrolled' : ''}`;

    return (
        <header className={headerClass}>
            <div className="header-inner">
                <div className="logo">
                    <NavLink to="/" className="logo-link">
                        <h1>Nicolas Fitzner</h1>
                        <span className="logo-subtitle">Visual Development / Concept Artist</span>
                    </NavLink>
                </div>

                <button
                    className={`menu-toggle ${isMenuOpen ? 'active' : ''}`}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                >
                    <span className="menu-toggle-bar"></span>
                    <span className="menu-toggle-bar"></span>
                    <span className="menu-toggle-bar"></span>
                </button>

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