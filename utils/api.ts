/**
 * Base API client for the Betts Basketball backend.
 * Default base URL targets the local dev backend on port 8000.
 * Override API_BASE_URL via app.json / environment config as needed.
 */

export const API_BASE_URL = "http://localhost:8000/api/v1";

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, init);
  if (!res.ok) {
    throw new Error(`API ${path} returned ${res.status}`);
  }
  return res.json() as Promise<T>;
}
