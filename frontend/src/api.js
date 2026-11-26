const API_URL = "http://localhost:3000/api";

// fetch qui ajoute tout seul le token et le Content-Type
export default function apiFetch(path, options = {}) {
    const token = localStorage.getItem("token");
    const headers = {
        "Content-Type": "application/json"
    };
    if (token) {
        headers.Authorization = "Bearer " + token;
    }

    return fetch(API_URL + path, {
        ...options,
        headers
    });
}
