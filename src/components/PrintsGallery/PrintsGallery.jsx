import "./PrintsGallery.css";

function PrintsGallery({ containers = [] }) {

    if (!containers || containers.length === 0) {
        return (
            <div className="gallery-empty">
                <p>Nenhuma imagem disponível</p>
            </div>
        );
    }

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
                            className="gallery-item"
                        >

                            <div className="gallery-item-image-wrapper">

                                <img
                                    src={imagem.url}
                                    alt={
                                        imagem.caption ||
                                        imagem.title ||
                                        "Imagem"
                                    }
                                    className="gallery-item-image"
                                    loading="lazy"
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

export default PrintsGallery;