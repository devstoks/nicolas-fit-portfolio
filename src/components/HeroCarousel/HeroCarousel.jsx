import { useState, useEffect } from "react";
import "./HeroCarousel.css";

function HeroCarousel({ projetos, tempo }) {

    // Estado que guarda qual imagem está sendo exibida
    const [imagemAtual, setImagemAtual] = useState(0);

    // Função responsável apenas por trocar a imagem
    const proximaImagem = () => {
        setImagemAtual((atual) => (atual + 1) % projetos.length);
    };

    // Executa apenas quando o componente é criado
    useEffect(() => {

        // Cria um intervalo que chama proximaImagem() conforme "tempo" for definido
        const intervalo = setInterval(proximaImagem, tempo);

        // Limpa o intervalo quando o componente for destruído
        return () => {
            clearInterval(intervalo);
        };

    }, [tempo]);

    return (
        <div
            id="heroCarousel"
            className="carousel slide">

            <div className="carousel-inner">

                <div className="carousel-item active">
                    <img
                        src={projetos[imagemAtual].heroImage}
                        className="d-block w-100"
                        alt={projetos[imagemAtual].titulo}
                    />
                </div>

            </div>

            <div className="hero-indicators">
                {projetos.map((_, index) => (
                    <button
                        key={index}
                        className={`hero-indicator ${index === imagemAtual ? "active" : ""
                            }`}
                        onClick={() => setImagemAtual(index)}
                    />
                ))}
            </div>

        </div>
    );
}

export default HeroCarousel;