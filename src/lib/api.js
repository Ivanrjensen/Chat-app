import axios from "axios";
import { loadAuth } from "./auth";

export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "https://chatify-api.up.railway.app";

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export async function getCsrfToken() {
  const { data } = await api.patch("/csrf");

  return data?.csrfToken;
}

api.interceptors.request.use((config) => {
  const auth = loadAuth();
  if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config;
});

export function extractApiError(err) {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "Okänt fel"
  );
}

export async function registerUser({ username, email, password, avatar }) {
  const csrfToken = await getCsrfToken();
  const { data } = await api.post("/auth/register", {
    username,
    email,
    password,
    avatar,
    csrfToken,
  });
  return data;
}

export async function loginUser({ username, password }) {
  const csrfToken = await getCsrfToken();
  const { data } = await api.post("/auth/token", {
    username,
    password,
    csrfToken,
  });
  return data;
}

export async function fetchMessages(params) {
  const { data } = await api.get("/messages", { params });
  return data;
}

export async function createMessage(body) {
  const csrfToken = await getCsrfToken();
  const { data } = await api.post("/messages", { ...body, csrfToken });
  return data;
}

export async function deleteMessage(id) {
  const csrfToken = await getCsrfToken();

  const { data } = await api.delete(`/messages/${id}`, { data: { csrfToken } });
  return data;
}

export default api;
