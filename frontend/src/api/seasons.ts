import api from "./client"
import { apiUrl } from "./config"

export async function getSeasons() {
    const response = await fetch(apiUrl("seasons"))
    return response.json()
}

export async function getSeasonsUntilThisYear() {
    const response = await fetch(apiUrl("seasons/seasons-until-year/"))
    return response.json()
} 

export async function getCurrentSeason() {
    const response = await fetch(apiUrl("seasons/current-season"))
    return response.json()
}

/* export async function getSeasonByID(
    id: number
) {
    const response = await fetch(`{API_URL}current-season`)
    return response.json()
} */

export async function createSeason(
    seasonData: any
) {
    const response = await api.post("/seasons", seasonData)
    return response.data
}

export async function updateSeason(
    id: number,
    seasonData: any
) {
    const response = await api.patch(`/seasons/${id}`, seasonData)
    return response.data
}

export async function deleteSeason(
    id: number
) {
    const response = await api.delete(`/seasons/${id}`)
    return response.data
}
