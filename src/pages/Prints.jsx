import { useState, useEffect } from "react";

import Header from "../components/Header/Header";
import PrintsHero from "../components/PrintsHero/PrintsHero";
import PrintsGallery from "../components/PrintsGallery/PrintsGallery";
import ContactSection from "../components/ContactSection/ContactSection";

import { projetos } from "../data/projects";
import { getPersonalization } from "../services/personalizationApi";

import "./Prints.css";

// Fallback
import testBackground from "../assets/images/projects/prancheta4.png";


/* ============================================================
   CONFIGURAÇÃO
   ============================================================ */

const API_URL = "http://localhost:8080";


/* ============================================================
   MONTAR CONTAINERS A PARTIR DAS IMAGENS
   ============================================================ */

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

        while (
            chunk.length < chunkSize &&
            i < imagens.length &&
            (imagens[i].layout || "half") === layout
        ) {
            chunk.push(imagens[i]);
            i++;
        }

        containers.push({
            id: `prints-container-${containerCounter++}`,
            type: layout,
            images: chunk,
        });
    }

    return containers;
}


/* ============================================================
   CONVERTER URL
   ============================================================ */

function getImageUrl(url) {

    if (!url) {
        return "";
    }

    if (
        url.startsWith("http://") ||
        url.startsWith("https://")
    ) {
        return url;
    }

    if (
        url.startsWith("/uploads") ||
        url.startsWith("/")
    ) {
        return `${API_URL}${url}`;
    }

    return url;
}


/* ============================================================
   BACKGROUND URL
   ============================================================ */

function getBackgroundUrl(url) {

    if (!url) {
        return "none";
    }

    const imageUrl = getImageUrl(url);

    return `url(${imageUrl})`;
}


/* ============================================================
   FALLBACK
   ============================================================ */

function convertProjectsToPrints() {

    const prints = [];

    projetos.forEach((project) => {

        if (!project.images?.length) {
            return;
        }

        project.images.forEach((img, index) => {

            prints.push({
                id: `print-${project.id}-${index}`,

                url: img.url,

                title:
                    project.title ||
                    `Print ${index + 1}`,

                caption:
                    img.caption ||
                    "",

                position: prints.length,

                layout:
                    index % 3 === 0
                        ? "half"
                        : index % 3 === 1
                            ? "third"
                            : "wide",
            });

        });

    });

    return prints;
}


/* ============================================================
   HERO FALLBACK
   ============================================================ */

function getHeroFromFallback() {

    for (const project of projetos) {

        if (project.heroImage) {
            return getImageUrl(project.heroImage);
        }

    }

    if (
        projetos.length > 0 &&
        projetos[0].images?.length > 0
    ) {
        return getImageUrl(
            projetos[0].images[0].url
        );
    }

    return "";
}


/* ============================================================
   COMPONENTE
   ============================================================ */

function Prints() {

    const [printsBackground, setPrintsBackground] = useState("");

    // ✅ HERO - 2 versões
    const [heroDesktop, setHeroDesktop] = useState("");
    const [heroMobile, setHeroMobile] = useState("");

    const [galleryImages, setGalleryImages] = useState([]);

    const [loading, setLoading] = useState(true);

    const [usingFallback, setUsingFallback] = useState(false);


    /* ========================================================
       CARREGAR PERSONALIZAÇÃO
       ======================================================== */

    useEffect(() => {

        async function fetchPrintsData() {

            try {

                const data = await getPersonalization();

                console.log(
                    "Personalização recebida:",
                    data
                );


                /* =================================================
                   BACKGROUND
                   ================================================= */

                if (data.printsBackground) {

                    setPrintsBackground(
                        data.printsBackground
                    );

                } else {

                    setPrintsBackground(
                        testBackground
                    );
                }


                /* =================================================
                   HERO - 2 VERSÕES (desktop / mobile)
                   ================================================= */

                const newHeroDesktop = data.printsHeroDesktop
                    ? getImageUrl(data.printsHeroDesktop)
                    : "";

                const newHeroMobile = data.printsHeroMobile
                    ? getImageUrl(data.printsHeroMobile)
                    : "";

                setHeroDesktop(newHeroDesktop);
                setHeroMobile(newHeroMobile);


                /* =================================================
                   PRINTS DO BACKEND
                   ================================================= */

                if (
                    Array.isArray(data.prints) &&
                    data.prints.length > 0
                ) {

                    const images = [...data.prints]
                        .sort(
                            (a, b) =>
                                (a.position ?? 0) -
                                (b.position ?? 0)
                        )
                        .map((print, index) => ({

                            id:
                                print.id ??
                                `print-${index}`,

                            url:
                                getImageUrl(
                                    print.url ||
                                    print.image
                                ),

                            title:
                                print.title ||
                                "",

                            caption:
                                print.caption ||
                                print.legenda ||
                                "",

                            position:
                                print.position ??
                                index,

                            layout:
                                print.layout ||
                                "half",
                        }));


                    console.log(
                        "Imagens de prints vindas do backend:",
                        images
                    );


                    /* =================================================
                       MONTAR CONTAINERS NO FRONT
                       ================================================= */

                    const containers =
                        buildContainers(images);


                    console.log(
                        "Containers de prints:",
                        containers
                    );


                    setGalleryImages(
                        containers
                    );

                    setUsingFallback(false);

                } else {

                    console.log(
                        "Nenhum print encontrado no backend."
                    );

                    setUsingFallback(true);
                }

            } catch (error) {

                console.error(
                    "Erro ao carregar prints:",
                    error
                );

                setPrintsBackground(
                    testBackground
                );

                setHeroDesktop("");
                setHeroMobile("");

                setUsingFallback(true);

            } finally {

                setLoading(false);
            }
        }


        fetchPrintsData();

    }, []);


    /* ============================================================
       FALLBACK FINAL
       ============================================================ */

    let finalContainers = galleryImages;

    if (usingFallback || galleryImages.length === 0) {

        const fallbackImages =
            convertProjectsToPrints();

        finalContainers =
            buildContainers(fallbackImages);
    }


    /* ============================================================
       HERO FINAL (fallback se algum dos dois estiver vazio)
       ============================================================ */

    const fallbackHero = getHeroFromFallback();

    const finalHeroDesktop = heroDesktop || fallbackHero;
    const finalHeroMobile = heroMobile || fallbackHero;


    /* ============================================================
       BACKGROUND
       ============================================================ */

    const backgroundUrl =
        getBackgroundUrl(
            printsBackground
        );


    /* ============================================================
       LOADING
       ============================================================ */

    if (loading) {

        return (
            <div className="prints-page">

                <Header />

                <main className="prints-main">
                    <p>Carregando...</p>
                </main>

            </div>
        );
    }


    /* ============================================================
       RENDER
       ============================================================ */

    return (

    <div
        className="prints-page"
        style={{
            "--prints-background":
                backgroundUrl
        }}
    >

        <div className="prints-top">

            <Header />

            <PrintsHero
                imageDesktop={finalHeroDesktop}
                imageMobile={finalHeroMobile}
                title="Prints & Illustrations"
            />

        </div>


        <main className="prints-main">

            <PrintsGallery
                containers={finalContainers}
            />

            <ContactSection />

        </main>

    </div>
);
}

export default Prints;