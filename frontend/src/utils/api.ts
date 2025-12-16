export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function fetchJSON(url: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE_URL}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  return res.json();
}
