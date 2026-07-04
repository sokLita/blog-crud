import axios from 'axios'

const http = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})

/**
 * Request interceptor: attach auth token if present.
 */
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/**
 * Response interceptor:
 * - 503 → retry with exponential backoff (up to 3 attempts)
 * - Normalize errors into a friendly message
 */
http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config

    // 503 retry with backoff
    if (error.response?.status === 503 && !config.__retryCount) {
      config.__retryCount = 0
    }
    if (error.response?.status === 503 && config.__retryCount < 3) {
      config.__retryCount += 1
      const delay = Math.pow(2, config.__retryCount) * 500
      await new Promise((r) => setTimeout(r, delay))
      return http(config)
    }

    // Build a friendly error message
    const status = error.response?.status
    const data = error.response?.data

    if (status === 404) {
      error.friendlyMessage = 'Resource not found.'
    } else if (status === 500) {
      error.friendlyMessage = 'Server error. Please try again later.'
    } else if (error.code === 'ECONNABORTED') {
      error.friendlyMessage = 'Request timed out. Please check your connection.'
    } else if (!error.response) {
      error.friendlyMessage = 'Network error. Please check your connection.'
    } else {
      error.friendlyMessage = data?.message || data?.error || 'An unexpected error occurred.'
    }

    return Promise.reject(error)
  }
)

export default http