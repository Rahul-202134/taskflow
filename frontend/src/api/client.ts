const TOKEN_KEY = 'taskflow.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  constructor(public status: number, message: string, public fieldErrors: Record<string, string> = {}) {
    super(message)
  }
}

let onUnauthorized = () => {}
export const setUnauthorizedHandler = (handler: () => void) => { onUnauthorized = handler }

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = tokenStore.get()
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server')
  }
  if (!response.ok) {
    // A 401 on a request that carried a token means the session expired.
    if (response.status === 401 && token) onUnauthorized()
    const error = await response.json().catch(() => null)
    throw new ApiError(response.status, error?.message ?? 'Request failed', error?.fieldErrors)
  }
  return (response.status === 204 ? undefined : await response.json()) as T
}
