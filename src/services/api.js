import { useState } from "react";


const BASE_URL = "http://localhost:8080";

function getToken() {
    return localStorage.getItem("token");
}

export function saveToken(token) {
    localStorage.setItem("token", token);
}

export function clearToken() {
    localStorage.removeItem("token");
}

export async function apiFetch(endpoint, options = {}) {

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
        clearToken();
        window.location.href = "/login";
        return;
    }

    return response;
}

export async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiFetch("/api/upload", {
        method: "POST",
        body: formData,
    });

    const data = await response.json();
    return data.url;
}