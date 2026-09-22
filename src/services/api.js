// services/api.js
import axios from "axios";

// ============================================================
// BASE URL
// ============================================================

const isLocalhost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1");

export const BASE_URL = isLocalhost
    ? "http://localhost:8080"
    : `http://${window.location.hostname}:8080`;

// ============================================================
// ENDPOINTS OPCIONAIS
// ============================================================

const SOFT_ENDPOINTS = [
    "/api/users/me",
];

function isSoftEndpoint(url = "") {
    return SOFT_ENDPOINTS.some((ep) => url.includes(ep));
}

// ============================================================
// TOKEN HELPERS
// ============================================================

function getToken() {
    return localStorage.getItem("token");
}

function saveToken(token) {
    localStorage.setItem("token", token);
}

function clearToken() {
    localStorage.removeItem("token");
}

// ============================================================
// JWT
// ============================================================

function isTokenValid(token) {
    if (!token) {
        return false;
    }

    try {
        const parts = token.split(".");

        if (parts.length !== 3) {
            // Não é um JWT padrão.
            // Deixa o backend decidir se o token é válido.
            return true;
        }

        const payload = JSON.parse(
            atob(
                parts[1]
                    .replace(/-/g, "+")
                    .replace(/_/g, "/")
            )
        );

        if (payload.exp && payload.exp * 1000 <= Date.now()) {
            return false;
        }

        return true;
    } catch (error) {
        console.warn("[api] Não foi possível analisar o JWT:", error);

        // Não derruba a sessão só porque o frontend
        // não conseguiu interpretar o token.
        return true;
    }
}

// ============================================================
// LOGOUT
// ============================================================

function forceLogout() {
    clearToken();

    if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
    ) {
        window.location.href = "/login";
    }
}

// ============================================================
// VALIDAÇÃO DO TOKEN
// ============================================================

function ensureValidToken() {
    const token = getToken();

    if (!token) {
        forceLogout();
        return false;
    }

    if (!isTokenValid(token)) {
        forceLogout();
        return false;
    }

    return true;
}

// ============================================================
// AXIOS INSTANCE
// ============================================================

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// ============================================================
// AXIOS REQUEST INTERCEPTOR
// ============================================================

api.interceptors.request.use(
    (config) => {
        const token = getToken();

        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ============================================================
// AXIOS RESPONSE INTERCEPTOR
// ============================================================

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const status = error.response?.status;
        const url = error.config?.url || "";

        // ----------------------------------------------------
        // 401 = não autenticado / token inválido
        // ----------------------------------------------------

        if (status === 401 && !isSoftEndpoint(url)) {
            console.warn(`[api] 401 em ${url}. Sessão inválida.`);

            forceLogout();

            return Promise.reject(
                new Error("Sessão expirada. Faça login novamente.")
            );
        }

        // ----------------------------------------------------
        // 403 = autenticado, mas sem permissão
        // ----------------------------------------------------

        if (status === 403) {
            console.warn(
                `[api] 403 em ${url}. Usuário autenticado, mas sem permissão.`
            );

            return Promise.reject(
                new Error(
                    "Acesso negado. Seu usuário não possui permissão para executar esta ação."
                )
            );
        }

        return Promise.reject(error);
    }
);

// ============================================================
// FETCH WRAPPER
// ============================================================

async function apiFetch(endpoint, options = {}) {
    const token = getToken();

    const isFormData = options.body instanceof FormData;

    const headers = {
        ...(isFormData
            ? {}
            : {
                "Content-Type": "application/json",
            }),
        ...(options.headers || {}),
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // ========================================================
    // 401
    // ========================================================

    if (response.status === 401) {
        if (isSoftEndpoint(endpoint)) {
            console.warn(
                `[apiFetch] 401 em ${endpoint} (soft endpoint, ignorado)`
            );
        } else {
            console.warn(
                `[apiFetch] 401 em ${endpoint}. Token inválido ou expirado.`
            );

            forceLogout();

            throw new Error(
                "Sessão expirada. Faça login novamente."
            );
        }
    }

    // ========================================================
    // 403
    // ========================================================

    if (response.status === 403) {
        console.error(
            `[apiFetch] 403 em ${endpoint}. Usuário sem permissão.`
        );

        let backendMessage = "";

        try {
            const clonedResponse = response.clone();
            const contentType =
                clonedResponse.headers.get("content-type") || "";

            if (contentType.includes("application/json")) {
                const data = await clonedResponse.json();

                backendMessage =
                    data?.message ||
                    data?.error ||
                    data?.detail ||
                    "";
            } else {
                backendMessage = await clonedResponse.text();
            }
        } catch (error) {
            console.warn(
                "[apiFetch] Não foi possível ler a mensagem do backend:",
                error
            );
        }

        throw new Error(
            backendMessage ||
            "Acesso negado. Seu usuário não possui permissão para executar esta ação."
        );
    }

    return response;
}

// ============================================================
// UPLOAD
// ============================================================

async function uploadFile(file) {
    const formData = new FormData();

    formData.append("file", file);

    const response = await apiFetch("/api/upload", {
        method: "POST",
        body: formData,
    });

    if (!response || !response.ok) {
        let message = "Falha no upload.";

        try {
            const data = await response.json();

            message =
                data?.message ||
                data?.error ||
                message;
        } catch {
            // Mantém mensagem padrão.
        }

        throw new Error(message);
    }

    const data = await response.json();

    if (!data?.url) {
        throw new Error(
            "Upload concluído, mas o servidor não retornou a URL da imagem."
        );
    }

    return data.url;
}

// ============================================================
// EXPORTS
// ============================================================

const apiClient = {
    api,
    apiFetch,
    uploadFile,
    saveToken,
    clearToken,
    getToken,
    isTokenValid,
    ensureValidToken,
    forceLogout,
    BASE_URL,
};

export default apiClient;

export {
    api,
    apiFetch,
    uploadFile,
    saveToken,
    clearToken,
    getToken,
    isTokenValid,
    ensureValidToken,
    forceLogout,
};