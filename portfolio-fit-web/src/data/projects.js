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
export const projetos = [
    {
        id: 1,
        titulo: "Samnd",

        descricao: "A person introverted and individual whose life is not defined by the norms of her community.",

        heroImage: samnd,

        thumbnail: samnd,

        backgroundImage: project7,

        publicado: true,

        destaque: true,

        imagens: [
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
    },
    {
        id: 2,
        titulo: "Nadia and the Wish Stone",
        descricao: "Projeto Nadia",
        heroImage: hero2,
        thumbnail: hero2,
        hero: true,
        ordemHero: 2,

        publicado: true,
        destaque: true
    },
    {
        id: 3,
        titulo: "The Princess of the Moon",
        descricao: "Projeto Princess",
        heroImage: hero3,
        thumbnail: hero3,
        hero: true,
        ordemHero: 3,
        publicado: true,
        destaque: true
    },

    {
        id: 4,
        titulo: "Projeto 4",
        descricao: "Descrição do Projeto 4",
        heroImage: hero1,
        thumbnail: hero1,
        hero: false,
        ordemHero: null,

        publicado: true,
        destaque: false
    },
    {
        id: 5,
        titulo: "Projeto 5",
        descricao: "Descrição do Projeto 5",
        heroImage: hero2,
        thumbnail: hero2,
        hero: false,
        ordemHero: null,

        publicado: true,
        destaque: false
    },
    {
        id: 6,
        titulo: "Projeto 6",
        descricao: "Descrição do Projeto 6",
        heroImage: hero3,
        thumbnail: hero3,
        hero: false,
        ordemHero: null,

        publicado: true,
        destaque: false
    },
    {
        id: 7,
        titulo: "Projeto 7",
        descricao: "Descrição do Projeto 7",
        heroImage: hero1,
        thumbnail: hero1,
        hero: false,
        ordemHero: null,

        publicado: true,
        destaque: false
    },
    {
        id: 8,
        titulo: "Projeto 8",
        descricao: "Descrição do Projeto 8",
        heroImage: hero2,
        thumbnail: hero2,
        hero: false,
        ordemHero: null,

        publicado: true,
        destaque: false
    },
    {
        id: 9,
        titulo: "Projeto 9",
        descricao: "Descrição do Projeto 9",
        heroImage: hero3,
        thumbnail: hero3,
        hero: false,
        ordemHero: null,

        publicado: true,
        destaque: false
    },
    {
        id: 10,
        titulo: "Projeto 10",
        descricao: "Descrição do Projeto 10",
        heroImage: hero1,
        thumbnail: hero1,
        hero: false,
        ordemHero: null,

        publicado: true,
        destaque: false
    }

];