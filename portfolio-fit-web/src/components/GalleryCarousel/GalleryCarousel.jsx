// Importa o hook 'useState' da biblioteca React para gerenciar o estado do componente
import { useState } from "react";
// Importa o arquivo de estilos CSS para estilizar o carrossel
import "./GalleryCarousel.css";

import { useNavigate } from "react-router-dom";

// Define o componente funcional 'GalleryCarousel', que recebe a propriedade 'projetos' (um array de objetos)
function GalleryCarousel({ projetos }) {

    
    // Cria o estado 'primeiroProjeto', inicializado em 0.
    // Ele indica o índice do array 'projetos' que deve ser renderizado como o primeiro card da fila.
    const [primeiroProjeto, setPrimeiroProjeto] = useState(0);
    
    const navigate = useNavigate();


    // Função para avançar o carrossel
    const proximoProjeto = () => {
        setPrimeiroProjeto(
            // Usa o operador de resto/módulo (%) para criar um ciclo infinito:
            // Se estiver no último item (ex: índice 4 de 5), (4 + 1) % 5 dá 0 (volta ao início).
            (atual) => (atual + 1) % projetos.length
        );
    };

    // Função para voltar o carrossel
    const projetoAnterior = () => {
        setPrimeiroProjeto(
            // Soma 'projetos.length' antes do operador % para evitar números negativos ao voltar do índice 0:
            // Exemplo: se atual = 0, (0 - 1 + 5) % 5 = 4 (vai para o último item).
            (atual) => (atual - 1 + projetos.length) % projetos.length
        );
    };


    return (

        // Elemento principal que engloba todo o componente
        <section className="gallery-carousel">

            {/* --- Titulo da aba de projetos --- */}
            <h2 className="gallery-title">Check out my projects:</h2>

            {/* Botão de seta para a esquerda (voltar um projeto) */}
            <button
                className="gallery-arrow"
                onClick={projetoAnterior}
            >
                ❮
            </button>

            {/* Container 'janela' que esconde o transbordo (overflow) dos cards */}
            <div className="gallery-viewport">

                {/* Trilho interno onde os cards são organizados */}
                <div className="gallery-track">

                    {/*
                      Mapeia o array de projetos criando um loop baseado na quantidade total de itens.
                      Usa o underline (_) pois o item original não importa aqui, apenas o índice de iteração (index).
                    */}
                    {projetos.map((_, index) => {

                        // Calcula qual o projeto real do array que deve ocupar esta posição na exibição.
                        // Aplica o módulo (%) para reordenar a exibição a partir do 'primeiroProjeto'.
                        const indice =
                            (primeiroProjeto + index) % projetos.length;

                        // Pega os dados do projeto correspondente usando o novo índice calculado acima
                        const projeto = projetos[indice];

                        // Lógica visual: adiciona a classe "blur-card" para os cards que ficam nas pontas
                        // (o primeiro card visible [index 0] e os dois últimos [index > length - 3])
                        const classe =
                            index < 1 || index > projetos.length - 3
                                ? "blur-card"
                                : "";

                        return (

                            // Elemento container de cada card individual.
                            // Aplica a classe base mais a classe condicional 'blur-card' (se houver).
                            // A prop 'key' usa o 'id' do projeto para otimização do React.
                            <div
                                className={`gallery-card ${classe}`}
                                key={projeto.id}
                                onClick={() => navigate(`/project/${projeto.id}`)}
                            >

                                {/* Imagem de capa do projeto */}
                                <img
                                    src={projeto.thumbnail}
                                    alt={projeto.titulo}
                                />

                                {/* Título do projeto */}
                                <p>{projeto.titulo}</p>

                            </div>

                        );

                    })}

                </div>

            </div>

            {/* Botão de seta para a direita (avançar um projeto) */}
            <button
                className="gallery-arrow"
                onClick={proximoProjeto}
            >
                ❯
            </button>

        </section>

    );

}

// Exporta o componente para ser reutilizado em outros locais da aplicação
export default GalleryCarousel;