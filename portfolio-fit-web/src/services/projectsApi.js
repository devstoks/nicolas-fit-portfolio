import { apiFetch } from "./api";

const BASE_URL = "http://localhost:8080";

function mapProject(project) {
    return {
        id: project.id,
        titulo: project.title,
        descricao: project.description,
        categoria: project.category,
        thumbnail: project.thumbnail,
        heroImage: project.heroImage,
        backgroundImage: project.backgroundImage,
        imagens: project.images.map((img) => ({
            id: img.id,
            url: img.url,
            ordem: img.position,
        })),
        tecnologias: project.technologies,
        links: project.links,
    };
}

export async function getPublishedProjects() {
    const response = await fetch(`${BASE_URL}/api/projects/public`);
    const data = await response.json();
    return data.map(mapProject);
}

export async function getPublishedProjectById(id) {
    const response = await fetch(`${BASE_URL}/api/projects/public/${id}`);

    if (!response.ok) {
        return null;
    }

    const data = await response.json();
    return mapProject(data);
}