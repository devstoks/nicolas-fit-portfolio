import { apiFetch } from "./api";

const BASE_URL = "http://localhost:8080";

function resolveImageUrl(path) {
    if (!path) return path;
    if (path.startsWith("http")) return path;
    return `${BASE_URL}${path}`;
}

function mapProject(project) {
    return {
        id: project.id,
        titulo: project.title,
        descricao: project.description,
        categoria: project.category,
        thumbnail: resolveImageUrl(project.thumbnail),
        heroImage: resolveImageUrl(project.heroImage),
        backgroundImage: resolveImageUrl(project.backgroundImage),
        imagens: project.images.map((img) => ({
            id: img.id,
            url: resolveImageUrl(img.url),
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


export async function createProject(projectData) {
    const response = await apiFetch("/api/projects", {
        method: "POST",
        body: JSON.stringify(projectData),
    });

    return response.json();
}


export async function addProjectImage(projectId, url) {
    const response = await apiFetch(`/api/projects/${projectId}/images`, {
        method: "POST",
        body: JSON.stringify({ url }),
    });

    return response.json();
}