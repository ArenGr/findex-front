import type { ApiError } from '~/types/api'

/**
 * The one way this application talks to the Findex API.
 *
 * Every base URL, every header and every error case lives here. A component
 * that builds its own URL is how two pages end up disagreeing about which
 * environment they are talking to, and how a 422 ends up handled three
 * different ways on three different forms.
 */

export class FindexApiError extends Error implements ApiError {
  readonly code: string
  readonly status: number
  readonly errors?: Record<string, string[]>
  readonly context?: Record<string, unknown>

  constructor(error: ApiError) {
    super(error.message)
    this.name = 'FindexApiError'
    this.code = error.code
    this.status = error.status
    this.errors = error.errors
    this.context = error.context
  }

  /** A 422. The caller should paint messages next to fields. */
  get isValidation(): boolean {
    return this.status === 422
  }

  /** The caller is not signed in, or their session has expired. */
  get isUnauthenticated(): boolean {
    return this.status === 401
  }

  /** Signed in, but not allowed. Different problem, different recovery. */
  get isForbidden(): boolean {
    return this.status === 403
  }

  get isNotFound(): boolean {
    return this.status === 404
  }

  /** Nothing the visitor did. Worth offering a retry.  */
  get isServer(): boolean {
    return this.status >= 500
  }

  /** The first message for one field, for painting under an input. */
  fieldError(field: string): string | undefined {
    return this.errors?.[field]?.[0]
  }
}

export function useApi() {
  const config = useRuntimeConfig()

  /*
   * On the server, prefer the private base URL if one is set - it can point at
   * an address the browser could not reach, so SSR fetches never leave the
   * network. Falls back to the public one, which is what local development
   * uses.
   */
  const baseURL = import.meta.server
    ? config.apiBaseUrl || config.public.apiBaseUrl
    : config.public.apiBaseUrl

  /** The Sanctum CSRF endpoint sits at the API host root, outside /api/v1. */
  const csrfUrl = baseURL.replace(/\/api\/v\d+\/?$/, '') + '/sanctum/csrf-cookie'

  const client = $fetch.create({
    baseURL,
    // Sanctum's cookie mode: the session cookie has to travel, and the API
    // opts in from its side via config/cors.php.
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },

    onRequest({ options }) {
      /*
       * During SSR the request is being made by the Nuxt server on the
       * visitor's behalf, so it has to carry the visitor's cookie - otherwise
       * an authenticated page renders logged-out on the server and visibly
       * flips once it hydrates.
       */
      if (import.meta.server) {
        const cookie = useRequestHeaders(['cookie']).cookie
        if (cookie) {
          options.headers.set('cookie', cookie)
        }

        // Sanctum only honours a session cookie on a request it recognises as
        // coming from the frontend, and it reads Origin to decide. A
        // server-side fetch sends none, so an authenticated page rendered
        // logged-out until this was set.
        options.headers.set('Origin', config.public.siteUrl)
      }

      // Sanctum's cookie mode wants the XSRF cookie echoed as a header.
      if (import.meta.client) {
        const xsrf = useCookie('XSRF-TOKEN').value
        if (xsrf) {
          options.headers.set('X-XSRF-TOKEN', xsrf)
        }
      }
    },

    onResponseError({ response }) {
      const body = response._data ?? {}

      throw new FindexApiError({
        message: body.message ?? 'Something went wrong. Please try again.',
        code: body.code ?? `HTTP_${response.status}`,
        status: response.status,
        errors: body.errors,
        context: body.context,
      })
    },
  })

  return {
    client,

    /**
     * A GET whose result is server-rendered and hydrated without a second
     * fetch. Use this for anything a search engine must see.
     */
    async get<T>(path: string, query?: Record<string, unknown>): Promise<T> {
      return client<T>(path, { query })
    },

    async post<T>(path: string, body?: Record<string, unknown>): Promise<T> {
      return client<T>(path, { method: 'POST', body })
    },

    /**
     * A POST that carries a session. Fetches the CSRF cookie first if this
     * browser has not got one yet.
     */
    async postWithSession<T>(path: string, body?: Record<string, unknown>): Promise<T> {
      if (import.meta.client && !useCookie('XSRF-TOKEN').value) {
        await $fetch(csrfUrl, { credentials: 'include' })
      }

      return client<T>(path, { method: 'POST', body })
    },
  }
}

/**
 * The SSR-friendly fetch. Wraps useAsyncData so the payload is transferred to
 * the client rather than re-requested on hydration.
 *
 * Anything on an indexed page should use this, not a fetch in onMounted - the
 * whole reason this app is server-rendered is that the HTML arrives complete.
 */
export function useApiData<T>(
  key: string,
  path: string,
  query?: Record<string, unknown> | (() => Record<string, unknown>),
) {
  const api = useApi()

  return useAsyncData<T, FindexApiError>(
    key,
    () => api.get<T>(path, typeof query === 'function' ? query() : query),
    { watch: typeof query === 'function' ? [computed(() => query())] : undefined },
  )
}
