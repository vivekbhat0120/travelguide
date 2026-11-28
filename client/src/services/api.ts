/**
 * Thin API client placeholder for the Django REST API.
 * Frontend features will call this layer instead of using fetch directly.
 */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

export interface ApiError {
  status: number;
  message: string;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error: ApiError = {
      status: response.status,
      message: `API request failed (${response.status})`,
    };
    throw error;
  }

  return (await response.json()) as T;
}
