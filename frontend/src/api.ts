export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type AuthHandlers = {
  getAccessToken: () => string | null
  refreshAccessToken: () => Promise<string>
  onUnauthorized: () => void
}

let authHandlers: AuthHandlers | null = null
let refreshInProgress: Promise<string> | null = null

export function configureApiAuth(handlers: AuthHandlers | null) {
  authHandlers = handlers
}

async function errorFromResponse(response: Response) {
  const text = await response.text()
  let message = text

  if (text) {
    try {
      const body: unknown = JSON.parse(text)
      if (body && typeof body === 'object') {
        const detail = body as Record<string, unknown>
        message = String(detail.message ?? detail.error ?? text)
      }
    } catch {
      message = text
    }
  }

  return new ApiError(response.status, message || response.statusText || 'Request failed')
}

async function send(path: string, init: RequestInit, token: string | null) {
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  return fetch(path.startsWith('/') ? path : `/${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })
}

async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  const init: RequestInit = {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  }
  const token = authHandlers?.getAccessToken() ?? null
  let response = await send(path, init, token)
  const canRefresh = path !== '/auth/v1/refresh' && path !== '/auth/v1/login' && path !== '/auth/v1/register'
  const handlers = authHandlers

  if (response.status === 401 && canRefresh && handlers) {
    let refreshedToken: string
    try {
      const refreshPromise = refreshInProgress ?? (refreshInProgress = handlers.refreshAccessToken().finally(() => {
          refreshInProgress = null
        }))
      refreshedToken = await refreshPromise
    } catch {
      handlers.onUnauthorized()
      throw new ApiError(401, 'Your session has expired. Please sign in again.')
    }
    response = await send(path, init, refreshedToken)
  }

  if (response.status === 401 && canRefresh) {
    authHandlers?.onUnauthorized()
  }

  if (!response.ok) throw await errorFromResponse(response)
  if (response.status === 204) return undefined as T

  const text = await response.text()
  if (!text) return undefined as T
  try {
    return JSON.parse(text) as T
  } catch {
    return text as T
  }
}

export const api = {
  get: <T,>(path: string) => request<T>(path, 'GET'),
  post: <T,>(path: string, body?: unknown) => request<T>(path, 'POST', body),
  put: <T,>(path: string, body: unknown) => request<T>(path, 'PUT', body),
  patch: <T,>(path: string, body?: unknown) => request<T>(path, 'PATCH', body),
  delete: <T,>(path: string) => request<T>(path, 'DELETE'),
}
