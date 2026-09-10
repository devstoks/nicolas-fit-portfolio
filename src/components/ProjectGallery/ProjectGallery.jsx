import './ProjectGallery.css';

// ============================================================
// RECONSTRÓI OS CONTAINERS A PARTIR DA LISTA PLANA DE IMAGENS
//
// IMPORTANTE: a lista já vem ordenada por "position", e essa
// ordem reflete a sequência ORIGINAL dos containers (getFlatImages
// no ProjectForm escreve position sequencialmente enquanto percorre
// os containers na ordem em que foram criados).
//
// Por isso, aqui agrupamos SEQUENCIALMENTE: pegamos até N imagens
// consecutivas do mesmo layout (2 para half, 3 para third, 1 para
// wide/full) andando pela lista na ordem. Isso preserva a ordem
// mesmo quando o mesmo tipo de layout aparece em containers não
// adjacentes (ex: third, half, wide, full, third).
//
// NUNCA agrupar "por tipo primeiro" (ex: containerMap[layout]) —
// isso junta containers do mesmo tipo mesmo estando longe um do
// outro na sequência original, quebrando a ordem.
// ============================================================
function getChunkSize(layout) {
    if (layout === "half") return 2;
    if (layout === "third") return 3;
    return 1; // wide, full
}

function buildContainers(imagens) {
    const containers = [];
    let containerCounter = 0;
    let i = 0;

    while (i < imagens.length) {
        const layout = imagens[i].layout || "half";
        const chunkSize = getChunkSize(layout);
        const chunk = [];

        // Pega até chunkSize imagens consecutivas do MESMO layout
        while (
            chunk.length < chunkSize &&
            i < imagens.length &&
            (imagens[i].layout || "half") === layout
        ) {
            // Guarda o índice ORIGINAL para o viewer saber qual abrir
            chunk.push({ ...imagens[i], __originalIndex: i });
            i++;
        }

        containers.push({
            id: `container-${containerCounter++}`,
            type: layout,
            images: chunk,
        });
    }

    return containers;
}

function ProjectGallery({ imagens = [], onImageClick }) {
    if (!imagens.length) {
        return null;
    }

    const containers = buildContainers(imagens);

    return (
        <section className="project-gallery">
            {containers.map((container) => (
                <div
                    key={container.id}
                    className={`gallery-row gallery-row--${container.type}`}
                >
                    {container.images.map((imagem) => (
                        <div
                            key={imagem.id}
                            className={`gallery-item${onImageClick ? " gallery-item--clickable" : ""}`}
                            onClick={() => onImageClick?.(imagem.__originalIndex)}
                            role={onImageClick ? "button" : undefined}
                            tabIndex={onImageClick ? 0 : undefined}
                            onKeyDown={(event) => {
                                if (!onImageClick) return;
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    onImageClick(imagem.__originalIndex);
                                }
                            }}
                        >
                            <div className="gallery-item-image-wrapper">
                                <img
                                    src={imagem.url}
                                    alt={imagem.caption || imagem.title || ""}
                                    className="gallery-item-image"
                                    loading="lazy"
                                    draggable={false}
                                />
                                {(imagem.caption || imagem.title) && (
                                    <div className="gallery-item-overlay">
                                        <span className="gallery-item-caption">
                                            {imagem.caption || imagem.title}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </section>
    );
}

export default ProjectGallery;