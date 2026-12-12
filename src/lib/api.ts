import axios from 'axios'

/**
 * Ops oturumu sunucunun httpOnly çerezinde durur; betik anahtarı veya
 * token'ı hiç görmez. 401 gelirse oturum sorgusu yenilenir ve giriş açılır.
 */
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.startsWith('/ops/session')
    ) {
      onUnauthorized?.()
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    if (error.response?.status === 429) {
      return 'Çok fazla deneme. Biraz sonra tekrar deneyin.'
    }
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join(', ')
    if (message) return message
    if (!error.response) return 'Sunucuya ulaşılamadı.'
  }
  return 'Bir hata oluştu. Lütfen tekrar deneyin.'
}
