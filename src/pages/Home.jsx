import { useState, useEffect } from "react";

import Header from "../components/Header/Header";
import HeroCarousel from "../components/HeroCarousel/HeroCarousel";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import ContactSection from "../components/ContactSection/ContactSection";
import PageBackground from "../components/PageBackground/PageBackground";

import { getPublishedProjects } from "../services/projectsApi";
import { getPersonalization } from "../services/personalizationApi";

import "./Home.css";

import testBackground from "../assets/images/projects/comidinha.png";

function Home() {
    const [projetos, setProjetos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [homeBackground, setHomeBackground] = useState("");

    useEffect(() => {
        getPublishedProjects()
            .then((data) => {
                setProjetos(data);
            })
            .catch((error) => {
                console.error(
                    "Erro ao buscar projetos:",
                    error
                );
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        const fetchHomeBackground = async () => {
            try {
                const data = await getPersonalization();

                if (data.homeBackground) {
                    setHomeBackground(data.homeBackground);
                } else {
                    setHomeBackground(testBackground);
                }

            } catch (error) {
                console.error(
                    "Erro ao carregar background:",
                    error
                );

                setHomeBackground(testBackground);
            }
        };

        fetchHomeBackground();
    }, []);


    /*
     * ============================================================
     * CONVERTE O CAMINHO DO BACKGROUND
     * ============================================================
     */

    const getBackgroundUrl = (url) => {
        if (!url) {
            return "";
        }

        if (typeof url === "string") {

            if (
                url.startsWith("http://") ||
                url.startsWith("https://")
            ) {
                return url;
            }

            if (
                url.includes("/assets/") ||
                url.includes("/src/")
            ) {
                return url;
            }

            if (url.startsWith("/uploads")) {
                return `http://localhost:8080${url}`;
            }

            if (url.startsWith("/")) {
                return `http://localhost:8080${url}`;
            }
        }

        return url;
    };


    const backgroundUrl =
        getBackgroundUrl(homeBackground);


    /*
     * ============================================================
     * SOMENTE PROJETOS COM HERO
     * ============================================================
     *
     * Projetos sem Hero continuam aparecendo
     * normalmente na GalleryCarousel.
     */

    const projetosComHero = projetos.filter(
        (projeto) =>
            projeto.heroImage &&
            projeto.heroImage.trim() !== ""
    );


    /*
     * ============================================================
     * LOADING
     * ============================================================
     */

    if (loading) {
        return (
            <div className="home-page">

                <PageBackground
                    background={
                        backgroundUrl
                            ? `url(${backgroundUrl})`
                            : "none"
                    }
                />

                <Header />

                <main className="home-main">
                    <p>Carregando...</p>
                </main>

            </div>
        );
    }


    /*
     * ============================================================
     * PÁGINA
     * ============================================================
     */

    return (
        <div className="home-page">

            {/* ==================================================
                BACKGROUND
                ================================================== */}

            <PageBackground
                background={
                    backgroundUrl
                        ? `url(${backgroundUrl})`
                        : "none"
                }
            />


            {/* ==================================================
                HEADER
                ================================================== */}

            <Header />


            {/* ==================================================
                MAIN
                ================================================== */}

            <main className="home-main">

                <div className="home-hero-spacer">
                    {/* Espaço antes do Hero */}
                </div>


                {/* ==================================================
                    HERO
                    ================================================== */}

                {projetosComHero.length > 0 && (
                    <HeroCarousel
                        projetos={projetosComHero}
                        tempo={5000}
                    />
                )}


                {/* ==================================================
                    PROJETOS
                    ================================================== */}

                <GalleryCarousel
                    projetos={projetos}
                />


                {/* ==================================================
                    CONTATO
                    ================================================== */}

                <ContactSection />

            </main>

        </div>
    );
}

export default Home;