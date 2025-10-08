import axios from "axios";
import { loadAuth } from "./auth";

export const API_BASE = "https://chatify-api.up.railway.app";

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const auth = loadAuth();
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

export async function ensureCsrf() {
  try {
    await api.patch("/csrf");
  } catch (e) {}
}

export async function registerUser(payload) {
  await ensureCsrf();
  return api.post("/auth/register", payload);
}
export async function loginUser(payload) {
  await ensureCsrf();
  return api.post("/auth/token", payload);
}

export function fetchMessages(params) {
  return api.get("/messages", { params });
}
export function createMessage(data) {
  return api.post("/messages", data);
}
export function deleteMessage(id) {
  return api.delete(`/messages/${id}`);
}

export default api;
