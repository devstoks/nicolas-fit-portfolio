import EditedImage from "../EditedImage/EditedImage";
import "./ProjectGallery.css";

// ============================================================
// RECONSTRÓI OS CONTAINERS A PARTIR DA LISTA PLANA DE IMAGENS
//
// A lista já vem ordenada por "position", e essa ordem reflete
// a sequência ORIGINAL dos containers.
//
// Por isso, agrupamos sequencialmente:
// - half  -> 2 imagens
// - third -> 3 imagens
// - wide  -> 1 imagem
// - full  -> 1 imagem
//
// NUNCA agrupamos por tipo primeiro, pois isso quebraria a
// ordem original dos containers.
// ============================================================

function getChunkSize(layout) {
    if (layout === "half") return 2;
    if (layout === "third") return 3;

    return 1;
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
            // Guarda o índice ORIGINAL para o ImageViewer
            chunk.push({
                ...imagens[i],
                __originalIndex: i,
            });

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

function ProjectGallery({
    imagens = [],
    onImageClick,
}) {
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
                            className={`gallery-item${
                                onImageClick
                                    ? " gallery-item--clickable"
                                    : ""
                            }`}
                            onClick={() =>
                                onImageClick?.(
                                    imagem.__originalIndex
                                )
                            }
                            role={
                                onImageClick
                                    ? "button"
                                    : undefined
                            }
                            tabIndex={
                                onImageClick
                                    ? 0
                                    : undefined
                            }
                            onKeyDown={(event) => {
                                if (!onImageClick) {
                                    return;
                                }

                                if (
                                    event.key === "Enter" ||
                                    event.key === " "
                                ) {
                                    event.preventDefault();

                                    onImageClick(
                                        imagem.__originalIndex
                                    );
                                }
                            }}
                        >
                            <div className="gallery-item-image-wrapper">
                                <EditedImage
                                    src={imagem.url}
                                    alt={
                                        imagem.caption ||
                                        imagem.title ||
                                        ""
                                    }
                                    editParams={
                                        imagem.editParams
                                    }
                                    className="gallery-item-image"
                                    loading="lazy"
                                    draggable={false}
                                />

                                {(imagem.caption ||
                                    imagem.title) && (
                                    <div className="gallery-item-overlay">
                                        <span className="gallery-item-caption">
                                            {imagem.caption ||
                                                imagem.title}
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