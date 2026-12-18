import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  FaArrowUpRightFromSquare,
  FaBookmark,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaMagnifyingGlass,
  FaRegBookmark,
  FaRotateRight,
  FaStar,
  FaXmark,
} from 'react-icons/fa6'
import AnimatedTitle from './AnimatedTitle'
import GameDetailModal from './GameDetailModal'
import { useVault } from '../hooks/useVault'
import {
  fetchGameDetails,
  fetchGameScreenshots,
  fetchGames,
  isRawgConfigured,
} from '../services/rawgApi'
import {
  fetchTopRatedGames,
  fetchUpcomingGames,
} from '../services/igdbApi'
import {
  imageFallback,
  listNames,
  platformMeta,
  releaseYear,
  scoreValue,
} from '../utils/rawg'

gsap.registerPlugin(ScrollTrigger)

const PAGE_SIZE = 9
const DEBOUNCE_MS = 450

const GENRES = [
  { value: 'all', label: 'ALL' },
  { value: 'action', label: 'ACTION' },
  { value: 'role-playing-games-rpg', label: 'RPG' },
  { value: 'shooter', label: 'SHOOTER' },
  { value: 'adventure', label: 'ADVENTURE' },
  { value: 'indie', label: 'INDIE' },
]

const SORT_OPTIONS = [
  { value: '-added', label: 'Trending (-added)' },
  { value: '-metacritic', label: 'Top Rated (-metacritic)' },
  { value: '-released', label: 'Newest (-released)' },
  { value: '-rating', label: 'Popular (-rating)' },
]

const MODES = [
  { value: 'discover', label: 'DISCOVER', hint: 'RAWG / IGDB' },
  { value: 'upcoming', label: 'UPCOMING', hint: 'IGDB HYPE TRACKER' },
]

const DISCOVER_SOURCES = [
  { value: 'rawg', label: 'RAWG' },
  { value: 'igdb', label: 'IGDB' },
]

const loadTopRated = (force) => fetchTopRatedGames({ force })
const loadUpcoming = (force) => fetchUpcomingGames({ force })

const useFeed = (active, load) => {
  const [feed, setFeed] = useState({ status: 'idle', items: [], error: null })
  const [attempt, setAttempt] = useState(0)
  const requestRef = useRef(0)

  useEffect(() => {
    if (!active) return undefined
    const requestId = requestRef.current + 1
    requestRef.current = requestId

    load(attempt > 0)
      .then((items) => {
        if (requestRef.current !== requestId) return
        setFeed({
          status: 'ready',
          items: Array.isArray(items) ? items : [],
          error: null,
        })
      })
      .catch((error) => {
        if (requestRef.current !== requestId) return
        setFeed({ status: 'error', items: [], error })
      })

    return () => {
      requestRef.current += 1
    }
  }, [active, load, attempt])

  const retry = () => {
    setFeed({ status: 'loading', items: [], error: null })
    setAttempt((value) => value + 1)
  }

  return { ...feed, retry }
}

const META_CARD = 'min-w-0 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3'
const META_LABEL = 'font-general text-[8px] uppercase tracking-[0.22em] text-white/35'
const META_VALUE = 'font-general mt-1.5 break-words text-[10px] uppercase tracking-[0.1em] text-white/80'
const SECTION_LABEL = 'font-general text-[9px] font-semibold uppercase tracking-[0.28em] text-[#EDFF66]/80'

const detectRig = () => {
  const rig = { cores: null, memory: null, gpu: 'UNKNOWN GPU' }

  try {
    rig.cores = navigator.hardwareConcurrency || null
    rig.memory = navigator.deviceMemory || null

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
          /nvidia|amd|intel|apple|radeon|geforce|adreno|mali|swiftshader|llvmpipe|mesa|graphics/i.test(
            part
          )
        )
        const picked =
          (branded.length ? branded : parts).sort((a, b) => b.length - a.length)[0] || ''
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
    // Hardware hints and WebGL can be blocked; the badge keeps its fallback labels.
  }

  return rig
}

const RigBadge = () => {
  const [rig] = useState(detectRig)

  const hardware = `${rig.cores ? `${rig.cores} CORES` : 'CORES N/A'} · ${
    rig.memory ? `${rig.memory} GB RAM` : 'RAM N/A'
  }`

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
        title={rig.gpu}
      >
        {rig.gpu}
      </p>
    </div>
  )
}

const GameCard = ({ game, saved, onSave, onOpen }) => {
  const platforms = listNames(game.platforms)
  const genres = listNames(game.genres)
  const metacritic = scoreValue(game.metacritic)
  const rating = scoreValue(game.rating)
  const hypes = scoreValue(game.hypes)

  return (
    <article
      data-cursor="INSPECT"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(game)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(game)
        }
      }}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0B0F] text-left transition-[border-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[#EDFF66]/60 hover:shadow-[0_22px_60px_rgba(237,255,102,0.07)]"
    >
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-zinc-900">
        <img
          src={game.background_image || '/img/gallery-1.webp'}
          alt=""
          loading="lazy"
          onError={imageFallback}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/20 to-transparent"
        />

        <div className="absolute left-3 top-3 flex max-w-[58%] flex-wrap items-center gap-1.5">
          {platforms.slice(0, 2).map((name) => {
            const { Icon, label } = platformMeta(name)
            return (
              <span
                key={name}
                title={name}
                className="font-general inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/85 backdrop-blur-md"
              >
                <Icon aria-hidden="true" className="text-[9px]" />
                {label}
              </span>
            )
          })}
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onSave(game)
          }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${game.name} from vault` : `Save ${game.name} to vault`}
          className={`font-general absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] backdrop-blur-md transition-colors duration-300 ${
            saved
              ? 'border-[#EDFF66] bg-[#EDFF66] text-black'
              : 'border-white/20 bg-black/60 text-white/85 hover:border-[#EDFF66]/70 hover:text-[#EDFF66]'
          }`}
        >
          {saved ? (
            <FaBookmark aria-hidden="true" className="text-[9px]" />
          ) : (
            <FaRegBookmark aria-hidden="true" className="text-[9px]" />
          )}
          {saved ? 'SAVED' : 'SAVE'}
        </button>

        {metacritic !== null ? (
          <span
            title={`Metacritic ${metacritic}`}
            className={`font-general absolute bottom-3 left-3 inline-flex items-baseline gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] shadow-[0_6px_20px_rgba(0,0,0,0.35)] ${
              metacritic >= 75
                ? 'bg-[#EDFF66] text-black'
                : 'border border-white/20 bg-black/70 text-white/80 backdrop-blur-md'
            }`}
          >
            <span className="text-[8px] font-semibold tracking-[0.16em] opacity-70">MC</span>
            {metacritic}
          </span>
        ) : hypes > 0 ? (
          <span
            title={`IGDB hype ${Math.round(hypes)}`}
            className="font-general absolute bottom-3 left-3 inline-flex items-baseline gap-1.5 rounded-md border border-white/20 bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/85 shadow-[0_6px_20px_rgba(0,0,0,0.35)] backdrop-blur-md"
          >
            <span className="text-[8px] font-semibold tracking-[0.16em] text-[#EDFF66]/80">
              HYPE
            </span>
            {Math.round(hypes)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3
          title={game.name}
          className="font-zentry line-clamp-1 break-words text-[1.55rem] font-bold leading-none text-white transition-colors duration-300 group-hover:text-[#EDFF66]"
        >
          {game.name}
        </h3>

        <div className="mb-4 mt-3 flex min-h-[1.65rem] flex-wrap gap-1.5">
          {genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="font-general rounded-full border border-white/10 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-white/45"
            >
              {genre}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="font-general text-[10px] uppercase tracking-[0.16em] text-white/40">
            {releaseYear(game.released)}
          </span>
          <span className="font-general flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/75">
            <FaStar aria-hidden="true" className="text-[9px] text-[#EDFF66]" />
            {rating !== null ? rating.toFixed(1) : 'N/A'}
          </span>
        </div>
      </div>
    </article>
  )
}

const SkeletonGrid = () => (
  <div
    className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    aria-hidden="true"
  >
    {Array.from({ length: PAGE_SIZE }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F]"
      >
        <div className="aspect-[16/9] animate-pulse bg-white/[0.05]" />
        <div className="space-y-3 p-5">
          <div className="h-5 w-3/4 animate-pulse rounded bg-white/[0.07]" />
          <div className="h-5 w-1/2 animate-pulse rounded-full bg-white/[0.04]" />
          <div className="mt-5 h-3 w-full animate-pulse rounded bg-white/[0.05]" />
        </div>
      </div>
    ))}
  </div>
)

const GameGrid = ({ games, isSaved, onToggleSave, onOpen }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {games.map((game) => (
      <GameCard
        key={game.id}
        game={game}
        saved={isSaved(game.id)}
        onSave={onToggleSave}
        onOpen={onOpen}
      />
    ))}
  </div>
)

const FeedNotice = ({ eyebrow, title, body, onRetry, href, hrefLabel }) => (
  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F] px-6 py-12 text-center md:py-16">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#EDFF66]/10 blur-3xl"
    />
    <div className="relative mx-auto flex max-w-xl flex-col items-center">
      <span className="font-general rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-white/55">
        {eyebrow}
      </span>
      <p className="font-zentry mt-5 text-[clamp(1.75rem,4vw,2.6rem)] leading-none text-white">
        {title}
      </p>
      <p className="font-circular mt-4 max-w-md text-sm leading-relaxed text-[#DFDFF0]/55">
        {body}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="font-general inline-flex items-center gap-2 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
          >
            <FaRotateRight aria-hidden="true" className="text-[9px]" />
            RETRY
          </button>
        ) : null}
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-general inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors duration-300 hover:border-[#EDFF66] hover:bg-[#EDFF66] hover:text-black"
          >
            {hrefLabel}
            <FaArrowUpRightFromSquare aria-hidden="true" className="text-[9px]" />
          </a>
        ) : null}
      </div>
    </div>
  </div>
)

const IgdbFeed = ({
  feed,
  kicker,
  ariaLabel,
  emptyText,
  isSaved,
  onToggleSave,
  onOpen,
}) => {
  const loading = feed.status === 'idle' || feed.status === 'loading'
  const missingCredentials = feed.error?.code === 'IGDB_NOT_CONFIGURED'

  return (
    <>
      <div
        id="game-panel"
        role="region"
        aria-label={ariaLabel}
        aria-busy={loading}
        className="mt-8"
      >
        {loading ? <SkeletonGrid /> : null}

        {feed.status === 'ready' && feed.items.length > 0 ? (
          <GameGrid
            games={feed.items}
            isSaved={isSaved}
            onToggleSave={onToggleSave}
            onOpen={onOpen}
          />
        ) : null}

        {feed.status === 'ready' && feed.items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#0B0B0F] px-6 py-14 text-center">
            <p className="font-zentry text-3xl leading-none text-white">NO GAMES FOUND</p>
            <p className="font-circular mt-3 text-sm leading-relaxed text-[#DFDFF0]/55">
              {emptyText}
            </p>
          </div>
        ) : null}

        {feed.status === 'error' ? (
          <FeedNotice
            eyebrow={
              missingCredentials
                ? `${kicker} // CREDENTIALS REQUIRED`
                : `${kicker} // CONNECTION INTERRUPTED`
            }
            title={missingCredentials ? 'ADD IGDB KEYS TO .ENV' : 'IGDB FEED UNAVAILABLE'}
            body={
              missingCredentials
                ? 'Add your Twitch application credentials to my-app/.env, then restart the dev server. They are only read by the server-side /api/igdb proxy.'
                : 'IGDB did not answer this request. The Twitch credentials or connection may be unavailable, so try again.'
            }
            onRetry={feed.retry}
            href={missingCredentials ? 'https://dev.twitch.tv/console/apps' : ''}
            hrefLabel={missingCredentials ? 'TWITCH DEV CONSOLE' : ''}
          />
        ) : null}
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
        <p className="font-general text-[9px] uppercase tracking-[0.24em] text-white/35">
          {feed.status === 'ready' && feed.items.length > 0
            ? `${kicker} // ${feed.items.length} TITLES`
            : `${kicker} // IGDB ARCHIVE`}
        </p>
        <a
          href="https://www.igdb.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-general inline-flex items-center gap-1.5 text-[9px] tracking-[0.12em] text-white/35 transition-colors duration-300 hover:text-[#EDFF66]"
        >
          Powered by IGDB
          <FaArrowUpRightFromSquare aria-hidden="true" className="text-[8px]" />
        </a>
      </div>
    </>
  )
}

const SHOT_ARROW =
  'flex items-center justify-center rounded-full border border-white/20 bg-black/75 text-white/90 shadow-lg backdrop-blur-md transition-colors duration-300 hover:border-[#EDFF66] hover:text-[#EDFF66]'

const findTrailerId = (...sources) => {
  for (const source of sources) {
    if (!Array.isArray(source)) continue
    for (const video of source) {
      const id =
        typeof video === 'string' ? video : video?.video_id || video?.videoId
      if (typeof id === 'string' && /^[A-Za-z0-9_-]{6,}$/.test(id.trim())) {
        return id.trim()
      }
    }
  }
  return ''
}

const GameDetail = ({
  open,
  game,
  detail,
  screenshots,
  loading,
  error,
  saved,
  onToggleSave,
  onRetry,
  onClose,
}) => {
  const heroImage = detail?.background_image || game.background_image || ''
  const gameForVault = detail || game
  const title = detail?.name || game.name
  const metacritic = scoreValue(detail?.metacritic ?? game.metacritic)
  const released = detail?.released || game.released || 'TBA'
  const rating = scoreValue(detail?.rating ?? game.rating)
  const publishers = listNames(detail?.publishers)
  const genres = listNames(detail?.genres?.length ? detail.genres : game.genres)
  const platforms = listNames(detail?.platforms?.length ? detail.platforms : game.platforms)
  const description =
    [
      detail?.description_raw,
      game?.description_raw,
      game?.summary,
    ].find((value) => typeof value === 'string' && value.trim())?.trim() || ''
  const website =
    typeof detail?.website === 'string' && /^https?:\/\//i.test(detail.website)
      ? detail.website
      : ''
  const isIgdb = game.source === 'igdb'
  const archiveLabel = isIgdb
    ? 'IGDB ARCHIVE // GAME DOSSIER'
    : 'RAWG ARCHIVE // GAME DOSSIER'
  const trailerId = findTrailerId(detail?.videos, game.videos)

  const shotList = (Array.isArray(screenshots) ? screenshots : []).filter(
    (shot) => shot?.image
  )
  const shotImages = shotList.map((shot) => shot.image).filter(Boolean)
  const viewerImages = shotImages.length ? shotImages : heroImage ? [heroImage] : []
  const [activeIndex, setActiveIndex] = useState(0)
  const [mediaMode, setMediaMode] = useState('screenshots')
  const stripRef = useRef(null)
  const safeIndex = viewerImages.length ? Math.min(activeIndex, viewerImages.length - 1) : 0
  const activeImage = viewerImages[safeIndex] || ''
  const hasGalleryNav = shotImages.length > 1
  const showTrailer = Boolean(trailerId) && mediaMode === 'trailer'

  const stepShot = (direction) => {
    if (!hasGalleryNav) return
    setMediaMode('screenshots')
    setActiveIndex((previous) => {
      const current = Math.min(previous, viewerImages.length - 1)
      return (current + direction + viewerImages.length) % viewerImages.length
    })
  }

  useEffect(() => {
    if (!open || !hasGalleryNav || showTrailer) return undefined

    const total = viewerImages.length
    const handleKeyDown = (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      event.preventDefault()
      const direction = event.key === 'ArrowRight' ? 1 : -1
      setActiveIndex((previous) => {
        const current = Math.min(previous, total - 1)
        return (current + direction + total) % total
      })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, hasGalleryNav, viewerImages.length, showTrailer])

  useEffect(() => {
    if (!shotImages.length) return
    const strip = stripRef.current
    const thumb = strip?.querySelector(`[data-shot-index="${safeIndex}"]`)
    if (!strip || !thumb) return

    const stripRect = strip.getBoundingClientRect()
    const thumbRect = thumb.getBoundingClientRect()
    const delta = thumbRect.left - stripRect.left - (stripRect.width - thumbRect.width) / 2
    strip.scrollTo({
      left: strip.scrollLeft + delta,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    })
  }, [safeIndex, shotImages.length])

  return (
    <div className="relative">
      <div className="relative aspect-[16/9] max-h-[460px] w-full overflow-hidden bg-zinc-900">
        {showTrailer ? (
          <div className="h-full w-full bg-black">
            <iframe
              key={trailerId}
              src={`https://www.youtube-nocookie.com/embed/${trailerId}?autoplay=1&rel=0`}
              title={`${title} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          </div>
        ) : activeImage ? (
          <img
            key={activeImage}
            src={activeImage}
            alt={title}
            onError={imageFallback}
            className="shot-reveal h-full w-full object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full bg-gradient-to-br from-[#15151c] via-[#0B0B0F] to-black"
          />
        )}
        {!showTrailer ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/30 to-black/20"
          />
        ) : null}

        <div className="absolute left-4 top-4 z-20 flex max-w-[calc(100%-5rem)] flex-wrap items-center gap-2 md:left-6 md:top-6">
          <span className="font-general rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[8px] uppercase tracking-[0.26em] text-[#EDFF66]/80 backdrop-blur-md md:text-[9px]">
            {archiveLabel}
          </span>
          {!showTrailer && shotImages.length > 0 ? (
            <span className="font-general rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[9px] font-semibold tracking-[0.12em] text-white/85 backdrop-blur-md">
              {safeIndex + 1} / {shotImages.length}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          data-autofocus
          onClick={onClose}
          aria-label="Close game details"
          className="absolute right-4 top-4 z-30 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white/80 backdrop-blur-md transition-colors duration-300 hover:border-[#EDFF66] hover:text-[#EDFF66] md:right-6 md:top-6"
        >
          <FaXmark aria-hidden="true" className="text-sm" />
        </button>

        {hasGalleryNav && !showTrailer ? (
          <>
            <button
              type="button"
              onClick={() => stepShot(-1)}
              aria-label="Previous screenshot"
              className={`${SHOT_ARROW} absolute left-3 top-1/2 z-20 h-10 w-10 -translate-y-1/2 md:left-5 md:h-11 md:w-11`}
            >
              <FaChevronLeft aria-hidden="true" className="text-xs" />
            </button>
            <button
              type="button"
              onClick={() => stepShot(1)}
              aria-label="Next screenshot"
              className={`${SHOT_ARROW} absolute right-3 top-1/2 z-20 h-10 w-10 -translate-y-1/2 md:right-5 md:h-11 md:w-11`}
            >
              <FaChevronRight aria-hidden="true" className="text-xs" />
            </button>
          </>
        ) : null}
      </div>

      <div className="relative z-10 -mt-10 px-5 pb-5 md:-mt-14 md:px-7 md:pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2
            id="game-detail-title"
            className="font-zentry min-w-0 max-w-2xl break-words text-[clamp(1.9rem,4.2vw,3.25rem)] leading-[0.95] text-white"
          >
            {title}
          </h2>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <span className="font-general inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/75 backdrop-blur-md">
              <span className="text-white/40">METACRITIC</span>
              {metacritic !== null ? (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    metacritic >= 75
                      ? 'bg-[#EDFF66] text-black'
                      : 'bg-white/10 text-white'
                  }`}
                >
                  {metacritic}
                </span>
              ) : (
                <span>N/A</span>
              )}
            </span>

            <span className="font-general inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/75 backdrop-blur-md">
              <span className="text-white/40">RATING</span>
              <FaStar aria-hidden="true" className="text-[9px] text-[#EDFF66]" />
              {rating !== null ? rating.toFixed(1) : 'N/A'}
            </span>

            <button
              type="button"
              onClick={() => onToggleSave(gameForVault)}
              aria-pressed={saved}
              className={`font-general inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md transition-colors duration-300 md:text-[10px] ${
                saved
                  ? 'border-[#EDFF66]/60 bg-[#EDFF66]/10 text-[#EDFF66] hover:bg-[#EDFF66]/20'
                  : 'border-white/20 bg-black/60 text-white hover:border-[#EDFF66]/60 hover:text-[#EDFF66]'
              }`}
            >
              {saved ? (
                <FaBookmark aria-hidden="true" className="text-[10px]" />
              ) : (
                <FaRegBookmark aria-hidden="true" className="text-[10px]" />
              )}
              {saved ? 'SAVED IN VAULT' : 'SAVE TO VAULT'}
            </button>

            {website ? (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-general inline-flex items-center justify-center gap-2 rounded-full bg-[#EDFF66] px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.16em] text-black transition-colors duration-300 hover:bg-white md:text-[10px]"
              >
                OFFICIAL SITE
                <FaArrowUpRightFromSquare aria-hidden="true" className="text-[9px]" />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div className="px-5 pb-6 md:px-7 md:pb-8">
        {trailerId ? (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Game media"
              className="font-general inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/50 p-1"
            >
              <button
                type="button"
                aria-pressed={!showTrailer}
                onClick={() => setMediaMode('screenshots')}
                className={`rounded-full px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300 ${
                  !showTrailer
                    ? 'bg-[#EDFF66] text-black'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                SCREENSHOTS
              </button>
              <button
                type="button"
                aria-pressed={showTrailer}
                onClick={() => setMediaMode('trailer')}
                className={`rounded-full px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300 ${
                  showTrailer
                    ? 'bg-[#EDFF66] text-black'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                TRAILER
              </button>
            </div>
            <span className="font-general text-[9px] uppercase tracking-[0.2em] text-white/35">
              {showTrailer ? 'YOUTUBE PLAYER // IGDB' : 'SCREENSHOTS // IGDB'}
            </span>
          </div>
        ) : null}

        {loading ? (
          <div className="mt-1" aria-hidden="true">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[4.5rem] animate-pulse rounded-xl border border-white/10 bg-white/[0.04]"
                />
              ))}
            </div>
            <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="h-3 w-32 animate-pulse rounded bg-white/[0.06]" />
              <div className="h-3 w-full animate-pulse rounded bg-white/[0.05]" />
              <div className="h-3 w-11/12 animate-pulse rounded bg-white/[0.05]" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-white/[0.05]" />
            </div>
          </div>
        ) : (
          <>
            {error ? (
              <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className={SECTION_LABEL}>RAWG DETAILS UNAVAILABLE</p>
                  <p className="font-circular mt-1.5 text-sm leading-relaxed text-[#DFDFF0]/55">
                    Showing the archive data already loaded for this title.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="font-general inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition-colors duration-300 hover:border-[#EDFF66] hover:bg-[#EDFF66] hover:text-black"
                >
                  <FaRotateRight aria-hidden="true" className="text-[9px]" />
                  RETRY
                </button>
              </div>
            ) : null}

            {shotList.length > 0 ? (
              <div className="border-y border-white/10 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className={SECTION_LABEL}>
                    FULL HD SCREENSHOT GALLERY // {shotList.length}
                  </p>
                  <span className="font-general hidden items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] text-white/35 sm:inline-flex">
                    <FaChevronLeft aria-hidden="true" className="text-[7px]" />
                    SCROLL OR USE ARROW KEYS
                    <FaChevronRight aria-hidden="true" className="text-[7px]" />
                  </span>
                </div>

                <div className="relative mt-3">
                  {hasGalleryNav ? (
                    <>
                      <button
                        type="button"
                        onClick={() => stepShot(-1)}
                        aria-label="Scroll to previous screenshot"
                        className={`${SHOT_ARROW} absolute left-0 top-1/2 z-10 h-8 w-8 -translate-y-1/2`}
                      >
                        <FaChevronLeft aria-hidden="true" className="text-[10px]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepShot(1)}
                        aria-label="Scroll to next screenshot"
                        className={`${SHOT_ARROW} absolute right-0 top-1/2 z-10 h-8 w-8 -translate-y-1/2`}
                      >
                        <FaChevronRight aria-hidden="true" className="text-[10px]" />
                      </button>
                    </>
                  ) : null}

                  <div
                    ref={stripRef}
                    className="scrollbar-hide flex gap-2 overflow-x-auto overscroll-contain scroll-smooth px-10 py-1"
                  >
                    {shotList.map((shot, index) => {
                      const active = index === safeIndex
                      return (
                        <button
                          key={shot.id ?? `${shot.image.slice(-18)}-${index}`}
                          type="button"
                          data-shot-index={index}
                          onClick={() => {
                            setMediaMode('screenshots')
                            setActiveIndex(index)
                          }}
                          aria-label={`View screenshot ${index + 1}`}
                          aria-pressed={active}
                          className={`group relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg border bg-zinc-900 transition-colors duration-300 ${
                            active
                              ? 'border-[#EDFF66]'
                              : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img
                            src={shot.image}
                            alt=""
                            loading="lazy"
                            onError={imageFallback}
                            className={`h-full w-full object-cover transition-opacity duration-300 ${
                              active ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'
                            }`}
                          />
                          {active ? (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-0 h-0.5 bg-[#EDFF66]"
                            />
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className={META_CARD}>
                <dt className={META_LABEL}>RELEASE DATE</dt>
                <dd className={META_VALUE}>{released}</dd>
              </div>

              <div className={META_CARD}>
                <dt className={META_LABEL}>PUBLISHERS</dt>
                <dd className={META_VALUE}>{publishers.length ? publishers.join(', ') : 'N/A'}</dd>
              </div>

              <div className={META_CARD}>
                <dt className={META_LABEL}>GENRES</dt>
                <dd className={META_VALUE}>{genres.length ? genres.join(' / ') : 'N/A'}</dd>
              </div>

              <div className={META_CARD}>
                <dt className={META_LABEL}>PLATFORMS</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {platforms.length ? (
                    platforms.slice(0, 5).map((name) => {
                      const { Icon, label } = platformMeta(name)
                      return (
                        <span
                          key={name}
                          title={name}
                          className="font-general inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[8px] uppercase tracking-[0.12em] text-white/75"
                        >
                          <Icon aria-hidden="true" className="text-[8px]" />
                          {label}
                        </span>
                      )
                    })
                  ) : (
                    <span className="font-general text-[10px] uppercase tracking-[0.12em] text-white/35">
                      N/A
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-4 md:px-5 md:py-5">
              <p className={SECTION_LABEL}>ABOUT THIS GAME</p>
              {description ? (
                <p className="font-circular mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-[#DFDFF0]/65 md:text-[15px]">
                  {description}
                </p>
              ) : (
                <p className="font-circular mt-3 text-sm leading-relaxed text-[#DFDFF0]/45">
                  No description is available for this title yet.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const GameVault = () => {
  const { toggleItem, isSaved } = useVault()
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('all')
  const [ordering, setOrdering] = useState('-added')
  const [page, setPage] = useState(1)
  const [retryKey, setRetryKey] = useState(0)
  const [games, setGames] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [status, setStatus] = useState(() =>
    isRawgConfigured() ? 'loading' : 'missing'
  )
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState(false)

  const [mode, setMode] = useState('discover')
  const [source, setSource] = useState('rawg')
  const topFeed = useFeed(mode === 'discover' && source === 'igdb', loadTopRated)
  const upcomingFeed = useFeed(mode === 'upcoming', loadUpcoming)

  const [selected, setSelected] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailSession, setDetailSession] = useState(0)
  const [detail, setDetail] = useState(null)
  const [screenshots, setScreenshots] = useState([])
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState(false)
  const detailRequest = useRef(0)

  // Debounce typing before it hits the cached RAWG query.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = input.trim()
      if (next === query) return
      const configured = isRawgConfigured()
      setQuery(next)
      setPage(1)
      setStatus(configured ? 'loading' : 'missing')
      setGames([])
      setTotalCount(0)
      setLoadingMore(false)
      setLoadMoreError(false)
    }, DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [input, query])

  useEffect(() => {
    if (mode !== 'discover' || source !== 'rawg' || !isRawgConfigured()) {
      return undefined
    }

    let active = true
    const isFirstPage = page === 1

    fetchGames({
      page,
      pageSize: PAGE_SIZE,
      ordering,
      search: query,
      genres: genre === 'all' ? '' : genre,
    })
      .then((data) => {
        if (!active) return
        const results = Array.isArray(data.results) ? data.results : []
        const count = Number.isFinite(Number(data.count))
          ? Number(data.count)
          : results.length

        setTotalCount(count)
        setStatus('ready')

        if (isFirstPage) {
          setGames(results)
          setLoadingMore(false)
          setLoadMoreError(false)
          return
        }

        setGames((previous) => {
          const seen = new Set(previous.map((game) => game.id))
          return [...previous, ...results.filter((game) => !seen.has(game.id))]
        })
        setLoadingMore(false)
        setLoadMoreError(false)
      })
      .catch((error) => {
        if (!active) return
        if (isFirstPage) {
          setStatus(error?.code === 'RAWG_NO_KEY' ? 'missing' : 'error')
          setGames([])
          setTotalCount(0)
          return
        }
        setStatus('ready')
        setLoadingMore(false)
        setLoadMoreError(true)
      })

    return () => {
      active = false
    }
  }, [mode, source, query, genre, ordering, page, retryKey])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => window.cancelAnimationFrame(frame)
  }, [
    mode,
    source,
    status,
    games.length,
    topFeed.status,
    topFeed.items.length,
    upcomingFeed.status,
    upcomingFeed.items.length,
  ])

  useEffect(
    () => () => {
      detailRequest.current += 1
    },
    []
  )

  const startFirstPage = () => {
    setPage(1)
    setStatus(isRawgConfigured() ? 'loading' : 'missing')
    setGames([])
    setTotalCount(0)
    setLoadingMore(false)
    setLoadMoreError(false)
  }

  const selectGenre = (value) => {
    if (value === genre) return
    setGenre(value)
    startFirstPage()
  }

  const selectOrdering = (value) => {
    if (value === ordering) return
    setOrdering(value)
    startFirstPage()
  }

  const resetFilters = () => {
    const filtersChanged =
      input !== '' || query !== '' || genre !== 'all' || ordering !== '-added'
    setInput('')
    setQuery('')
    setGenre('all')
    setOrdering('-added')
    startFirstPage()
    if (!filtersChanged && isRawgConfigured()) {
      setRetryKey((value) => value + 1)
    }
  }

  const hasMore = status === 'ready' && games.length > 0 && games.length < totalCount

  const loadMore = () => {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    setLoadMoreError(false)
    if (loadMoreError) {
      setRetryKey((value) => value + 1)
    } else {
      setPage((value) => value + 1)
    }
  }

  const retryFirstPage = () => {
    startFirstPage()
    setRetryKey((value) => value + 1)
  }

  const loadDetail = (game) => {
    const requestId = detailRequest.current + 1
    detailRequest.current = requestId
    setDetail(null)
    setScreenshots([])
    setDetailLoading(true)
    setDetailError(false)

    Promise.allSettled([fetchGameDetails(game.id), fetchGameScreenshots(game.id)]).then(
      ([detailResult, shotsResult]) => {
        if (requestId !== detailRequest.current) return

        const details =
          detailResult.status === 'fulfilled' &&
          detailResult.value &&
          typeof detailResult.value === 'object'
            ? detailResult.value
            : null
        const shotsPayload = shotsResult.status === 'fulfilled' ? shotsResult.value : null
        const shotList = Array.isArray(shotsPayload)
          ? shotsPayload
          : Array.isArray(shotsPayload?.results)
            ? shotsPayload.results
            : []

        setDetail(details)
        setScreenshots(shotList)
        setDetailLoading(false)
        setDetailError(!details || shotsResult.status === 'rejected')
      }
    )
  }

  const openDetail = (game) => {
    setSelected(game)
    setDetailSession((value) => value + 1)
    setDetailOpen(true)

    if (game?.source === 'igdb') {
      detailRequest.current += 1
      setDetail(null)
      setScreenshots(Array.isArray(game.screenshots) ? game.screenshots : [])
      setDetailLoading(false)
      setDetailError(false)
      return
    }

    loadDetail(game)
  }

  const closeDetail = () => setDetailOpen(false)

  const retryDetail = () => {
    if (selected) loadDetail(selected)
  }

  const visibleGames = games
  const rawgActive = mode === 'discover' && source === 'rawg'
  const igdbTopActive = mode === 'discover' && source === 'igdb'
  const upcomingActive = mode === 'upcoming'

  const eyebrow = rawgActive
    ? 'RAWG DATABASE // HD ARCHIVE'
    : igdbTopActive
      ? 'IGDB DATABASE // TOP RATED ARCHIVE'
      : 'IGDB DATABASE // UPCOMING HYPE TRACKER'

  const feedBadge = rawgActive
    ? {
        name: 'RAWG LIVE',
        loading: status === 'loading',
        count: status === 'ready' ? totalCount : 0,
        unit: 'TITLES',
      }
    : igdbTopActive
      ? {
          name: 'IGDB LIVE',
          loading: topFeed.status === 'idle' || topFeed.status === 'loading',
          count: topFeed.status === 'ready' ? topFeed.items.length : 0,
          unit: 'TOP RATED',
        }
      : {
          name: 'IGDB HYPE',
          loading:
            upcomingFeed.status === 'idle' || upcomingFeed.status === 'loading',
          count:
            upcomingFeed.status === 'ready' ? upcomingFeed.items.length : 0,
          unit: 'UPCOMING',
        }

  return (
    <section
      id="vault"
      className="relative overflow-hidden bg-black px-4 pb-24 pt-28 text-[#DFDFF0] md:px-8 md:pb-32 md:pt-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-general text-[10px] uppercase tracking-[0.36em] text-[#EDFF66]/70 md:text-xs">
            {eyebrow}
          </p>

          <span className="font-general flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-white/70">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EDFF66] opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#EDFF66]" />
            </span>
            <span className="font-semibold text-[#EDFF66]">{feedBadge.name}</span>
            {feedBadge.loading ? (
              <>
                <span aria-hidden="true" className="text-white/20">
                  /
                </span>
                <span>SYNCING</span>
              </>
            ) : feedBadge.count > 0 ? (
              <>
                <span aria-hidden="true" className="text-white/20">
                  /
                </span>
                <span>
                  {rawgActive ? feedBadge.count.toLocaleString() : feedBadge.count}{' '}
                  {feedBadge.unit}
                </span>
              </>
            ) : null}
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <AnimatedTitle
            title="DISC<b>O</b>VER THE NEXT W<b>O</b>RLD"
            containerClass="min-w-0 text-left text-[clamp(2.15rem,5.2vw,4.6rem)] leading-[0.92] tracking-tight text-white [&>span]:justify-start"
          />
          <RigBadge />
        </div>

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Vault feeds"
            className="flex w-full flex-col gap-1 rounded-2xl border border-white/10 bg-[#0B0B0F] p-1.5 sm:flex-row sm:rounded-full lg:w-auto"
          >
            {MODES.map((item) => {
              const active = mode === item.value
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="game-panel"
                  onClick={() => setMode(item.value)}
                  className={`font-general flex flex-1 flex-col items-start gap-0.5 rounded-xl px-4 py-2.5 text-left transition-colors duration-300 sm:min-w-[10.5rem] sm:rounded-full sm:px-5 ${
                    active
                      ? 'bg-[#EDFF66] text-black'
                      : 'text-white/65 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                    {item.label}
                  </span>
                  <span
                    className={`text-[8px] uppercase tracking-[0.14em] ${
                      active ? 'text-black/60' : 'text-white/35'
                    }`}
                  >
                    {item.hint}
                  </span>
                </button>
              )
            })}
          </div>

          {mode === 'discover' ? (
            <div
              role="group"
              aria-label="Discover data source"
              className="flex w-fit items-center gap-1 rounded-full border border-white/10 bg-[#0B0B0F] p-1.5"
            >
              {DISCOVER_SOURCES.map((item) => {
                const active = source === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSource(item.value)}
                    className={`font-general rounded-full border px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 ${
                      active
                        ? 'border-white/15 bg-white text-black'
                        : 'border-transparent text-white/50 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          ) : (
            <span className="font-general w-fit rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[9px] uppercase tracking-[0.18em] text-white/50">
              HYPES &gt; 10 // RELEASING SOON
            </span>
          )}
        </div>

        {rawgActive ? (
          <>
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0B0B0F] p-4 md:p-5">
              <div className="flex flex-col gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
                <label className="relative block w-full lg:max-w-md">
                  <span className="sr-only">Search games</span>
                  <FaMagnifyingGlass
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[11px] text-white/35"
                  />
                  <input
                    type="search"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="SEARCH 500,000+ GAMES..."
                    className="font-general w-full rounded-full border border-white/10 bg-black/60 py-2.5 pl-9 pr-4 text-[10px] uppercase tracking-[0.12em] text-white placeholder:text-white/30 transition-colors duration-300 hover:border-white/20 focus:border-[#EDFF66]/60"
                  />
                </label>

                <div className="relative w-full sm:w-64">
                  <select
                    value={ordering}
                    onChange={(event) => selectOrdering(event.target.value)}
                    aria-label="Sort games"
                    style={{ colorScheme: 'dark' }}
                    className="font-general w-full appearance-none rounded-full border border-white/10 bg-black/60 py-2.5 pl-4 pr-9 text-[10px] uppercase tracking-[0.12em] text-white/80 transition-colors duration-300 hover:border-white/20 focus:border-[#EDFF66]/60"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                        className="bg-[#0B0B0F] text-white"
                      >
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

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="font-general w-full text-[9px] uppercase tracking-[0.24em] text-white/35 sm:mr-1 sm:w-auto">
                  GENRE
                </span>
                {GENRES.map((item) => {
                  const active = genre === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectGenre(item.value)}
                      className={`font-general rounded-full border px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 sm:px-3.5 sm:tracking-[0.16em] ${
                        active
                          ? 'border-[#EDFF66] bg-[#EDFF66] text-black'
                          : 'border-white/10 bg-black/40 text-white/55 hover:border-[#EDFF66]/50 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div
              id="game-panel"
              role="region"
              aria-label="Game results"
              aria-busy={status === 'loading'}
              className="mt-8"
            >
              {status === 'loading' ? <SkeletonGrid /> : null}

              {status === 'ready' && visibleGames.length > 0 ? (
                <GameGrid
                  games={visibleGames}
                  isSaved={isSaved}
                  onToggleSave={toggleItem}
                  onOpen={openDetail}
                />
              ) : null}

              {status === 'ready' && visibleGames.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0B0B0F] px-6 py-16 text-center">
                  <p className="font-zentry text-3xl leading-none text-white">
                    NO GAMES FOUND
                  </p>
                  <p className="font-circular mt-3 max-w-sm text-sm leading-relaxed text-[#DFDFF0]/55">
                    Nothing in the archive matches those filters. Try another genre, sort,
                    or search term.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-general mt-5 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
                  >
                    RESET FILTERS
                  </button>
                </div>
              ) : null}

              {status === 'missing' ? (
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F] px-6 py-12 text-center md:py-16">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#EDFF66]/10 blur-3xl"
                  />
                  <div className="relative mx-auto flex max-w-xl flex-col items-center">
                    <span className="font-general rounded-full border border-[#EDFF66]/30 bg-[#EDFF66]/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#EDFF66]">
                      RAWG API // KEY REQUIRED
                    </span>
                    <p className="font-zentry mt-5 break-words text-[clamp(1.75rem,4vw,2.6rem)] leading-none text-white">
                      ADD VITE_RAWG_API_KEY IN .ENV
                    </p>
                    <p className="font-circular mt-4 max-w-md text-sm leading-relaxed text-[#DFDFF0]/55">
                      Copy <code className="text-[#DFDFF0]/80">.env.example</code> to{' '}
                      <code className="text-[#DFDFF0]/80">.env</code> inside{' '}
                      <code className="text-[#DFDFF0]/80">my-app/</code>, paste your free
                      RAWG key, then restart the dev server.
                    </p>
                    <code className="font-general mt-5 max-w-full break-all rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-[10px] tracking-[0.08em] text-[#EDFF66]/85">
                      VITE_RAWG_API_KEY=your_rawg_api_key_here
                    </code>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={retryFirstPage}
                        className="font-general inline-flex items-center gap-2 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
                      >
                        <FaRotateRight aria-hidden="true" className="text-[9px]" />
                        RETRY
                      </button>
                      <a
                        href="https://rawg.io/apidocs"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-general inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors duration-300 hover:border-[#EDFF66] hover:bg-[#EDFF66] hover:text-black"
                      >
                        GET A FREE RAWG KEY
                        <FaArrowUpRightFromSquare aria-hidden="true" className="text-[9px]" />
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}

              {status === 'error' ? (
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F] px-6 py-12 text-center md:py-16">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#EDFF66]/10 blur-3xl"
                  />
                  <div className="relative mx-auto flex max-w-xl flex-col items-center">
                    <span className="font-general rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-white/55">
                      RAWG API // CONNECTION INTERRUPTED
                    </span>
                    <p className="font-zentry mt-5 text-[clamp(1.75rem,4vw,2.6rem)] leading-none text-white">
                      ARCHIVE FEED UNAVAILABLE
                    </p>
                    <p className="font-circular mt-4 max-w-md text-sm leading-relaxed text-[#DFDFF0]/55">
                      RAWG did not answer this request. Check your connection or API key,
                      then try again.
                    </p>
                    <button
                      type="button"
                      onClick={retryFirstPage}
                      className="font-general mt-5 inline-flex items-center gap-2 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
                    >
                      <FaRotateRight aria-hidden="true" className="text-[9px]" />
                      RETRY
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-10 flex flex-col items-center gap-4">
              {hasMore ? (
                <>
                  {loadMoreError ? (
                    <p className="font-general text-[9px] uppercase tracking-[0.22em] text-[#EDFF66]/70">
                      COULD NOT LOAD MORE // TRY AGAIN
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="font-general group inline-flex items-center gap-3 rounded-full border border-white/20 px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-white transition-colors duration-300 hover:border-[#EDFF66] hover:bg-[#EDFF66] hover:text-black disabled:cursor-wait disabled:opacity-60 disabled:hover:border-white/20 disabled:hover:bg-transparent disabled:hover:text-white"
                  >
                    {loadingMore
                      ? 'LOADING...'
                      : loadMoreError
                        ? 'RETRY LOAD MORE'
                        : 'LOAD MORE'}
                    <FaChevronDown
                      aria-hidden="true"
                      className={`text-[9px] transition-transform duration-300 ${
                        loadingMore ? 'animate-bounce' : 'group-hover:translate-y-0.5'
                      }`}
                    />
                  </button>
                </>
              ) : null}

              <div className="flex w-full flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                <p className="font-general text-[9px] uppercase tracking-[0.24em] text-white/35">
                  {status === 'ready' && totalCount > 0
                    ? `SHOWING ${visibleGames.length} OF ${totalCount.toLocaleString()} GAMES`
                    : 'ZENTRY GAME VAULT // HD ARCHIVE'}
                </p>
                <a
                  href="https://rawg.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-general inline-flex items-center gap-1.5 text-[9px] tracking-[0.12em] text-white/35 transition-colors duration-300 hover:text-[#EDFF66]"
                >
                  Powered by RAWG
                  <FaArrowUpRightFromSquare aria-hidden="true" className="text-[8px]" />
                </a>
              </div>
            </div>
          </>
        ) : null}

        {igdbTopActive ? (
          <IgdbFeed
            feed={topFeed}
            kicker="TOP RATED"
            ariaLabel="Top rated IGDB games"
            emptyText="No top-rated IGDB titles matched the archive query."
            isSaved={isSaved}
            onToggleSave={toggleItem}
            onOpen={openDetail}
          />
        ) : null}

        {upcomingActive ? (
          <IgdbFeed
            feed={upcomingFeed}
            kicker="UPCOMING HYPE"
            ariaLabel="Upcoming hyped IGDB games"
            emptyText="No upcoming hyped titles are in the IGDB feed right now."
            isSaved={isSaved}
            onToggleSave={toggleItem}
            onOpen={openDetail}
          />
        ) : null}
      </div>

      <GameDetailModal
        open={detailOpen}
        onClose={closeDetail}
        id="game-detail-modal"
        labelledBy="game-detail-title"
      >
        {selected ? (
          <GameDetail
            key={`${selected.id}-${detailSession}`}
            open={detailOpen}
            game={selected}
            detail={detail}
            screenshots={screenshots}
            loading={detailLoading}
            error={detailError}
            saved={isSaved(selected.id)}
            onToggleSave={toggleItem}
            onRetry={retryDetail}
            onClose={closeDetail}
          />
        ) : null}
      </GameDetailModal>
    </section>
  )
}

export default GameVault
