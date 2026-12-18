import {
  FaAndroid,
  FaApple,
  FaGamepad,
  FaGlobe,
  FaLinux,
  FaPlaystation,
  FaWindows,
  FaXbox,
} from 'react-icons/fa6'

export const imageFallback = (event) => {
  const image = event.currentTarget
  if (image.dataset.fallback) return
  image.dataset.fallback = 'true'
  image.src = '/img/gallery-1.webp'
}

export const scoreValue = (value) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

const entryName = (entry) => {
  if (typeof entry === 'string') return entry
  return entry?.platform?.name || entry?.name || ''
}

export const listNames = (list) => {
  if (!Array.isArray(list)) return []
  return [...new Set(list.map(entryName).filter(Boolean))]
}

export const releaseYear = (released) => {
  const year = String(released || '').slice(0, 4)
  return /^\d{4}$/.test(year) ? year : 'TBA'
}

export const toVaultGame = (game) => ({
  id: game?.id,
  name: String(game?.name || '').trim(),
  background_image: game?.background_image || '',
  rating: scoreValue(game?.rating),
  metacritic: scoreValue(game?.metacritic),
  released: game?.released || '',
  platforms: listNames(game?.platforms),
  genres: listNames(game?.genres),
})

export const platformMeta = (name) => {
  const value = String(name || '').toLowerCase()

  if (/windows|\bpc\b/.test(value)) return { Icon: FaWindows, label: 'PC' }
  if (value.includes('playstation 5') || value === 'ps5') {
    return { Icon: FaPlaystation, label: 'PS5' }
  }
  if (value.includes('playstation 4') || value === 'ps4') {
    return { Icon: FaPlaystation, label: 'PS4' }
  }
  if (value.includes('playstation')) return { Icon: FaPlaystation, label: 'PS' }
  if (value.includes('xbox')) return { Icon: FaXbox, label: 'XBOX' }
  if (value.includes('nintendo switch')) return { Icon: FaGamepad, label: 'SWITCH' }
  if (value.includes('nintendo')) return { Icon: FaGamepad, label: 'NINTENDO' }
  if (value.includes('mac') || value.includes('ios') || value.includes('apple')) {
    return { Icon: FaApple, label: value.includes('ios') ? 'IOS' : 'MAC' }
  }
  if (value.includes('linux')) return { Icon: FaLinux, label: 'LINUX' }
  if (value.includes('android')) return { Icon: FaAndroid, label: 'ANDROID' }
  if (value.includes('web') || value.includes('browser')) {
    return { Icon: FaGlobe, label: 'WEB' }
  }
  return {
    Icon: FaGamepad,
    label: value ? value.split(/\s+/)[0].slice(0, 8).toUpperCase() : 'PLATFORM',
  }
}
