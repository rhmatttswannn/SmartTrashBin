import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 5000,
})

export const getBins = () => api.get('/bins')
export const getStats = () => api.get('/stats')
export const getBinById = (id) => api.get(`/bins/${id}`)
export const postTelemetry = (data) => api.post('/telemetry', data)

export default api
