import axios from 'axios'

const http = axios.create({
  baseURL: (window.contextPath || '').replace(/\/$/, '') + '/api/v1/sdx',
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.response.use(
  res => res,
  err => {
    console.error('[HTTP]', err.response?.status, err.config?.url, err.message)
    return Promise.reject(err)
  }
)

export default http
