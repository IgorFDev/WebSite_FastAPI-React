export function saveToken(token: string) {
    localStorage.setItem("token", token)
}

export function saveTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem("access_token", accessToken)
    localStorage.setItem("refresh_token", refreshToken)
}

export function getToken() {
    return localStorage.getItem("token")
}

export function getAccessToken() {
    return localStorage.getItem("access_token")
}

export function getRefreshToken() {
    return localStorage.getItem("refresh_token")
}

export function removeToken() {
    localStorage.removeItem("token")
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
}

export function isAuthenticated() {
    return !!getAccessToken()
}