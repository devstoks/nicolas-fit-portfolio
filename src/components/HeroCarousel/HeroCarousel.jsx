import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import EditedImage from "../EditedImage/EditedImage";

import "./HeroCarousel.css";

function HeroCarousel({ projetos, tempo }) {
    const navigate = useNavigate();

    const [imagemAtual, setImagemAtual] = useState(0);

    const proximaImagem = () => {
        setImagemAtual((atual) => (atual + 1) % projetos.length);
    };

    useEffect(() => {
        const intervalo = setInterval(proximaImagem, tempo);
        return () => clearInterval(intervalo);
    }, [tempo]);

    if (!projetos || projetos.length === 0) {
        return null;
    }

    const projetoAtual = projetos[imagemAtual];

    const handleHeroClick = () => {
        if (projetoAtual?.id) {
            navigate(`/project/${projetoAtual.id}`);
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleHeroClick();
        }
    };

    // ============================================================
    // URL ABSOLUTA DA IMAGEM
    // ============================================================

    const getAbsoluteUrl = (url) => {
        if (!url) return "";

        if (
            url.startsWith("http://") ||
            url.startsWith("https://") ||
            url.startsWith("data:")
        ) {
            return url;
        }

        if (url.startsWith("/")) {
            return `http://localhost:8080${url}`;
        }

        return `http://localhost:8080/${url}`;
    };

    return (
        <div id="heroCarousel" className="carousel slide">
            <div className="carousel-inner">
                {projetos.map((projeto, index) => (
                    <div
                        key={projeto.id ?? index}
                        className={`carousel-item hero-slide ${
                            index === imagemAtual ? "active" : ""
                        }`}
                        role="button"
                        tabIndex={index === imagemAtual ? 0 : -1}
                        onClick={handleHeroClick}
                        onKeyDown={handleKeyDown}
                        aria-label={`Ver projeto ${projeto?.title || ""}`}
                        aria-hidden={index !== imagemAtual}
                    >
                        <EditedImage
                            src={getAbsoluteUrl(projeto.heroImage)}
                            alt={projeto.title}
                            editParams={projeto.heroEditParams || null}
                            className="hero-slide-image"
                        />
                    </div>
                ))}
            </div>

            <div className="hero-indicators">
                {projetos.map((_, index) => (
                    <button
                        key={index}
                        className={`hero-indicator ${
                            index === imagemAtual ? "active" : ""
                        }`}
                        onClick={(event) => {
                            event.stopPropagation();
                            setImagemAtual(index);
                        }}
                        aria-label={`Ir para imagem ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}

export default HeroCarousel;