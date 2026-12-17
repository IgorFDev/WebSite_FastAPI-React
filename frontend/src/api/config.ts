
/**
 * Общая конфигурация API.
 *
 * Все запросы идут через текущий домен:
 * /api/v1/...
 */

export const API_V1_BASE_URL = "/api/v1";

/**
 * Формирует URL API для использования с fetch.
 */
export function apiUrl(path: string): string {
  const normalizedPath = path.replace(/^\/+/, "");
  return `${API_V1_BASE_URL}/${normalizedPath}`;
}

/**
 * Приводит адрес медиафайла к единому формату.
 *
 * Поддерживает:
 * - относительные URL;
 * - старые localhost URL;
 * - внешние изображения;
 * - blob и data URL.
 */
export function mediaUrl(
  path: string | null | undefined
): string {
  if (!path) {
    return "";
  }

  if (/^(data|blob):/i.test(path)) {
    return path;
  }

  const localOrigins = [
    "http://localhost:8000",
    "http://127.0.0.1:8000",
  ];

  for (const origin of localOrigins) {
    if (path.startsWith(origin)) {
      return path.slice(origin.length) || "/";
    }
  }

  if (/^(https?:)?\/\//i.test(path)) {
    return path;
  }

  return path.startsWith("/") ? path : `/${path}`;
}
