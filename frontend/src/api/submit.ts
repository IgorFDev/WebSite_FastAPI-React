import api from "./client"

export async function sendMessage(
    seasonData: any
) {
    const response = await api.post("/application/submit", seasonData)
    return response.data
}