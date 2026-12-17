import api from "./client"
import { apiUrl } from "./config"

export async function getNewsCategories() {

    const response = await fetch(apiUrl("categories"))

    if (!response.ok) {
        throw new Error("Ошибка загрузки категорий новостей")
    }

    return response.json()
}

export async function addCategoriesForNews(slug: string) {

    const response = await api.patch(`news/${slug}/add-categories`)
    return response.data
}