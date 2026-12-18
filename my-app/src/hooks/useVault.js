import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'zentry_vault_v1'
const listeners = new Set()

const readVault = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

let items = readVault()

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

// Vitest free, shared across every component that calls useVault().
const worthOf = (item) => {
  if (item.kind !== 'giveaway') return 0
  const match = String(item.worth || '').match(/(\d+(?:\.\d+)?)/)
  return match ? Number(match[1]) : 0
}

const toggleItem = (item) => {
  if (!item?.id) return
  if (items.some((saved) => saved.id === item.id)) {
    commit(items.filter((saved) => saved.id !== item.id))
  } else {
    commit([{ ...item }, ...items])
  }
}

const removeItem = (id) => {
  commit(items.filter((saved) => saved.id !== id))
}

const clearVault = () => commit([])

const isSaved = (id) => items.some((saved) => saved.id === id)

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
    totalValueSaved: vault.reduce((sum, item) => sum + worthOf(item), 0),
  }
}
