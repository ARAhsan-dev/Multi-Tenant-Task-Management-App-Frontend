import axios from 'axios'
import { API_BASE_URL, STORAGE_KEYS } from '@/constants'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// ─── Request interceptor ──────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─── Response interceptor ─────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status

    // Token expired or invalid — clear auth and redirect to login
    if (status === 401) {
      localStorage.removeItem(STORAGE_KEYS.token)
      localStorage.removeItem(STORAGE_KEYS.user)
      localStorage.removeItem(STORAGE_KEYS.tenant)
      window.location.href = '/login'
    }

    // Build a clean error message
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong'

    // Attach clean message so components can use error.message directly
    error.cleanMessage = Array.isArray(message)
      ? message.map((e) => e.msg || e).join(', ')
      : message

    return Promise.reject(error)
  }
)

export default api