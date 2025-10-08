import axios from 'axios'
import { loadAuth } from './auth'

// Prod = Railway, Dev = (valfritt) /api
export const API_BASE = import.meta.env.DEV
  ? '/api'
  : 'https://chatify-api.up.railway.app'

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,                 // behövs för CSRF-cookie över origin
  headers: { 'Content-Type': 'application/json' },
  xsrfCookieName: 'XSRF-TOKEN',         // cookie-namn servern sätter
  xsrfHeaderName: 'X-CSRF-Token',       // header axios skickar tillbaka
})

// Lägg på Authorization om vi har token
api.interceptors.request.use((config) => {
  const auth = loadAuth()
  if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`
  return config
})

// Hämta CSRF-cookie innan POST/PUT/DELETE
export async function ensureCsrf() {
  try { await api.patch('/csrf') } catch {}
}

// ---- Auth ----
export async function registerUser(payload) {
  await ensureCsrf()
  const { data } = await api.post('/auth/register', payload)
  return data
}
export async function loginUser(payload) {
  await ensureCsrf()
  const { data } = await api.post('/auth/token', payload)
  return data
}

// ---- Messages ----
export async function fetchMessages(params) {
  const { data } = await api.get('/messages', { params })
  return data
}
export async function createMessage(body) {
  const { data } = await api.post('/messages', body)
  return data
}
export async function deleteMessage(id) {
  const { data } = await api.delete(`/messages/${id}`)
  return data
}

export default api
