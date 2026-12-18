import { useEffect, useMemo, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  FaArrowRight,
  FaArrowUpRightFromSquare,
  FaBookmark,
  FaChevronDown,
  FaClock,
  FaMagnifyingGlass,
  FaRegBookmark,
  FaXmark,
} from 'react-icons/fa6'
import AnimatedTitle from './AnimatedTitle'
import SideDrawer from './SideDrawer'
import { useVault } from '../hooks/useVault'
import { getFreeGames, getGiveaways } from '../services/lootApi'
import { platformLabel, thumbFallback, worthBadge } from '../utils/loot'

const PAGE_SIZE = 9

const TABS = [
  { value: 'giveaways', label: 'ACTIVE GIVEAWAYS' },
  { value: 'games', label: 'FREE-TO-PLAY' },
]

const PLATFORM_FILTERS = [
  { value: 'all', label: 'ALL' },
  { value: 'pc', label: 'PC' },
  { value: 'steam', label: 'STEAM' },
  { value: 'epic', label: 'EPIC' },
  { value: 'browser', label: 'BROWSER' },
]

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'worth', label: 'Highest Worth' },
  { value: 'popular', label: 'Popularity' },
]

const FALLBACK_CLAIM_STEPS = [
  'Open the official giveaway page with the CLAIM LOOT button.',
  'Sign in to the platform account that will receive the loot.',
  'Redeem the offer before the live timer runs out.',
]

const getCountdown = (item, now) => {
  if (!item.endDate) return null
  const remaining = item.endDate - now
  if (remaining <= 0) return { expired: true, label: 'GIVEAWAY ENDED' }

  const total = Math.floor(remaining / 1000)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const pad = (value) => String(value).padStart(2, '0')

  return {
    expired: false,
    label: `ENDS IN ${days}D ${pad(hours)}H ${pad(minutes)}M ${pad(seconds)}S`,
  }
}

const detectRig = () => {
  const rig = {
    cores: navigator.hardwareConcurrency || null,
    memory: navigator.deviceMemory || null,
    gpu: 'UNKNOWN GPU',
  }

  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')

    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
      const renderer = debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER)

      if (renderer) {
        const parts = String(renderer)
          .replace(/^ANGLE \(/, '')
          .replace(/\)$/, '')
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
        const branded = parts.filter((part) =>
          /nvidia|amd|intel|apple|radeon|geforce|adreno|mali|swiftshader|llvmpipe|mesa|graphics/i.test(part)
        )
        const picked = (branded.length ? branded : parts).sort(
          (a, b) => b.length - a.length
        )[0] || ''
        const cleaned = picked
          .replace(/^ANGLE Metal Renderer:\s*/i, '')
          .replace(/\s*(Direct3D11|Direct3D9|vs_\d+_\d+).*$/i, '')
          .replace(/^Vulkan\s+[\d.]+\s+/i, '')
          .replace(/\(0x[0-9a-f]+\)/gi, '')
          .trim()
          .toUpperCase()

        if (cleaned) rig.gpu = cleaned.slice(0, 38)
      }

      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  } catch {
    // WebGL can be disabled or blocked; keep the fallback labels.
  }

  return rig
}

const RigBadge = () => {
  const [rig] = useState(detectRig)

  const hardware = rig
    ? `${rig.cores ? `${rig.cores} CORES` : 'CORES N/A'} · ${
        rig.memory ? `${rig.memory} GB RAM` : 'RAM N/A'
      }`
    : 'READING HARDWARE...'

  return (
    <div className="font-general w-full shrink-0 rounded-xl border border-white/10 bg-[#0B0B0F] px-4 py-3.5 lg:w-[19rem]">
      <p className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#EDFF66]/80">
        <span className="h-1.5 w-1.5 rounded-full bg-[#EDFF66]" aria-hidden="true" />
        DETECTED RIG
      </p>
      <p className="mt-2 truncate text-[10px] uppercase tracking-[0.14em] text-white/75">
        {hardware}
      </p>
      <p
        className="mt-1.5 truncate text-[9px] uppercase tracking-[0.14em] text-white/35"
        title={rig?.gpu}
      >
        {rig ? rig.gpu : 'GPU // SCANNING'}
      </p>
    </div>
  )
}

const LootCard = ({ item, now, saved, onSave, onOpen }) => {
  const countdown = getCountdown(item, now)

  return (
    <article
      data-cursor="INSPECT"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(item)
        }
      }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0B0F] text-left transition-[border-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[#EDFF66]/60 hover:shadow-[0_22px_60px_rgba(237,255,102,0.07)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-zinc-900">
        <img
          src={item.image || item.thumb}
          alt=""
          loading="lazy"
          onError={thumbFallback}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30"
        />

        <span className="font-general absolute left-3 top-3 max-w-[55%] truncate rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
          {platformLabel(item.platformTags)}
        </span>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onSave(item)
          }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.title} from vault` : `Save ${item.title} to vault`}
          className={`font-general absolute right-3 top-3 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md transition-colors duration-300 ${
            saved
              ? 'border-[#EDFF66] bg-[#EDFF66] text-black'
              : 'border-white/20 bg-black/65 text-white/85 hover:border-[#EDFF66]/70 hover:text-[#EDFF66]'
          }`}
        >
          {saved ? (
            <FaBookmark aria-hidden="true" className="text-[9px]" />
          ) : (
            <FaRegBookmark aria-hidden="true" className="text-[9px]" />
          )}
          {saved ? 'SAVED' : 'SAVE'}
        </button>

        <span className="font-general absolute bottom-3 left-3 rounded-md bg-[#EDFF66] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-black shadow-[0_6px_20px_rgba(0,0,0,0.35)]">
          {worthBadge(item)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-zentry break-words text-[1.55rem] leading-[0.95] text-white transition-colors duration-300 group-hover:text-[#EDFF66]">
          {item.title}
        </h3>
        <p className="font-circular mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#DFDFF0]/55">
          {item.description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span
              className={`font-general flex min-w-0 items-center gap-1.5 truncate text-[9px] uppercase tracking-[0.14em] ${
                countdown && !countdown.expired ? 'text-[#EDFF66]/85' : 'text-white/40'
              }`}
            >
              <FaClock aria-hidden="true" className="shrink-0 text-[9px]" />
              <span className="truncate">
                {countdown ? countdown.label : 'ALWAYS FREE // NO TIMER'}
              </span>
            </span>
            <span className="font-general flex shrink-0 items-center gap-1 text-[9px] uppercase tracking-[0.16em] text-white/35 transition-colors duration-300 group-hover:text-white">
              DETAILS
              <FaArrowRight
                aria-hidden="true"
                className="text-[8px] transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

const LootDetail = ({ item, now, saved, onToggleSave, onClose }) => {
  const countdown = getCountdown(item, now)
  const steps =
    item.kind === 'giveaway'
      ? (item.instructions?.length ? item.instructions : FALLBACK_CLAIM_STEPS).map((step) =>
          step.replace(/^\s*\d+[.)]\s*/, '')
        )
      : []

  return (
    <>
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-zinc-900">
        <img
          src={item.image || item.thumb}
          alt={item.title}
          onError={thumbFallback}
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-black/20 to-black/45"
        />

        <button
          type="button"
          data-autofocus
          onClick={onClose}
          aria-label="Close loot details"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/80 backdrop-blur-md transition-colors duration-300 hover:border-[#EDFF66]/60 hover:text-[#EDFF66]"
        >
          <FaXmark aria-hidden="true" />
        </button>

        <div className="absolute inset-x-5 bottom-4 flex flex-wrap items-center gap-2">
          <span className="font-general rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
            {platformLabel(item.platformTags)}
          </span>
          <span className="font-general rounded-md bg-[#EDFF66] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-black">
            {worthBadge(item)}
          </span>
          {countdown ? (
            <span
              className={`font-general rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] backdrop-blur-md ${
                countdown.expired ? 'text-white/50' : 'text-[#EDFF66]'
              }`}
            >
              {countdown.label}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 md:px-6 md:py-6">
        <p className="font-general text-[9px] uppercase tracking-[0.3em] text-[#EDFF66]/75">
          {item.kind === 'giveaway'
            ? 'ACTIVE GIVEAWAY // LOOT DETAIL'
            : 'FREE-TO-PLAY // LOOT DETAIL'}
        </p>
        <h2
          id="loot-detail-title"
          className="font-zentry mt-2 break-words text-[clamp(1.9rem,4.5vw,2.75rem)] leading-[0.95] text-white"
        >
          {item.title}
        </h2>
        <p className="font-circular mt-4 text-sm leading-relaxed text-[#DFDFF0]/65 md:text-[15px]">
          {item.description}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
            <dt className="font-general text-[8px] uppercase tracking-[0.22em] text-white/35">
              PLATFORM
            </dt>
            <dd className="font-general mt-1 break-words text-[10px] uppercase tracking-[0.1em] text-white/80">
              {item.platform}
            </dd>
          </div>
          <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
            <dt className="font-general text-[8px] uppercase tracking-[0.22em] text-white/35">
              WORTH
            </dt>
            <dd className="font-general mt-1 break-words text-[10px] font-semibold uppercase tracking-[0.1em] text-[#EDFF66]">
              {worthBadge(item)}
            </dd>
          </div>
        </dl>

        {steps.length > 0 ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-4 md:p-5">
            <p className="font-general text-[9px] font-semibold uppercase tracking-[0.28em] text-[#EDFF66]/80">
              HOW TO CLAIM
            </p>
            <ol className="mt-4 space-y-3.5">
              {steps.map((step, index) => (
                <li
                  key={`${index}-${step.slice(0, 16)}`}
                  className="flex gap-3 text-sm leading-relaxed text-[#DFDFF0]/70"
                >
                  <span className="font-general flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#EDFF66]/40 text-[9px] text-[#EDFF66]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 break-words">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-4 md:p-5">
            <p className="font-general text-[9px] font-semibold uppercase tracking-[0.28em] text-[#EDFF66]/80">
              FREE-TO-PLAY ACCESS
            </p>
            <p className="font-circular mt-2 text-sm leading-relaxed text-[#DFDFF0]/60">
              No claim window or key required. Hit PLAY NOW to open the official game
              page and jump in for free.
            </p>
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-3 border-t border-white/10 bg-[#0B0B0F] p-4 sm:flex-row sm:items-center md:px-6 md:py-5">
        <button
          type="button"
          onClick={() => onToggleSave(item)}
          aria-pressed={saved}
          className={`font-general inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 sm:flex-1 ${
            saved
              ? 'border border-[#EDFF66]/60 bg-[#EDFF66]/10 text-[#EDFF66] hover:bg-[#EDFF66]/20'
              : 'border border-white/20 text-white hover:border-[#EDFF66]/60 hover:text-[#EDFF66]'
          }`}
        >
          {saved ? (
            <FaBookmark aria-hidden="true" className="text-[10px]" />
          ) : (
            <FaRegBookmark aria-hidden="true" className="text-[10px]" />
          )}
          {saved ? 'SAVED IN VAULT' : 'SAVE TO VAULT'}
        </button>
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-general inline-flex items-center justify-center gap-2 rounded-full bg-[#EDFF66] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white sm:flex-1"
        >
          {item.kind === 'giveaway' ? 'CLAIM LOOT' : 'PLAY NOW'}
          <FaArrowUpRightFromSquare aria-hidden="true" className="text-[10px]" />
        </a>
      </div>
    </>
  )
}

const LootRadar = () => {
  const { toggleItem, isSaved } = useVault()
  const [tab, setTab] = useState('giveaways')
  const [data, setData] = useState({ giveaways: [], games: [] })
  const [offline, setOffline] = useState({ giveaways: false, games: false })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('all')
  const [sort, setSort] = useState('newest')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let alive = true

    Promise.all([getGiveaways(), getFreeGames()]).then(([giveaways, games]) => {
      if (!alive) return
      setData({ giveaways: giveaways.items, games: games.items })
      setOffline({ giveaways: giveaways.offline, games: games.offline })
      setLoading(false)
    })

    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Async cards change page height, so downstream scroll triggers need fresh positions.
  useEffect(() => {
    if (loading) return undefined
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => window.cancelAnimationFrame(frame)
  }, [loading, visibleCount, tab])

  const source = tab === 'giveaways' ? data.giveaways : data.games

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = source.filter((item) => {
      if (platform !== 'all' && !item.platformTags?.includes(platform)) return false
      if (!query) return true
      return `${item.title} ${item.description}`.toLowerCase().includes(query)
    })

    const sorted = [...list]
    if (sort === 'worth') {
      sorted.sort((a, b) => b.worthValue - a.worthValue || b.popularity - a.popularity)
    } else if (sort === 'popular') {
      sorted.sort((a, b) => b.popularity - a.popularity)
    } else {
      sorted.sort((a, b) => (b.published || 0) - (a.published || 0))
    }
    return sorted
  }, [source, platform, search, sort])

  const shown = visible.slice(0, visibleCount)

  const selectTab = (next) => {
    if (next === tab) return
    setTab(next)
    setPlatform('all')
    setVisibleCount(PAGE_SIZE)
  }

  const handleTabKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const index = TABS.findIndex((item) => item.value === tab)
    const step = event.key === 'ArrowRight' ? 1 : -1
    const next = TABS[(index + step + TABS.length) % TABS.length]
    selectTab(next.value)
    document.getElementById(`loot-tab-${next.value}`)?.focus()
  }

  const openDetail = (item) => {
    setSelected(item)
    setDetailOpen(true)
  }

  const closeDetail = () => setDetailOpen(false)

  const resetFilters = () => {
    setSearch('')
    setPlatform('all')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section
      id="vault"
      className="relative overflow-hidden bg-black px-4 py-24 text-[#DFDFF0] md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-general text-[10px] uppercase tracking-[0.36em] text-[#EDFF66]/70 md:text-xs">
            LIVE RADAR // REAL-TIME API
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            {!loading && offline[tab] ? (
              <span className="font-general rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[9px] uppercase tracking-[0.2em] text-white/45">
                OFFLINE SNAPSHOT
              </span>
            ) : null}
            <span className="font-general flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-white/70">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EDFF66] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#EDFF66]" />
              </span>
              <span className="text-white/85">LIVE FEED</span>
              <span aria-hidden="true" className="text-white/20">
                /
              </span>
              <span>
                {loading ? 'SYNCING' : `${data.giveaways.length} ACTIVE GIVEAWAYS`}
              </span>
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <AnimatedTitle
            title="FREE L<b>O</b>OT & TRENDING PR<b>O</b>JECTS"
            containerClass="min-w-0 text-left text-[clamp(2.15rem,5.2vw,4.6rem)] leading-[0.92] tracking-tight text-white [&>span]:justify-start"
          />
          <RigBadge />
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-[#0B0B0F] p-4 md:mt-12 md:p-5">
          <div className="flex flex-col gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Loot feed"
              onKeyDown={handleTabKeyDown}
              className="inline-flex w-full rounded-full border border-white/10 bg-black/60 p-1 sm:w-auto"
            >
              {TABS.map((item) => {
                const active = tab === item.value
                return (
                  <button
                    key={item.value}
                    id={`loot-tab-${item.value}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="loot-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => selectTab(item.value)}
                    className={`font-general flex-1 whitespace-nowrap rounded-full px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 sm:flex-none sm:px-5 ${
                      active
                        ? 'bg-[#EDFF66] text-black'
                        : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative block">
                <span className="sr-only">Search loot</span>
                <FaMagnifyingGlass
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[11px] text-white/35"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setVisibleCount(PAGE_SIZE)
                  }}
                  placeholder="SEARCH LOOT..."
                  className="font-general w-full rounded-full border border-white/10 bg-black/60 py-2.5 pl-9 pr-4 text-[10px] uppercase tracking-[0.12em] text-white placeholder:text-white/30 transition-colors duration-300 hover:border-white/20 focus:border-[#EDFF66]/60 sm:w-60 lg:w-72"
                />
              </label>

              <div className="relative">
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value)
                    setVisibleCount(PAGE_SIZE)
                  }}
                  aria-label="Sort loot"
                  style={{ colorScheme: 'dark' }}
                  className="font-general w-full appearance-none rounded-full border border-white/10 bg-black/60 py-2.5 pl-4 pr-9 text-[10px] uppercase tracking-[0.12em] text-white/80 transition-colors duration-300 hover:border-white/20 focus:border-[#EDFF66]/60 sm:w-48"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="bg-[#0B0B0F] text-white">
                      {option.label}
                    </option>
                  ))}
                </select>
                <FaChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] text-white/40"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-general w-full text-[9px] uppercase tracking-[0.24em] text-white/35 sm:mr-1 sm:w-auto">
              PLATFORM
            </span>
            {PLATFORM_FILTERS.map((filter) => {
              const active = platform === filter.value
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPlatform(filter.value)
                    setVisibleCount(PAGE_SIZE)
                  }}
                  className={`font-general rounded-full border px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 sm:px-3.5 sm:tracking-[0.16em] ${
                    active
                      ? 'border-[#EDFF66] bg-[#EDFF66] text-black'
                      : 'border-white/10 bg-black/40 text-white/55 hover:border-[#EDFF66]/50 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              )
            })}
          </div>
        </div>

        <div
          id="loot-panel"
          role="tabpanel"
          aria-labelledby={`loot-tab-${tab}`}
          aria-busy={loading}
          className="mt-8"
        >
          {loading ? (
            <div
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              aria-hidden="true"
            >
              {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F]"
                >
                  <div className="aspect-[16/10] animate-pulse bg-white/[0.05]" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-white/[0.07]" />
                    <div className="h-3 w-full animate-pulse rounded bg-white/[0.05]" />
                    <div className="h-3 w-5/6 animate-pulse rounded bg-white/[0.05]" />
                    <div className="mt-5 h-3 w-1/2 animate-pulse rounded bg-white/[0.05]" />
                  </div>
                </div>
              ))}
            </div>
          ) : shown.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((item) => (
                <LootCard
                  key={item.id}
                  item={item}
                  now={now}
                  saved={isSaved(item.id)}
                  onSave={toggleItem}
                  onOpen={openDetail}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0B0B0F] px-6 py-16 text-center">
              <p className="font-zentry text-3xl leading-none text-white">NO LOOT FOUND</p>
              <p className="font-circular mt-3 max-w-sm text-sm leading-relaxed text-[#DFDFF0]/55">
                Nothing on this feed matches those filters. Widen the platform or clear
                the search to see everything again.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="font-general mt-5 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
              >
                RESET FILTERS
              </button>
            </div>
          )}
        </div>

        {!loading && visible.length > 0 ? (
          <div className="mt-10 flex flex-col items-center gap-4">
            <p className="font-general text-[9px] uppercase tracking-[0.24em] text-white/35">
              Showing {shown.length} of {visible.length}{' '}
              {tab === 'giveaways' ? 'giveaways' : 'free-to-play titles'}
            </p>
            {visibleCount < visible.length ? (
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                className="font-general group inline-flex items-center gap-3 rounded-full border border-white/20 px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-white transition-colors duration-300 hover:border-[#EDFF66] hover:bg-[#EDFF66] hover:text-black"
              >
                LOAD MORE
                <FaChevronDown
                  aria-hidden="true"
                  className="text-[9px] transition-transform duration-300 group-hover:translate-y-0.5"
                />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <SideDrawer
        open={detailOpen}
        onClose={closeDetail}
        id="loot-detail-drawer"
        labelledBy="loot-detail-title"
        panelClass="max-w-xl"
      >
        {selected ? (
          <LootDetail
            item={selected}
            now={now}
            saved={isSaved(selected.id)}
            onToggleSave={toggleItem}
            onClose={closeDetail}
          />
        ) : null}
      </SideDrawer>
    </section>
  )
}

export default LootRadar
