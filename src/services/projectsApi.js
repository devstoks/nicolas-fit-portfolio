import { apiFetch } from "./api";

const BASE_URL = "http://localhost:8080";

function resolveImageUrl(path) {
    if (!path) return path;

    if (path.startsWith("http")) {
        return path;
    }

    if (path.startsWith("/uploads")) {
        return `${BASE_URL}${path}`;
    }

    if (path.startsWith("/src/assets")) {
        return path;
    }

    return `${BASE_URL}${path}`;
}

function parseEditParams(editParams) {
    if (!editParams) {
        return null;
    }

    if (typeof editParams === "object") {
        return editParams;
    }

    if (typeof editParams === "string") {
        try {
            return JSON.parse(editParams);
        } catch (error) {
            console.error(
                "Erro ao interpretar editParams:",
                editParams,
                error
            );

            return null;
        }
    }

    return null;
}

function mapProject(project) {
    return {
        id: project.id,

        title: project.title,

        description: project.description,

        category: project.category,

        // ====================================================
        // THUMBNAIL
        // ====================================================

        thumbnail:
            resolveImageUrl(
                project.thumbnail
            ),

        thumbnailEditParams:
            parseEditParams(
                project.thumbnailEditParams
            ),

        // ====================================================
        // HERO
        // ====================================================

        heroImage:
            resolveImageUrl(
                project.heroImage
            ),

        heroEditParams:
            parseEditParams(
                project.heroEditParams
            ),

        // ====================================================
        // BACKGROUND
        // ====================================================

        backgroundImage:
            resolveImageUrl(
                project.backgroundImage
            ),

        backgroundEditParams:
            parseEditParams(
                project.backgroundEditParams
            ),

        published:
            project.published,

        displayOrder:
            project.displayOrder,

        // ====================================================
        // IMAGENS
        // ====================================================

        imagens:
            project.images?.map((img) => ({
                id: img.id,

                url:
                    resolveImageUrl(
                        img.url
                    ),

                position:
                    img.position,

                caption:
                    img.caption ||
                    img.legenda ||
                    "",

                layout:
                    img.layout ||
                    "half",

                title:
                    img.title ||
                    `Imagem ${
                        (img.position ?? 0) + 1
                    }`,

                editParams:
                    parseEditParams(
                        img.editParams
                    ),
            })) || [],

        // ====================================================
        // CONTAINERS
        // ====================================================

        containers:
            project.containers?.map(
                (container) => ({
                    id:
                        container.id,

                    type:
                        container.type ||
                        "half",

                    images:
                        container.images?.map(
                            (img) => ({
                                id:
                                    img.id,

                                image:
                                    resolveImageUrl(
                                        img.image ||
                                        img.url
                                    ),

                                title:
                                    img.title ||
                                    "",

                                caption:
                                    img.caption ||
                                    "",

                                layout:
                                    container.type ||
                                    "half",

                                editParams:
                                    parseEditParams(
                                        img.editParams
                                    ),
                            })
                        ) || [],
                })
            ) || [],

        // ====================================================
        // FALLBACK — IMAGENS PLANAS
        // ====================================================

        images:
            project.images?.map((img) => ({
                id:
                    img.id,

                url:
                    resolveImageUrl(
                        img.url
                    ),

                position:
                    img.position,

                title:
                    img.title ||
                    `Imagem ${
                        (img.position ?? 0) + 1
                    }`,

                caption:
                    img.caption ||
                    img.legenda ||
                    "",

                layout:
                    img.layout ||
                    "half",

                editParams:
                    parseEditParams(
                        img.editParams
                    ),
            })) || [],

        // ====================================================
        // DEMAIS DADOS
        // ====================================================

        tecnologias:
            project.technologies || [],

        links:
            project.links || [],
    };
}

// ============================================================
// BUSCAR PROJETO PUBLICADO POR ID
// ============================================================

export async function getPublishedProjectById(id) {
    const response = await fetch(
        `${BASE_URL}/api/projects/public/${id}`
    );

    if (!response.ok) {
        return null;
    }

    const data =
        await response.json();

    return mapProject(data);
}

// ============================================================
// BUSCAR TODOS OS PROJETOS PUBLICADOS
// ============================================================

export async function getPublishedProjects() {
    const response = await fetch(
        `${BASE_URL}/api/projects/public`
    );

    if (!response.ok) {
        throw new Error(
            `Erro ao buscar projetos publicados: ${response.status}`
        );
    }

    const data =
        await response.json();

    return data.map(mapProject);
}

// ============================================================
// BUSCAR PROJETO PARA ADMIN
// ============================================================

export async function getProjectByIdForAdmin(id) {
    const response = await apiFetch(
        `/api/projects/${id}`
    );

    if (!response.ok) {
        let message =
            "Erro ao buscar projeto.";

        try {
            const data =
                await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }

    const data =
        await response.json();

    return mapProject(data);
}

// ============================================================
// CRIAR PROJETO
// ============================================================

export async function createProject(projectData) {
    const response = await apiFetch(
        "/api/projects",
        {
            method: "POST",

            body:
                JSON.stringify(
                    projectData
                ),
        }
    );

    if (!response.ok) {
        let message =
            "Erro ao criar projeto.";

        try {
            const data =
                await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }

    const data =
        await response.json();

    return mapProject(data);
}

// ============================================================
// ATUALIZAR PROJETO
// ============================================================

export async function updateProject(
    id,
    projectData
) {
    const response = await apiFetch(
        `/api/projects/${id}`,
        {
            method: "PUT",

            body:
                JSON.stringify(
                    projectData
                ),
        }
    );

    if (!response.ok) {
        let message =
            "Erro ao atualizar projeto.";

        try {
            const data =
                await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }

    const data =
        await response.json();

    return mapProject(data);
}

// ============================================================
// ADICIONAR IMAGEM
// ============================================================

export async function addProjectImage(
    projectId,
    url,
    position = 0,
    caption = "",
    layout = "half"
) {
    const response = await apiFetch(
        `/api/projects/${projectId}/images`,
        {
            method: "POST",

            body:
                JSON.stringify({
                    url,
                    position,
                    caption,
                    layout,
                }),
        }
    );

    if (!response.ok) {
        let message =
            "Erro ao adicionar imagem.";

        try {
            const data =
                await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }

    const data =
        await response.json();

    return mapProject(data);
}

// ============================================================
// REMOVER IMAGEM
// ============================================================

export async function removeProjectImage(
    projectId,
    imageId
) {
    const response = await apiFetch(
        `/api/projects/${projectId}/images/${imageId}`,
        {
            method: "DELETE",
        }
    );

    if (!response.ok) {
        let message =
            "Erro ao remover imagem.";

        try {
            const data =
                await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }
}

// ============================================================
// BUSCAR TODOS OS PROJETOS — ADMIN
// ============================================================

export async function getAllProjectsForAdmin() {
    const response = await apiFetch(
        "/api/projects"
    );

    if (!response.ok) {
        let message =
            "Erro ao buscar projetos.";

        try {
            const data =
                await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }

    const data =
        await response.json();

    return data.map(mapProject);
}

// ============================================================
// DELETAR PROJETO
// ============================================================

export async function deleteProject(id) {
    const response = await apiFetch(
        `/api/projects/${id}`,
        {
            method: "DELETE",
        }
    );

    if (!response.ok) {
        let message =
            "Erro ao deletar projeto.";

        try {
            const data =
                await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }
}