const PLATFORM_LABELS = {
  pc: 'PC',
  steam: 'STEAM',
  epic: 'EPIC',
  browser: 'BROWSER',
  playstation: 'PLAYSTATION',
  xbox: 'XBOX',
}

export const platformLabel = (tags) => {
  const labels = (tags || []).map((tag) => PLATFORM_LABELS[tag]).filter(Boolean)
  return labels.length ? labels.join(' / ') : 'PC'
}

export const worthBadge = (item) => {
  if (item.kind === 'game') return 'F2P'
  const value = Number(item.worthValue) || 0
  return value > 0 ? `${item.worth} → FREE` : 'FREE'
}

// Remote thumbnails can expire or be hotlink-blocked; swap once to local art.
export const thumbFallback = (event) => {
  const image = event.currentTarget
  if (image.dataset.fallback) return
  image.dataset.fallback = 'true'
  image.src = '/img/gallery-1.webp'
}
