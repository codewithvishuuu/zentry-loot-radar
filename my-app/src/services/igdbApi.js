import { listNames, scoreValue } from '../utils/rawg'

const CACHE_PREFIX = 'zentry_igdb_v1_'
const CACHE_TTL = 15 * 60 * 1000
const REQUEST_TIMEOUT = 15000

const GAME_FIELDS =
  'fields name, cover.image_id, screenshots.image_id, videos.video_id, rating, rating_count, first_release_date, genres.name, platforms.name, summary, hypes;'

const makeError = (message, code, status) => {
  const error = new Error(message)
  error.code = code
  if (status) error.status = status
  return error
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

const queryIgdb = async (query, cacheKey, { force = false } = {}) => {
  if (!force) {
    const cached = readCache(cacheKey)
    if (cached) return cached
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  let response

  try {
    response = await fetch('/api/igdb', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: controller.signal,
    })
  } catch (error) {
    const timedOut = error?.name === 'AbortError'
    throw makeError(
      timedOut ? 'IGDB request timed out.' : 'IGDB request failed.',
      timedOut ? 'IGDB_TIMEOUT' : 'IGDB_NETWORK'
    )
  } finally {
    clearTimeout(timer)
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    if (response.ok) {
      throw makeError('IGDB returned invalid JSON.', 'IGDB_PARSE')
    }
  }

  if (!response.ok) {
    throw makeError(
      typeof payload?.error === 'string'
        ? payload.error
        : `IGDB proxy responded with ${response.status}.`,
      response.status === 503
        ? 'IGDB_NOT_CONFIGURED'
        : response.status === 429
          ? 'IGDB_RATE_LIMIT'
          : 'IGDB_HTTP',
      response.status
    )
  }

  const data = Array.isArray(payload) ? payload : payload?.data
  if (!Array.isArray(data)) {
    throw makeError('IGDB returned an unexpected payload.', 'IGDB_PARSE')
  }

  writeCache(cacheKey, data)
  return data
}

export const igdbScreenshotUrl = (imageId) =>
  imageId
    ? `https://images.igdb.com/igdb/image/upload/t_screenshot_big/${imageId}.jpg`
    : ''

export const igdbCoverUrl = (imageId) =>
  imageId
    ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${imageId}.jpg`
    : ''

const toIsoDate = (timestamp) => {
  const value = Number(timestamp)
  if (!Number.isFinite(value) || value <= 0) return ''
  try {
    return new Date(value * 1000).toISOString().slice(0, 10)
  } catch {
    return ''
  }
}

const mapIgdbGame = (game) => {
  const screenshots = (Array.isArray(game?.screenshots) ? game.screenshots : [])
    .map((shot) => shot?.image_id)
    .filter(Boolean)
    .map((imageId, index) => ({
      id: `${game.id}-shot-${index}`,
      image: igdbScreenshotUrl(imageId),
    }))
  const cover = igdbCoverUrl(game?.cover?.image_id)
  const videos = (Array.isArray(game?.videos) ? game.videos : [])
    .map((video) => video?.video_id)
    .filter(Boolean)
  const rawRating = scoreValue(game?.rating)
  const description =
    typeof game?.summary === 'string' ? game.summary.trim() : ''
  const hypes = scoreValue(game?.hypes)

  return {
    id: `igdb-${game.id}`,
    source: 'igdb',
    igdbId: game.id,
    name: String(game?.name || '').trim(),
    background_image: screenshots[0]?.image || cover,
    cover_image: cover,
    // IGDB ratings are 0-100; the vault displays a 0-10 scale next to RAWG ratings.
    rating: rawRating === null ? null : Number((rawRating / 10).toFixed(1)),
    metacritic: null,
    released: toIsoDate(game?.first_release_date),
    platforms: listNames(game?.platforms),
    genres: listNames(game?.genres),
    description_raw: description,
    summary: description,
    screenshots,
    videos,
    hypes: hypes === null ? 0 : hypes,
  }
}

const safeLimit = (limit) => {
  const value = Number(limit)
  return Number.isFinite(value) ? Math.min(50, Math.max(1, Math.round(value))) : 12
}

export const fetchTopRatedGames = async ({ limit = 12, force = false } = {}) => {
  const count = safeLimit(limit)
  // Minimum vote count keeps obscure one-vote titles out of the top-rated shelf.
  const query = `${GAME_FIELDS} where rating_count >= 200 & rating != null & cover != null; sort rating desc; limit ${count};`
  const data = await queryIgdb(query, `top_${count}`, { force })
  return data.map(mapIgdbGame).filter((game) => game.name)
}

export const fetchUpcomingGames = async ({ limit = 12, force = false } = {}) => {
  const count = safeLimit(limit)
  const now = Math.floor(Date.now() / 1000)
  const query = `${GAME_FIELDS} where hypes > 10 & first_release_date > ${now}; sort hypes desc; limit ${count};`
  const data = await queryIgdb(query, `upcoming_${count}`, { force })
  return data.map(mapIgdbGame).filter((game) => game.name)
}
