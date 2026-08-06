import hero1 from "../assets/images/hero/wallpaper1.jpg";
import hero2 from "../assets/images/hero/wallpaper2.jpg";
import hero3 from "../assets/images/hero/wallpaper3.jpg";

import samnd from "../assets/images/projects/7.png";
import nadia from "../assets/images/projects/prancheta2.png";
import princess from "../assets/images/projects/prancheta3.png";
import project4 from "../assets/images/projects/prancheta4.png";
import project5 from "../assets/images/projects/prancheta5.png";
import project6 from "../assets/images/projects/prancheta6.png";
import project7 from "../assets/images/projects/ILUSTRACAO_PRA_PROKETO.png";

import comidinha from "../assets/images/projects/comidinha.png";
export const projetos = [
    {
        id: 1,
        title: "Samnd",

        description: "A person introverted and individual whose life is not defined by the norms of her community.",

        heroImage: samnd,

        thumbnail: samnd,

        backgroundImage: project7,

        publicado: true,

        destaque: true,

        images: [
            {
                id: 1,
                url: samnd,
                ordem: 1
            },
            {
                id: 2,
                url: nadia,
                ordem: 2
            },
            {
                id: 3,
                url: princess,
                ordem: 3
            },
            {
                id: 4,
                url: project4,
                ordem: 4
            },
            {
                id: 5,
                url: project5,
                ordem: 5
            },
            {
                id: 6,
                url: project6,
                ordem: 6
            }
        ]
    }

];