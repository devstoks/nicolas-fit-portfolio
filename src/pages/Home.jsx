import { useState, useEffect } from "react";
import Header from "../components/Header/Header";
import HeroCarousel from "../components/HeroCarousel/HeroCarousel";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel";
import { getPublishedProjects } from "../services/projectsApi";
import  ContactSection from "../components/ContactSection/ContactSection";
function Home() {
    const [projetos, setProjetos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPublishedProjects()
            .then((data) => setProjetos(data))
            .catch((error) => console.error("Erro ao buscar projetos:", error))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <p>Carregando...</p>;
    }

    return (
        <>
            <Header />

            <HeroCarousel projetos={projetos} tempo={5000} />

            <GalleryCarousel projetos={projetos} />

            <ContactSection />

        </>
    );
}

export default Home;