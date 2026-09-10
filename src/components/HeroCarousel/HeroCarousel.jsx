import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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

    return (
        <div id="heroCarousel" className="carousel slide">
            <div className="carousel-inner">
                {projetos.map((projeto, index) => (
                    <div
                        key={projeto.id ?? index}
                        className={`carousel-item hero-slide ${index === imagemAtual ? "active" : ""
                            }`}
                        role="button"
                        tabIndex={index === imagemAtual ? 0 : -1}
                        onClick={handleHeroClick}
                        onKeyDown={handleKeyDown}
                        aria-label={`Ver projeto ${projeto?.title || ""}`}
                        aria-hidden={index !== imagemAtual}
                    >
                        <img
                            src={projeto.heroImage}
                            className="d-block w-100"
                            alt={projeto.title}
                        />
                    </div>
                ))}
            </div>

            <div className="hero-indicators">
                {projetos.map((_, index) => (
                    <button
                        key={index}
                        className={`hero-indicator ${index === imagemAtual ? "active" : ""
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