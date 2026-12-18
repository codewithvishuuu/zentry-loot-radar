import { FaArrowRight, FaBookmark, FaStar, FaXmark } from 'react-icons/fa6'
import SideDrawer from './SideDrawer'
import { useVault } from '../hooks/useVault'
import { imageFallback, releaseYear, scoreValue } from '../utils/rawg'

const VaultDrawer = ({ open, onClose }) => {
  const { items, removeItem, clearVault } = useVault()

  const browseArchive = () => {
    onClose()
    window.setTimeout(() => {
      document.getElementById('vault')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
  }

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      id="vault-drawer"
      labelledBy="vault-drawer-title"
      panelClass="max-w-md"
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 p-5 md:p-6">
        <div>
          <p className="font-general text-[9px] uppercase tracking-[0.3em] text-white/40">
            ZENTRY VAULT // LOCAL STORAGE
          </p>
          <h2 id="vault-drawer-title" className="font-zentry mt-2 text-3xl leading-none text-white">
            SAVED GAMES
          </h2>
        </div>
        <button
          type="button"
          data-autofocus
          onClick={onClose}
          aria-label="Close vault"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors duration-300 hover:border-[#EDFF66]/60 hover:text-[#EDFF66]"
        >
          <FaXmark aria-hidden="true" />
        </button>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 md:px-6">
        <p className="font-general text-[10px] font-semibold uppercase tracking-[0.2em] text-[#EDFF66]">
          {items.length} {items.length === 1 ? 'TITLE' : 'TITLES'} IN WATCHLIST
        </p>
        <span className="font-general text-[9px] uppercase tracking-[0.18em] text-white/35">
          SYNCED LOCALLY
        </span>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 md:px-6">
        {items.length === 0 ? (
          <div className="flex min-h-[20rem] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#EDFF66]">
              <FaBookmark aria-hidden="true" />
            </span>
            <p className="font-zentry mt-4 text-2xl text-white">VAULT EMPTY</p>
            <p className="font-circular mt-2 max-w-xs text-sm leading-relaxed text-[#DFDFF0]/55">
              Hit SAVE on any title in the RAWG archive and it will wait for you here,
              even after a reload.
            </p>
            <button
              type="button"
              onClick={browseArchive}
              className="font-general mt-5 inline-flex items-center gap-2 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
            >
              EXPLORE ARCHIVE
              <FaArrowRight aria-hidden="true" className="text-[9px]" />
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((game) => {
              const metacritic = scoreValue(game.metacritic)
              const rating = scoreValue(game.rating)

              return (
                <li
                  key={game.id}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 transition-colors duration-300 hover:border-white/25"
                >
                  <img
                    src={game.background_image || '/img/gallery-1.webp'}
                    alt=""
                    loading="lazy"
                    onError={imageFallback}
                    className="aspect-video w-24 shrink-0 rounded-lg bg-zinc-900 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      title={game.name}
                      className="font-zentry truncate text-lg leading-none text-white"
                    >
                      {game.name}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {metacritic !== null ? (
                        <span
                          className={`font-general rounded-md px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] ${
                            metacritic >= 75
                              ? 'bg-[#EDFF66] text-black'
                              : 'bg-white/10 text-white/75'
                          }`}
                        >
                          MC {metacritic}
                        </span>
                      ) : null}
                      {rating !== null ? (
                        <span className="font-general inline-flex items-center gap-1 rounded-md border border-white/10 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.08em] text-white/70">
                          <FaStar aria-hidden="true" className="text-[7px] text-[#EDFF66]" />
                          {rating.toFixed(1)}
                        </span>
                      ) : null}
                      <span className="font-general text-[8px] uppercase tracking-[0.16em] text-white/35">
                        {releaseYear(game.released)}
                      </span>
                    </div>
                    {game.platforms?.length ? (
                      <p className="font-general mt-1.5 truncate text-[8px] uppercase tracking-[0.14em] text-white/35">
                        {game.platforms.slice(0, 2).join(' / ')}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(game.id)}
                    aria-label={`Remove ${game.name} from vault`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 text-base leading-none text-white/50 transition-colors duration-300 hover:border-white/30 hover:text-white"
                  >
                    ×
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {items.length > 0 ? (
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 p-4 md:px-6">
          <p className="font-general text-[9px] uppercase tracking-[0.18em] text-white/35">
            {items.length} {items.length === 1 ? 'GAME' : 'GAMES'} SAVED ON THIS DEVICE
          </p>
          <button
            type="button"
            onClick={clearVault}
            className="font-general shrink-0 rounded-full border border-white/15 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/70 transition-colors duration-300 hover:border-[#EDFF66]/60 hover:text-[#EDFF66]"
          >
            CLEAR ALL
          </button>
        </div>
      ) : null}
    </SideDrawer>
  )
}

export default VaultDrawer
