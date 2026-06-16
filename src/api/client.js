import axios from 'axios'
import { STORAGE } from '@/constants'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request: attach access token ───────────────────────────────────────────────

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE.ACCESS_TOKEN)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // axios 1.7 does not auto-remove Content-Type for FormData; delete it so the
  // browser's XHR sets multipart/form-data with the correct boundary.
  if (config.data instanceof FormData) {
    config.headers.delete('Content-Type')
  }
  return config
})

// ── Response: silent refresh on 401 ───────────────────────────────────────────

let isRefreshing = false
let failedQueue = []

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    if (original.url?.includes('/auth/token/')) {
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`
        return apiClient(original)
      })
    }

    original._retry = true
    isRefreshing = true

    const refresh = localStorage.getItem(STORAGE.REFRESH_TOKEN)
    if (!refresh) {
      // No refresh token means the user was never logged in — don't redirect,
      // just let the caller handle the 401 (public pages stay accessible).
      isRefreshing = false
      return Promise.reject(error)
    }

    try {
      const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
        refresh,
      })
      localStorage.setItem(STORAGE.ACCESS_TOKEN, data.access)
      if (data.refresh) {
        localStorage.setItem(STORAGE.REFRESH_TOKEN, data.refresh)
      }
      processQueue(null, data.access)
      original.headers.Authorization = `Bearer ${data.access}`
      return apiClient(original)
    } catch (refreshError) {
      processQueue(refreshError, null)
      clearTokens()
      window.location.href = '/login'
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

export function clearTokens() {
  localStorage.removeItem(STORAGE.ACCESS_TOKEN)
  localStorage.removeItem(STORAGE.REFRESH_TOKEN)
}
