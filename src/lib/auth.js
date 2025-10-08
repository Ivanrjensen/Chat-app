import { jwtDecode } from "jwt-decode";

const STORAGE_KEY = "chatify_auth_v1";

export function saveAuth(auth) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}
export function loadAuth() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}
export function clearAuth() {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function decodeToken(token) {
  try {
    return jwtDecode(token);
  } catch {
    return null;
  }
}
export function isTokenValid(token) {
  const decoded = decodeToken(token);
  if (!decoded) return false;
  const now = Math.floor(Date.now() / 1000);
  return decoded.exp ? decoded.exp > now : true;
}
export function isLoggedIn() {
  return !!loadAuth()?.token;
}
