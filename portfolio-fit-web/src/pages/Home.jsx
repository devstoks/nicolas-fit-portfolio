import Header from "../components/Header/Header";
import HeroCarousel from "../components/HeroCarousel/HeroCarousel";
import GalleryCarousel from "../components/GalleryCarousel/GalleryCarousel"; "../components/GalleryCarousel/GalleryCarousel"


// importamos as imagens do carrossel
import banner1 from "../assets/images/hero/wallpaper1.jpg";
import banner2 from "../assets/images/hero/wallpaper2.jpg";
import banner3 from "../assets/images/hero/wallpaper3.jpg";

import { projetos } from "../data/projects";

// Componente Home que renderiza os intens na pagina inicial
function Home() {
return (
        <>
            <Header />

            <HeroCarousel
                projetos={projetos.filter(p => p.destaque)}
                tempo={5000}
            />

            <GalleryCarousel
                projetos={projetos}
            />

        </>
    );
}
export default Home;