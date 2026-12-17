import api from "./client"

export async function getNews() {
    const response = await api.get('/news')
    
    return response.data
}

export async function getNewsBySlug(slug: string) {
    const response = await api.get(`/news/${slug}`)
    
    return response.data
}

export async function getMostViewedNews() {
    const response = await api.get(`/news/most-viewed`)
    
    return response.data
}

export async function createNews(data: any) {
    const response = await api.post("/news/", data)
    return response.data
}

export async function getAllNews() {
    const response = await api.get("/news/all")
    return response.data
}

export async function updateNews(id: number, data: any) {
    const response = await api.patch(`/news/${id}`, data)
    return response.data
}

export async function deleteNews(id: number) {
    const response = await api.delete(`/news/${id}`)
    return response.data
}

export async function publishNews(id: number) {
    const response = await api.put(`/news/${id}/publish`)
    return response.data
}

export async function incrementNewsView(newsId: number) {
    const response = await api.post(`/news/${newsId}/view`)
    
    return response.data
}
