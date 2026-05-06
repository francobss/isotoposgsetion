import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

api.interceptors.request.use((config) => {
  const auth = JSON.parse(localStorage.getItem('auth-storage') || '{}')
  if (auth.state?.token) {
    config.headers.Authorization = `Bearer ${auth.state.token}`
  }
  return config
})

export default api
