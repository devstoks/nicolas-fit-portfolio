// services/api.js
import axios from 'axios';

const BASE_URL = "http://localhost:8080";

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

/**
 * Valida se o token existe e não expirou.
 * Assume que o token é um JWT (xxx.yyy.zzz).
 * Se não for JWT, retorna true (deixa o backend validar).
 */
function isTokenValid(token) {
    if (!token) return false;

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp && payload.exp * 1000 < Date.now()) {
            return false;
        }
        return true;
    } catch {
        // Não é um JWT — não dá pra validar aqui, deixa passar
        return true;
    }
}

/**
 * Força logout: limpa token e manda pro login.
 * Usa window.location para garantir que o estado inteiro é resetado.
 */
function forceLogout() {
    clearToken();
    if (window.location.pathname !== "/login") {
        window.location.href = "/login";
    }
}

/**
 * Verifica se o token está expirado. Se estiver, faz logout
 * e retorna false. Se estiver OK, retorna true.
 */
function ensureValidToken() {
    const token = getToken();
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
        'Content-Type': 'application/json',
    },
});

// Request interceptor: adiciona token se existir e válido
api.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor: trata 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            forceLogout();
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
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        forceLogout();
        throw new Error("Sessão expirada. Faça login novamente.");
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
        throw new Error("Falha no upload");
    }

    const data = await response.json();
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