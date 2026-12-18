import { FaArrowRight, FaBookmark, FaXmark } from 'react-icons/fa6'
import SideDrawer from './SideDrawer'
import { useVault } from '../hooks/useVault'
import { platformLabel, thumbFallback, worthBadge } from '../utils/loot'

const VaultDrawer = ({ open, onClose }) => {
  const { items, removeItem, clearVault, totalValueSaved } = useVault()

  const browseRadar = () => {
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
            SAVED LOOT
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

      <div className="shrink-0 border-b border-white/10 px-5 py-4 md:px-6">
        <p className="font-general text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EDFF66]">
          EST. VALUE SAVED: ${totalValueSaved.toFixed(2)}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 md:px-6">
        {items.length === 0 ? (
          <div className="flex min-h-[20rem] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#EDFF66]">
              <FaBookmark aria-hidden="true" />
            </span>
            <p className="font-zentry mt-4 text-2xl text-white">VAULT EMPTY</p>
            <p className="font-circular mt-2 max-w-xs text-sm leading-relaxed text-[#DFDFF0]/55">
              Hit SAVE on any giveaway or free-to-play pick and it will wait for you
              here, even after a reload.
            </p>
            <button
              type="button"
              onClick={browseRadar}
              className="font-general mt-5 inline-flex items-center gap-2 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-colors duration-300 hover:bg-white"
            >
              BROWSE RADAR
              <FaArrowRight aria-hidden="true" className="text-[9px]" />
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 transition-colors duration-300 hover:border-white/25"
              >
                <img
                  src={item.thumb || item.image}
                  alt=""
                  loading="lazy"
                  onError={thumbFallback}
                  className="h-14 w-16 shrink-0 rounded-lg bg-zinc-900 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-zentry truncate text-lg leading-none text-white">
                    {item.title}
                  </p>
                  <p className="font-general mt-1.5 truncate text-[9px] uppercase tracking-[0.14em] text-white/40">
                    {platformLabel(item.platformTags)}{' '}
                    <span className="text-[#EDFF66]/80">· {worthBadge(item)}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-general rounded-full border border-[#EDFF66]/50 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#EDFF66] transition-colors duration-300 hover:bg-[#EDFF66] hover:text-black"
                  >
                    CLAIM
                  </a>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.title} from vault`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-base leading-none text-white/50 transition-colors duration-300 hover:border-white/30 hover:text-white"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {items.length > 0 ? (
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 p-4 md:px-6">
          <p className="font-general text-[9px] uppercase tracking-[0.18em] text-white/35">
            {items.length} {items.length === 1 ? 'ITEM' : 'ITEMS'} SAVED ON THIS DEVICE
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
