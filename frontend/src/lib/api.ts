import type { FieldErrors, TokenResponse } from "../types/api";

const rawBaseUrl = import.meta.env.VITE_API_URL || "";
export const API_BASE_URL = rawBaseUrl.trim().replace(/\/+$/, "").replace(/\/api$/, "");

const ACCESS_KEY = "portal_access_token";
const REFRESH_KEY = "portal_refresh_token";

export function getAccessToken(): string | null {
  return sessionStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  return sessionStorage.getItem(REFRESH_KEY);
}

export function setTokens(tokens: TokenResponse): void {
  sessionStorage.setItem(ACCESS_KEY, tokens.access);
  if (tokens.refresh) {
    sessionStorage.setItem(REFRESH_KEY, tokens.refresh);
  }
}

export function clearTokens(): void {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

export class ApiError extends Error {
  status: number;
  fieldErrors: FieldErrors;

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  let message = `Terjadi kesalahan (${res.status}).`;
  const fieldErrors: FieldErrors = {};

  try {
    const data = await res.json();
    if (typeof data?.detail === "string") {
      message = data.detail;
    } else if (data && typeof data === "object") {
      for (const [key, val] of Object.entries(data)) {
        if (Array.isArray(val)) {
          fieldErrors[key] = val.map((item) => String(item));
        } else if (typeof val === "string") {
          fieldErrors[key] = [val];
        }
      }
      if (Object.keys(fieldErrors).length > 0) {
        message = "Periksa kembali isian formulir Anda.";
      }
    }
  } catch {
    if (res.status === 429) {
      message = "Terlalu banyak permintaan. Silakan coba lagi nanti.";
    }
  }

  return new ApiError(res.status, message, fieldErrors);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearTokens();
      return null;
    }
    const data = (await res.json()) as { access: string };
    if (getRefreshToken() !== refresh) return null;
    sessionStorage.setItem(ACCESS_KEY, data.access);
    return data.access;
  } catch {
    clearTokens();
    return null;
  }
}

let pendingRefresh: Promise<string | null> | null = null;

export async function authFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let token = getAccessToken();
  if (!token) {
    throw new ApiError(401, "Sesi login tidak ditemukan.");
  }

  const runRequest = async (bearer: string): Promise<Response> => {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${bearer}`);
    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(url, { ...options, headers });
  };

  let res = await runRequest(token);
  if (res.status === 401) {
    pendingRefresh ??= refreshAccessToken().finally(() => { pendingRefresh = null; });
    const nextToken = await pendingRefresh;
    if (!nextToken) {
      clearTokens();
      throw new ApiError(401, "Sesi Anda telah kedaluwarsa. Silakan masuk kembali.");
    }
    res = await runRequest(nextToken);
    if (res.status === 401) {
      clearTokens();
      throw new ApiError(401, "Sesi Anda telah kedaluwarsa. Silakan masuk kembali.");
    }
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
