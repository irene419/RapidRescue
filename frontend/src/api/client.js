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

// If the session expired or was revoked, go back to sign in
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || ''
    const expired = err.response?.status === 401 && !url.startsWith('/auth/')
    if (expired && window.location.pathname !== '/welcome') {
      window.location.assign('/welcome')
    }
    return Promise.reject(err)
  },
)

// Always returns a plain string, whatever the server sent back
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err.response?.data
  const pick = (value) => (typeof value === 'string' && value ? value : null)

  if (data && typeof data === 'object') {
    if (data.errors && typeof data.errors === 'object') {
      const first = pick(Object.values(data.errors)[0])
      if (first) return first
    }
    const direct = pick(data.error) || pick(data.msg) || pick(data.message)
    if (direct) return direct
  }
  if (err.response?.status === 429) return 'Too many attempts. Please wait a moment.'
  if (err.response?.status >= 500) return 'The server is having trouble. Please try again soon.'
  return fallback
}

export default api