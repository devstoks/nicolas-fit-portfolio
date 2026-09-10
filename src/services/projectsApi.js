import { apiFetch } from "./api";

const BASE_URL = "http://localhost:8080";

function resolveImageUrl(path) {
    if (!path) return path;
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads")) return `${BASE_URL}${path}`;
    if (path.startsWith("/src/assets")) return path;
    return `${BASE_URL}${path}`;
}

function mapProject(project) {
    return {
        id: project.id,
        title: project.title,
        description: project.description,
        category: project.category,
        thumbnail: resolveImageUrl(project.thumbnail),
        heroImage: resolveImageUrl(project.heroImage),
        backgroundImage: resolveImageUrl(project.backgroundImage),
        published: project.published,
        // Mapeamento das imagens (API)
        imagens: project.images?.map((img) => ({
            id: img.id,
            url: resolveImageUrl(img.url),
            position: img.position,
            caption: img.caption || img.legenda || "",
            layout: img.layout || "half",
            title: img.title || `Imagem ${img.position + 1}`
        })) || [],
        // Mapeamento para containers (API)
        containers: project.containers?.map((container) => ({
            id: container.id,
            type: container.type || "half",
            images: container.images?.map((img) => ({
                id: img.id,
                image: resolveImageUrl(img.image || img.url),
                title: img.title || "",
                caption: img.caption || "",
                layout: container.type || "half"
            })) || []
        })) || [],
        // Fallback: images planas
        // Fallback: images planas (URL relativa — quem prefixa é o componente que renderiza, ex. ContainerCard)
        images: project.images?.map((img) => ({
            id: img.id,
            url: img.url,
            position: img.position,
            title: img.title || `Imagem ${img.position + 1}`,
            caption: img.caption || img.legenda || "",
            layout: img.layout || "half"
        })) || [],
        tecnologias: project.technologies || [],
        links: project.links || [],
    };
}

// Buscar projeto publicado por ID
export async function getPublishedProjectById(id) {
    const response = await fetch(`${BASE_URL}/api/projects/public/${id}`);

    if (!response.ok) {
        return null;
    }

    const data = await response.json();
    return mapProject(data);
}

// Buscar todos os projetos publicados
export async function getPublishedProjects() {
    const response = await fetch(`${BASE_URL}/api/projects/public`);
    const data = await response.json();
    return data.map(mapProject);
}

// Buscar projeto para admin (com autenticação)
export async function getProjectByIdForAdmin(id) {
    const response = await apiFetch(`/api/projects/${id}`);
    const data = await response.json();
    return mapProject(data);
}

// Criar projeto
export async function createProject(projectData) {
    const response = await apiFetch("/api/projects", {
        method: "POST",
        body: JSON.stringify(projectData),
    });
    return response.json();
}

// Atualizar projeto
export async function updateProject(id, projectData) {
    const response = await apiFetch(`/api/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(projectData),
    });
    return response.json();
}

// Adicionar imagem ao projeto
export async function addProjectImage(projectId, url, position = 0, caption = "", layout = "half") {
    const response = await apiFetch(`/api/projects/${projectId}/images`, {
        method: "POST",
        body: JSON.stringify({ url, position, caption, layout }),
    });
    return response.json();
}

// Remover imagem do projeto
export async function removeProjectImage(projectId, imageId) {
    await apiFetch(`/api/projects/${projectId}/images/${imageId}`, {
        method: "DELETE",
    });
}

// Buscar todos os projetos (admin)
export async function getAllProjectsForAdmin() {
    const response = await apiFetch("/api/projects");
    const data = await response.json();
    return data.map(mapProject);
}

// Deletar projeto
export async function deleteProject(id) {
    await apiFetch(`/api/projects/${id}`, {
        method: "DELETE",
    });
}