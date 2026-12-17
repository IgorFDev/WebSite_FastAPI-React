import api from "./client"
import { apiUrl } from "./config"

export async function getMatches() {
    const response = await fetch(apiUrl("match"))

    if (!response.ok) {
        throw new Error("Ошибка загрузки матчей")
    }
    
    return response.json()
}


export async function getMatchesByTeam(teamSlug: string) {
    const response = await fetch(apiUrl(`match/team/${teamSlug}`))

    if (!response.ok) {
        throw new Error("Ошибка загрузки матчей")
    }
    
    return response.json()
}

export async function getMatchbySlug(slug: string) {
    const response = await fetch(apiUrl(`match/${slug}`))

    if (!response.ok) {
        throw new Error("Матч не найден")
    }
    
    return response.json()
}

export async function createMatch(data: any) {
    const response = await api.post("/match/", data)
    return response.data
}

export async function updateMatch(slug: string, data: any) {
    const response = await api.patch(`/match/${slug}`, data)
    return response.data
}

export async function deleteMatch(slug: string) {
    const response = await api.delete(`/match/${slug}`)
    return response.data
}

export async function deleteMatchSet(match_id: number) {
    const response = await api.delete(`/match-sets/match/${match_id}`)
    return response.data
}