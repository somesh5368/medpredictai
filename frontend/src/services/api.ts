import axios from "axios";

const TOKEN_KEY = "medpredictai_token";

const envBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").trim();
const baseURL = envBaseUrl || (import.meta.env.DEV ? "http://localhost:5001" : "");

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" }
});

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

api.interceptors.request.use((config) => {
  const t = getStoredToken();
  if (t) {
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});

export async function postPredict(payload: unknown) {
  const { data } = await api.post("/predict", payload);
  return data as { result: "HIGH" | "LOW"; probability: number };
}

export async function getHistory() {
  const { data } = await api.get("/history");
  return data as any[];
}

export async function loginRequest(email: string, password: string) {
  return api.post<{ token: string; user: { id: string; email: string; name: string } }>(
    "/auth/login",
    { email, password }
  );
}

export async function registerRequest(
  email: string,
  password: string,
  name?: string
) {
  return api.post<{ token: string; user: { id: string; email: string; name: string } }>(
    "/auth/register",
    { email, password, name: name || undefined }
  );
}

export async function fetchMe() {
  return api.get<{ user: { id: string; email: string; name: string } }>("/auth/me");
}
