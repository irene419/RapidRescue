import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : null
}

// Flask-JWT-Extended wants the CSRF token in a header on every write request
api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase()
  if (method !== 'get') {
    const token = getCookie('csrf_access_token')
    if (token) config.headers['X-CSRF-TOKEN'] = token
  }
  return config
})

// Turns an API error into a readable message
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err.response?.data
  if (data?.errors) return Object.values(data.errors)[0]
  if (data?.error) return data.error
  if (err.response?.status === 429) return 'Too many attempts. Please wait a moment.'
  return fallback
}

export default api