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
        published: project.published,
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


export async function getAllProjectsForAdmin() {
    const response = await apiFetch("/api/projects");
    const data = await response.json();
    return data.map(mapProject);
}

export async function deleteProject(id) {
    await apiFetch(`/api/projects/${id}`, {
        method: "DELETE",
    });
}


export async function getProjectByIdForAdmin(id) {
    const response = await apiFetch(`/api/projects/${id}`);
    return response.json();
}

export async function updateProject(id, projectData) {
    const response = await apiFetch(`/api/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(projectData),
    });
    return response.json();
}

export async function removeProjectImage(projectId, imageId) {
    await apiFetch(`/api/projects/${projectId}/images/${imageId}`, {
        method: "DELETE",
    });
}