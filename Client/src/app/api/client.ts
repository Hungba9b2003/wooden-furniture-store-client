export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api";

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
export async function apiFetch<T>(
  path: string,
  options: {
    method?: HttpMethod;
    body?: unknown;
    token?: string | null;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const { method = "GET", body, token, headers = {} } = options;
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const computedHeaders: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };
  if (!isForm) {
    computedHeaders["Content-Type"] = "application/json";
  }
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: computedHeaders,
    body: isForm ? (body as FormData) : body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    credentials: "include",
  } as RequestInit);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return res.json();
  // @ts-expect-error allow other response types when needed
  return res.text();
}


