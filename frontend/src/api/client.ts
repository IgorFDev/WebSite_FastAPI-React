import { getToken }
    from "../utils/auth"

export async function apiFetch(
    url: string,
    options: RequestInit = {}
) {
    const token = getToken()

    return fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            'Authorization': `Bearer ${token}`
        }
    })
}

import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"

const api = axios.create({
    baseURL: `${API_URL}/api/v1`
})

api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token")

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

export default api