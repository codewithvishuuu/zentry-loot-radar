import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FaArrowRight, FaBars, FaBookmark, FaChevronDown, FaXmark } from 'react-icons/fa6'
import VaultDrawer from './VaultDrawer'
import { useVault } from '../hooks/useVault'

gsap.registerPlugin(ScrollTrigger)

const navLinks = [
  { label: 'NEXUS', href: '#hero' },
  { label: 'VAULT', href: '#vault' },
  { label: 'PROLOGUE', href: '#story' },
  { label: 'ABOUT', href: '#about' },
  { label: 'CONTACT', href: '#contact' },
]

const products = [
  { label: 'RADIANT', tag: 'Luminous frontier', href: '#radiant' },
  { label: 'ZIGMA', tag: 'Wild verticals', href: '#zigma' },
  { label: 'NEXUS', tag: 'The hub world', href: '#nexus' },
  { label: 'AZUL', tag: 'Deep-water arenas', href: '#azul' },
]

const Navbar = () => {
  const navRef = useRef(null)
  const innerRef = useRef(null)
  const audioRef = useRef(null)
  const productsRef = useRef(null)
  const dropdownRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [vaultOpen, setVaultOpen] = useState(false)
  const { items: vaultItems } = useVault()

  useEffect(() => {
    const audio = new Audio('/audio/loop.mp3')
    audio.loop = true
    audio.volume = 0.25
    audioRef.current = audio

    return () => {
      audio.pause()
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    const nav = navRef.current
    const inner = innerRef.current
    let hidden = false

    const ctx = gsap.context(() => {
      const show = () => {
        gsap.to(nav, {
          yPercent: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
        })
        gsap.to(inner, {
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(14px)',
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }

      const hide = () => {
        gsap.to(nav, {
          yPercent: -160,
          opacity: 0,
          duration: 0.4,
          ease: 'power3.in',
          overwrite: 'auto',
        })
      }

      ScrollTrigger.create({
        start: 'top -80',
        end: 99999,
        onUpdate: (self) => {
          const scrollingDown = self.direction === 1

          if (scrollingDown && !hidden) {
            hidden = true
            hide()
          } else if (!scrollingDown && hidden) {
            hidden = false
            show()
          }
        },
        onLeaveBack: () => {
          hidden = false
          gsap.to(nav, {
            yPercent: 0,
            opacity: 1,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: 'auto',
          })
          gsap.to(inner, {
            backgroundColor: 'rgba(0, 0, 0, 0)',
            borderColor: 'rgba(255, 255, 255, 0)',
            backdropFilter: 'blur(0px)',
            duration: 0.3,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        },
      })
    }, navRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!productsOpen) return

    const handlePointerDown = (event) => {
      if (!productsRef.current?.contains(event.target)) setProductsOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setProductsOpen(false)
    }

    gsap.fromTo(
      dropdownRef.current,
      { autoAlpha: 0, y: -8, scale: 0.98 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' }
    )

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [productsOpen])

  const toggleAudio = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      try {
        await audio.play()
        setIsPlaying(true)
      } catch {
        setIsPlaying(false)
      }
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }

  return (
    <>
    <header ref={navRef} className="fixed inset-x-0 top-4 z-50 px-2 sm:px-4">
      <div
        ref={innerRef}
        className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2 sm:px-4"
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <a href="#hero" className="flex items-center gap-2" aria-label="Zentry home">
            <img
              src="/img/logo.png"
              alt=""
              className="h-8 w-8 rounded-md object-cover sm:h-9 sm:w-9"
            />
            <span className="font-zentry hidden text-base tracking-wide text-white sm:inline sm:text-lg">
              ZENTRY
            </span>
          </a>

          <div ref={productsRef} className="relative">
            <button
              type="button"
              onClick={() => setProductsOpen((open) => !open)}
              aria-haspopup="true"
              aria-expanded={productsOpen}
              aria-controls="products-menu"
              className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-black transition-colors duration-300 hover:bg-[#EDFF66] sm:px-4 sm:py-2 sm:text-xs"
            >
              PRODUCTS
              <FaChevronDown
                aria-hidden="true"
                className={`text-[9px] transition-transform duration-300 ${
                  productsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {productsOpen ? (
              <div
                id="products-menu"
                ref={dropdownRef}
                className="fixed inset-x-3 top-[5rem] z-[60] rounded-2xl border border-white/15 bg-black/95 p-2 backdrop-blur-xl sm:absolute sm:inset-x-auto sm:left-0 sm:right-auto sm:top-[calc(100%+0.75rem)] sm:z-50 sm:w-[min(21rem,calc(100vw-4rem))]"
              >
                <p className="font-general px-3 pb-2 pt-1 text-[9px] uppercase tracking-[0.28em] text-white/35">
                  Realms
                </p>
                {products.map((product, index) => (
                  <a
                    key={product.label}
                    href={product.href}
                    onClick={() => setProductsOpen(false)}
                    className="group flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors duration-300 hover:bg-white/[0.06]"
                  >
                    <span>
                      <span className="font-zentry block text-lg leading-none text-white transition-colors duration-300 group-hover:text-[#EDFF66]">
                        {product.label}
                      </span>
                      <span className="font-general mt-1 block text-[9px] uppercase tracking-[0.18em] text-white/40">
                        {product.tag}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 text-white/30">
                      <span className="font-general text-[9px] tracking-[0.15em]">
                        0{index + 1}
                      </span>
                      <FaArrowRight
                        aria-hidden="true"
                        className="text-[10px] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-[#EDFF66]"
                      />
                    </span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="relative font-general text-xs uppercase tracking-[0.16em] text-[#DFDFF0]/80 transition-colors duration-300 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-[#EDFF66] after:transition-all after:duration-300 hover:text-white hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setVaultOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={vaultOpen}
            aria-controls="vault-drawer"
            aria-label={`Open vault, ${vaultItems.length} saved`}
            className={`font-general flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300 sm:px-3 sm:text-[10px] ${
              vaultItems.length > 0
                ? 'border-[#EDFF66]/60 text-[#EDFF66] hover:border-[#EDFF66] hover:bg-[#EDFF66] hover:text-black'
                : 'border-white/15 text-white/80 hover:border-[#EDFF66]/60 hover:text-[#EDFF66]'
            }`}
          >
            <FaBookmark aria-hidden="true" className="text-[9px]" />
            VAULT [{vaultItems.length}]
          </button>

          <button
            type="button"
            onClick={toggleAudio}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? 'Pause background audio' : 'Play background audio'}
            className="group flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-white/80 transition-colors duration-300 hover:border-white/40 hover:text-white"
          >
            <span
              className={`flex h-4 items-end gap-[3px] ${isPlaying ? 'text-[#EDFF66]' : ''}`}
              aria-hidden="true"
            >
              {[0, 1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  className={`indicator-line ${isPlaying ? 'is-playing' : ''}`}
                  style={{
                    height: `${[9, 14, 7, 12][bar]}px`,
                    animationDelay: `${bar * 0.13}s`,
                  }}
                />
              ))}
            </span>
            <span className="font-general hidden text-[10px] uppercase tracking-[0.15em] lg:block">
              {isPlaying ? 'SOUND ON' : 'SOUND OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors duration-300 hover:border-white/40 hover:text-white md:hidden"
          >
            {menuOpen ? <FaXmark aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        inert={!menuOpen}
        className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] md:hidden ${
          menuOpen ? 'max-h-[24rem] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav
          aria-label="Mobile"
          className="mt-2 rounded-lg border border-white/10 bg-black/95 p-2 backdrop-blur-xl"
        >
          {navLinks.map((link, index) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-general flex items-center justify-between border-b border-white/5 px-3 py-3 text-[11px] uppercase tracking-[0.18em] text-[#DFDFF0]/70 transition-colors duration-300 last:border-0 hover:text-[#EDFF66]"
            >
              {link.label}
              <span className="text-white/25">0{index + 1}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>

    <VaultDrawer open={vaultOpen} onClose={() => setVaultOpen(false)} />
  </>
  )
}

export default Navbar
