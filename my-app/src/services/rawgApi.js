const API_BASE = 'https://api.rawg.io/api'
const CACHE_PREFIX = 'zentry_rawg_v1_'
const CACHE_TTL = 15 * 60 * 1000
const REQUEST_TIMEOUT = 12000
const PLACEHOLDER_KEY = 'your_rawg_api_key_here'

const makeError = (message, code, status) => {
  const error = new Error(message)
  error.code = code
  if (status) error.status = status
  return error
}

const getApiKey = () => String(import.meta.env.VITE_RAWG_API_KEY || '').trim()

export const isRawgConfigured = () => {
  const key = getApiKey()
  return Boolean(key) && key !== PLACEHOLDER_KEY
}

const readCache = (key) => {
  try {
    if (typeof sessionStorage === 'undefined') return null
    const raw = sessionStorage.getItem(CACHE_PREFIX + key)
    if (!raw) return null

    const parsed = JSON.parse(raw)
    const age = Date.now() - Number(parsed?.savedAt)
    if (!Number.isFinite(age) || age < 0 || age > CACHE_TTL) {
      sessionStorage.removeItem(CACHE_PREFIX + key)
      return null
    }
    return parsed.data
  } catch {
    return null
  }
}

const writeCache = (key, data) => {
  try {
    if (typeof sessionStorage === 'undefined') return
    sessionStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ savedAt: Date.now(), data })
    )
  } catch {
    // Storage can be full or blocked; live data still renders.
  }
}

const request = async (path, params = {}, cacheKey) => {
  const key = getApiKey()
  if (!key || key === PLACEHOLDER_KEY) {
    throw makeError('RAWG API key is missing.', 'RAWG_NO_KEY', 401)
  }

  const cached = readCache(cacheKey)
  if (cached) return cached

  const search = new URLSearchParams()
  Object.entries(params).forEach(([name, value]) => {
    if (value === undefined || value === null || value === '') return
    search.set(name, String(value))
  })
  search.set('key', key)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  let response

  try {
    response = await fetch(`${API_BASE}${path}?${search.toString()}`, {
      signal: controller.signal,
    })
  } catch (error) {
    const timedOut = error?.name === 'AbortError'
    throw makeError(
      timedOut ? 'RAWG request timed out.' : 'RAWG request failed.',
      timedOut ? 'RAWG_TIMEOUT' : 'RAWG_NETWORK'
    )
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    throw makeError(
      `RAWG responded with ${response.status}.`,
      response.status === 401 || response.status === 403 ? 'RAWG_AUTH' : 'RAWG_HTTP',
      response.status
    )
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw makeError('RAWG returned invalid JSON.', 'RAWG_PARSE')
  }

  writeCache(cacheKey, data)
  return data
}

export const fetchGames = async ({
  page = 1,
  pageSize = 9,
  ordering = '-added',
  search = '',
  genres = '',
  platforms = '',
} = {}) => {
  const params = {
    page,
    page_size: pageSize,
    ordering,
    search: String(search || '').trim(),
    genres,
    platforms,
  }
  const cacheKey = `games_${JSON.stringify([
    params.page,
    params.page_size,
    params.ordering,
    params.search,
    params.genres,
    params.platforms,
  ])}`
  const data = await request('/games', params, cacheKey)
  if (!data || !Array.isArray(data.results)) {
    throw makeError('RAWG returned an unexpected games payload.', 'RAWG_PARSE')
  }
  return data
}

export const fetchGameDetails = async (id) => {
  if (id === undefined || id === null || id === '') {
    throw makeError('A RAWG game id is required.', 'RAWG_INVALID_ID')
  }
  const data = await request(`/games/${encodeURIComponent(id)}`, {}, `game_${id}`)
  if (!data || typeof data !== 'object') {
    throw makeError('RAWG returned an unexpected detail payload.', 'RAWG_PARSE')
  }
  return data
}

export const fetchGameScreenshots = async (id) => {
  if (id === undefined || id === null || id === '') {
    throw makeError('A RAWG game id is required.', 'RAWG_INVALID_ID')
  }
  const data = await request(
    `/games/${encodeURIComponent(id)}/screenshots`,
    {},
    `screenshots_${id}`
  )
  if (!data || !Array.isArray(data.results)) {
    throw makeError('RAWG returned an unexpected screenshots payload.', 'RAWG_PARSE')
  }
  return data
}
