import axios from "axios";
import { loadAuth } from "./auth";



export const API_BASE = import.meta.env.DEV
  ? "/api"
  : "https://chatify-api.up.railway.app";

const api = axios.create({
  baseURL: API_BASE,
  
  withCredentials: import.meta.env.DEV, 
  headers: { "Content-Type": "application/json" },
});


api.interceptors.request.use((cfg) => {
  const auth = loadAuth();
  if (auth?.token) cfg.headers.Authorization = `Bearer ${auth.token}`;
  return cfg;
});


export async function registerUser(payload) {
  const { data } = await api.post("/auth/register", payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await api.post("/auth/token", payload);
  return data;
}


export async function fetchMessages(params) {
  const { data } = await api.get("/messages", { params });
  return data;
}
export async function createMessage(body) {
  const { data } = await api.post("/messages", body);
  return data;
}
export async function deleteMessage(id) {
  const { data } = await api.delete(`/messages/${id}`);
  return data;
}

export default api;
