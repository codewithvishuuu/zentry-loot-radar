import { fallbackGames, fallbackGiveaways } from '../data/fallbackLoot'

const CACHE_PREFIX = 'zentry_loot_v1_'
const CACHE_TTL = 15 * 60 * 1000
const GAMERPOWER_URL = 'https://www.gamerpower.com/api/giveaways'
const FREETOGAME_URL = 'https://www.freetogame.com/api/games'
const CORS_BRIDGE = 'https://api.allorigins.win/raw?url='

const readCache = (key) => {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key)
    if (!raw) return null

    const { savedAt, items } = JSON.parse(raw)
    if (!Array.isArray(items) || !items.length || Date.now() - savedAt > CACHE_TTL) return null
    return items
  } catch {
    return null
  }
}

const writeCache = (key, items) => {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ savedAt: Date.now(), items }))
  } catch {
    // Storage can be full or blocked; the live data still renders.
  }
}

const fetchJson = async (url, timeout = 9000) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

const parseDate = (value) => {
  if (!value) return null
  const raw = String(value).trim()
  const iso = raw.includes('T')
    ? raw
    : raw.includes(' ')
      ? raw.replace(' ', 'T') + 'Z'
      : raw + 'T00:00:00Z'
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? null : parsed
}

const worthToNumber = (worth) => {
  const match = String(worth || '').match(/(\d+(?:\.\d+)?)/)
  return match ? Number(match[1]) : 0
}

const tagsFor = (label) => {
  const value = String(label || '').toLowerCase()
  const tags = []

  if (value.includes('pc') || value.includes('windows')) tags.push('pc')
  if (value.includes('steam')) tags.push('steam')
  if (value.includes('epic')) tags.push('epic')
  if (value.includes('browser') || value.includes('web')) tags.push('browser')
  if (value.includes('playstation') || value.includes('ps4') || value.includes('ps5')) {
    tags.push('playstation')
  }
  if (value.includes('xbox')) tags.push('xbox')

  return tags
}

const mapGiveaway = (item) => {
  const platforms = String(item.platforms || 'PC')
  const worth = item.worth || 'Free'
  const platformTags = [...new Set(platforms.split(',').flatMap(tagsFor))]

  return {
    id: `gp-${item.id}`,
    kind: 'giveaway',
    title: String(item.title || '').trim(),
    description: item.description || '',
    instructions: String(item.instructions || '')
      .split(/\r?\n/)
      .map((step) => step.trim())
      .filter(Boolean),
    image: item.image || item.thumbnail || '',
    thumb: item.thumbnail || item.image || '',
    url: item.open_giveaway_url || item.gamerpower_url || GAMERPOWER_URL,
    platform: platforms.replace(/\s*,\s*/g, ' / '),
    platformTags: platformTags.length ? platformTags : ['pc'],
    worth,
    worthValue: worthToNumber(worth),
    endDate: parseDate(item.end_date),
    published: parseDate(item.published_date) || 0,
    popularity: Number(item.users) || 0,
  }
}

const mapGame = (item) => {
  const platform = item.platform || 'PC (Windows)'
  const platformTags = [...new Set(tagsFor(platform))]

  return {
    id: `ftg-${item.id}`,
    kind: 'game',
    title: String(item.title || '').trim(),
    description: item.short_description || item.description || '',
    instructions: [],
    image: item.thumbnail || '',
    thumb: item.thumbnail || '',
    url: item.game_url || FREETOGAME_URL,
    platform,
    platformTags: platformTags.length ? platformTags : ['pc'],
    worth: 'F2P',
    worthValue: 0,
    endDate: null,
    published: parseDate(item.release_date) || 0,
    popularity: Number(item.id) || 0,
  }
}

const loadLoot = async ({ cacheKey, devUrl, apiUrl, mapper, fallback }) => {
  const cached = readCache(cacheKey)
  if (cached) return { items: cached, offline: false, cached: true }

  // Dev uses the Vite proxy. Production calls the upstream APIs directly first
  // (both send Access-Control-Allow-Origin: *), then the public CORS bridge,
  // then the offline snapshot if every transport fails.
  const attempts = import.meta.env.DEV
    ? [devUrl, apiUrl, CORS_BRIDGE + encodeURIComponent(apiUrl)]
    : [apiUrl, CORS_BRIDGE + encodeURIComponent(apiUrl)]

  for (const url of attempts) {
    try {
      const payload = await fetchJson(url)
      if (!Array.isArray(payload)) continue

      const items = payload.map(mapper).filter((item) => item.title)
      if (!items.length) continue

      writeCache(cacheKey, items)
      return { items, offline: false, cached: false }
    } catch {
      // Try the next transport, then fall back to the offline snapshot.
    }
  }

  return { items: fallback, offline: true, cached: false }
}

export const getGiveaways = () =>
  loadLoot({
    cacheKey: 'giveaways',
    devUrl: '/api/gamerpower/api/giveaways',
    apiUrl: GAMERPOWER_URL,
    mapper: mapGiveaway,
    fallback: fallbackGiveaways,
  })

export const getFreeGames = () =>
  loadLoot({
    cacheKey: 'games',
    devUrl: '/api/freetogame/api/games',
    apiUrl: FREETOGAME_URL,
    mapper: mapGame,
    fallback: fallbackGames,
  })
