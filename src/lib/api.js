import axios from "axios";
import { loadAuth } from "./auth";

export const API_BASE = import.meta.env.DEV
  ? "/api"
  : "https://chatify-api.up.railway.app";

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,          // måste vara true för kakor (CSRF)
  headers: { "Content-Type": "application/json" },
});

export async function fetchCsrf() {
  await api.patch("/csrf");       // MÅSTE köras före POST/DELETE
}

api.interceptors.request.use((config) => {
  const auth = loadAuth();
  if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config;
});

export function extractApiError(err) {
  return err?.response?.data?.message
      || err?.response?.data?.error
      || err.message
      || "Okänt fel";
}

// --- AUTH ---
export async function registerUser(payload) {
  await fetchCsrf();
  const { data } = await api.post("/auth/register", payload);
  return data;
}
export async function loginUser(payload) {
  await fetchCsrf();
  const { data } = await api.post("/auth/token", payload);
  return data;
}

// --- MESSAGES ---
export async function fetchMessages(params) {
  const { data } = await api.get("/messages", { params });
  return data;
}
export async function createMessage(body) {
  await fetchCsrf();
  const { data } = await api.post("/messages", body);
  return data;
}
export async function deleteMessage(id) {
  await fetchCsrf();
  const { data } = await api.delete(`/messages/${id}`);
  return data;
}

export default api;
