import PrintsHero from "../PrintsHero/PrintsHero";
import PrintsGallery from "../PrintsGallery/PrintsGallery";
import ContactSection from "../ContactSection/ContactSection";
import "./PreviewPrints.css";

function PreviewPrints({
    printsBackground,
    printsHeroDesktop,
    printsHeroMobile,
    containers = [],
    socialLinks,
    forceMobile,
}) {
    // ============================================================
    // CONVERTER URL DO BACKEND
    // ============================================================

    const getUrl = (url) => {
        if (!url) return "";

        if (
            url.startsWith("http://") ||
            url.startsWith("https://") ||
            url.startsWith("data:") ||
            url.startsWith("blob:")
        ) {
            return url;
        }

        if (url.startsWith("/")) {
            return `http://localhost:8080${url}`;
        }

        return `http://localhost:8080/${url}`;
    };

    // ============================================================
    // BACKGROUND
    // ============================================================

    const backgroundUrl = printsBackground
        ? getUrl(printsBackground)
        : null;

    // ============================================================
    // HERO
    // ============================================================

    const heroDesktop = getUrl(printsHeroDesktop);
    const heroMobile = getUrl(printsHeroMobile);

    // ============================================================
    // CONVERTER IMAGENS DOS PRINTS
    // ============================================================
    /*
       O backend pode retornar:

       /uploads/imagem.png

       enquanto o preview está rodando em:

       http://localhost:5173

       Por isso precisamos transformar para:

       http://localhost:8080/uploads/imagem.png
    */

    const previewContainers = (containers || []).map((container) => ({
        ...container,

        images: (container.images || []).map((imagem) => ({
            ...imagem,
            url: getUrl(imagem.url),
        })),
    }));

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <div
            className={`preview-prints ${
                forceMobile ? "preview-prints--mobile" : ""
            }`}
        >
            {/* ========================================================
               BACKGROUND
               ======================================================== */}

            {backgroundUrl && (
                <div className="preview-prints-bg">
                    <div
                        className="preview-prints-bg-image"
                        style={{
                            backgroundImage: `url(${backgroundUrl})`,
                        }}
                    />

                    <div className="preview-prints-bg-gradient" />
                </div>
            )}

            {/* ========================================================
               CONTEÚDO
               ======================================================== */}

            <div className="preview-prints-content">
                <PrintsHero
                    imageDesktop={heroDesktop}
                    imageMobile={heroMobile}
                    title="Prints & Illustrations"
                    forceMobile={forceMobile}
                />

                <PrintsGallery
                    containers={previewContainers}
                    forceMobile={forceMobile}
                />

                <ContactSection socialLinks={socialLinks} />
            </div>
        </div>
    );
}

export default PreviewPrints;