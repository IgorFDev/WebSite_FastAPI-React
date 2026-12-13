const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"

export async function login(
    email: string,
    password: string
) {
    const formData = new URLSearchParams()

    formData.append("username", email)
    formData.append("password", password)

    const response = await fetch(
        `${API_URL}/api/v1/admins/auth/login`, {

        method: "POST",

        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData
    })

if (!response.ok) {
        throw new Error("Ошибка авторизации")
    }
    const data = await response.json()

    // Сохраняем токены в localStorage
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)

    return data
}

export async function refreshToken(refreshToken: string) {
    const response = await fetch(
        `${API_URL}/api/v1/admins/auth/refresh`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken })
    })

    if (!response.ok) {
        throw new Error("Ошибка обновления токена")
    }

    const data = await response.json()

    // Обновляем токены в localStorage
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)

    return data
}

export async function logout(refreshToken: string) {
    const response = await fetch(
        `${API_URL}/api/v1/admins/auth/logout`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken })
    })

    if (!response.ok) {
        throw new Error("Ошибка выхода")
    }

    // Удаляем токены из localStorage
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')

    return response.json()
}

export function getAccessToken() {
    return localStorage.getItem('access_token')
}

export function getRefreshToken() {
    return localStorage.getItem('refresh_token')
}

export function isAuthenticated() {
    return !!localStorage.getItem('access_token')
}