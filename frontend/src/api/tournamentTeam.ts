/* import api from "./client" */
import { apiUrl } from "./config"

export async function getTournamentTeams() {
    const response = await fetch(apiUrl("tournament-team"))

    if (!response.ok) {
        throw new Error("Ошибка загрузки турнирных команд")
    }

    return response.json()
}