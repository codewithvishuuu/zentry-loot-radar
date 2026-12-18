import { useSyncExternalStore } from 'react'
import { toVaultGame } from '../utils/rawg'

const STORAGE_KEY = 'zentry_rawg_vault_v1'
const listeners = new Set()

const cleanVault = (list) => {
  const seen = new Set()
  const cleaned = []

  for (const entry of list) {
    const game = toVaultGame(entry)
    if (game.id === undefined || game.id === null || !game.name) continue
    const id = String(game.id)
    if (seen.has(id)) continue
    seen.add(id)
    cleaned.push(game)
  }

  return cleaned
}

const readVault = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? cleanVault(parsed) : []
  } catch {
    return []
  }
}

let items = typeof window !== 'undefined' ? readVault() : []

const emit = () => listeners.forEach((listener) => listener())

const commit = (next) => {
  items = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Private mode / quota: keep the in-memory vault working for this session.
  }
  emit()
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => items

const toggleItem = (game) => {
  if (game?.id === undefined || game?.id === null || !String(game?.name || '').trim()) {
    return
  }
  const id = String(game.id)
  if (items.some((saved) => String(saved.id) === id)) {
    commit(items.filter((saved) => String(saved.id) !== id))
  } else {
    commit([toVaultGame(game), ...items])
  }
}

const removeItem = (id) => {
  const key = String(id)
  commit(items.filter((saved) => String(saved.id) !== key))
}

const clearVault = () => commit([])

const isSaved = (id) => items.some((saved) => String(saved.id) === String(id))

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    items = readVault()
    emit()
  })
}

export const useVault = () => {
  const vault = useSyncExternalStore(subscribe, getSnapshot)

  return {
    items: vault,
    toggleItem,
    isSaved,
    removeItem,
    clearVault,
  }
}
