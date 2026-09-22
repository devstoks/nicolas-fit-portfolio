import { useState, useEffect } from "react";
import { getPublishedProjects } from "../../services/projectsApi";
import Header from "../Header/Header";
import HeroCarousel from "../HeroCarousel/HeroCarousel";
import GalleryCarousel from "../GalleryCarousel/GalleryCarousel";
import ContactSection from "../ContactSection/ContactSection";
import "./PreviewHome.css";

function PreviewHome({ homeBackground, socialLinks, projetos: projetosProp, forceMobile }) {
    const [projetos, setProjetos] = useState(projetosProp || []);

    useEffect(() => {
        if (projetosProp && projetosProp.length > 0) {
            setProjetos(projetosProp);
            return;
        }

        getPublishedProjects()
            .then((data) => setProjetos(data || []))
            .catch(() => setProjetos([]));
    }, [projetosProp]);

    const getUrl = (url) => {
        if (!url) return "";
        if (url.startsWith("http")) return url;
        return `http://localhost:8080${url}`;
    };

    const projetosComHero = projetos.filter(
        (p) => p.heroImage && p.heroImage.trim() !== ""
    );

    const backgroundUrl = homeBackground ? getUrl(homeBackground) : null;

    return (
        <div className={`preview-home ${forceMobile ? "preview-home--mobile" : ""}`}>
            {/* ✅ Header transparente */}
            <Header forceTransparent={true} />

            <main className="preview-home-main">
                {/* Background */}
                {backgroundUrl && (
                    <div className="preview-home-bg">
                        <div
                            className="preview-home-bg-image"
                            style={{ backgroundImage: `url(${backgroundUrl})` }}
                        />
                        <div className="preview-home-bg-gradient" />
                    </div>
                )}

                <div className="preview-home-hero-spacer" />

                {projetosComHero.length > 0 && (
                    <HeroCarousel projetos={projetosComHero} tempo={5000} />
                )}

                <GalleryCarousel
                    projetos={projetos}
                    forceMobile={forceMobile}
                />

                <ContactSection socialLinks={socialLinks} />
            </main>
        </div>
    );
}

export default PreviewHome;