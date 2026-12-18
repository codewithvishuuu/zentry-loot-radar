import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  FaArrowRight,
  FaDiscord,
  FaXTwitter,
  FaYoutube,
  FaMedium,
} from 'react-icons/fa6'

gsap.registerPlugin(ScrollTrigger)

const socialLinks = [
  { label: 'Discord', href: '#', Icon: FaDiscord },
  { label: 'X', href: '#', Icon: FaXTwitter },
  { label: 'YouTube', href: '#', Icon: FaYoutube },
  { label: 'Medium', href: '#', Icon: FaMedium },
]

const linkColumns = [
  {
    title: 'Realms',
    links: [
      { label: 'Radiant', href: '#features' },
      { label: 'Zigma', href: '#features' },
      { label: 'Nexus', href: '#hero' },
      { label: 'Azul', href: '#features' },
    ],
  },
  {
    title: 'Universe',
    links: [
      { label: 'Prologue', href: '#story' },
      { label: 'Vault', href: '#gallery' },
      { label: 'About', href: '#about' },
      { label: 'Lore Archive', href: '#gallery' },
    ],
  },
  {
    title: 'Legal & Support',
    links: [
      { label: 'Privacy Policy', href: '#' },
      { label: 'Terms of Play', href: '#' },
      { label: 'Media Kit', href: '#' },
      { label: 'Contact', href: '#contact' },
    ],
  },
]

const MagneticSocial = ({ label, href, Icon }) => {
  const ref = useRef(null)

  const handleMouseMove = (event) => {
    const rect = ref.current.getBoundingClientRect()
    gsap.to(ref.current, {
      x: (event.clientX - rect.left - rect.width / 2) * 0.35,
      y: (event.clientY - rect.top - rect.height / 2) * 0.35,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }

  const handleMouseLeave = () => {
    gsap.to(ref.current, {
      x: 0,
      y: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.45)',
      overwrite: 'auto',
    })
  }

  return (
    <a
      ref={ref}
      href={href}
      aria-label={label}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-base text-[#DFDFF0]/70 transition-colors duration-300 hover:border-[#EDFF66] hover:text-[#EDFF66]"
    >
      <Icon aria-hidden="true" />
    </a>
  )
}

const Footer = () => {
  const footerRef = useRef(null)
  const watermarkRef = useRef(null)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        watermarkRef.current,
        { yPercent: 16 },
        {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: watermarkRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      )
    }, footerRef)

    return () => ctx.revert()
  }, [])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
  }

  return (
    <footer ref={footerRef} className="relative overflow-hidden bg-[#0A0A0C] text-[#DFDFF0]">
      <div className="relative overflow-hidden bg-[#5542FF] text-black">
        <div
          aria-hidden="true"
          className="font-zentry pointer-events-none absolute -right-8 -top-16 select-none text-[24rem] leading-none text-black/[0.07]"
        >
          01
        </div>

        <div className="relative mx-auto max-w-[1440px] px-4 py-16 md:px-8 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-end">
            <div>
              <p className="font-general text-[10px] uppercase tracking-[0.36em] text-black/60">
                Early access // Waitlist
              </p>
              <h2 className="font-zentry mt-4 text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.85]">
                ENTER THE
                <br />
                <span className="text-white">METAGAME</span>
              </h2>
            </div>

            <div className="w-full max-w-lg lg:justify-self-end">
              <div className="font-general mb-4 flex items-center gap-2 text-[9px] uppercase tracking-[0.22em] text-black/70 md:text-[10px]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EDFF66] opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EDFF66]" />
                </span>
                System status: Season 01 online
              </div>

              {submitted ? (
                <div
                  role="status"
                  className="flex items-center gap-3 rounded-full bg-black px-5 py-4 text-[#EDFF66]"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EDFF66] opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EDFF66]" />
                  </span>
                  <p className="font-general text-[10px] uppercase tracking-[0.18em]">
                    Access granted — {email}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="flex items-center gap-1.5 rounded-full bg-black p-1.5">
                    <label htmlFor="waitlist-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="waitlist-email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="player@zentry.gg"
                      className="font-general min-w-0 flex-1 bg-transparent px-4 py-2.5 text-xs tracking-[0.1em] text-white placeholder:text-white/35 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="group flex shrink-0 items-center gap-2 rounded-full bg-[#EDFF66] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-black transition-colors duration-300 hover:bg-white"
                    >
                      Join
                      <FaArrowRight
                        aria-hidden="true"
                        className="text-[9px] transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </button>
                  </div>
                  <p className="font-circular mt-3 text-xs leading-relaxed text-black/55">
                    Season 01 access keys drop weekly. No spam—only realm intel.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-white/10 px-4 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <a href="#hero" className="flex w-fit items-center gap-3" aria-label="Zentry home">
              <img
                src="/img/logo.png"
                alt=""
                className="h-10 w-10 rounded-lg object-cover"
              />
              <span className="font-zentry text-xl tracking-wide text-white">ZENTRY</span>
            </a>
            <p className="font-circular mt-5 max-w-xs text-sm leading-relaxed text-[#DFDFF0]/50">
              The metagame layer for a generation that plays across worlds. One
              identity, one economy, one endless adventure.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {socialLinks.map(({ label, href, Icon }) => (
                <MagneticSocial key={label} label={label} href={href} Icon={Icon} />
              ))}
            </div>
          </div>

          {linkColumns.map((column) => (
            <div key={column.title}>
              <h3 className="font-general text-[10px] uppercase tracking-[0.3em] text-[#DFDFF0]/35">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="font-circular inline-block text-sm text-[#DFDFF0]/65 transition-all duration-300 hover:translate-x-1 hover:text-[#EDFF66]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden px-2 pt-12 md:pt-16">
        <p className="font-general text-center text-[9px] uppercase tracking-[0.35em] text-white/25">
          Zentry — Season 01 // The metagame never sleeps
        </p>
        <div
          ref={watermarkRef}
          className="font-zentry select-none whitespace-nowrap text-center text-[clamp(5.5rem,24vw,24rem)] leading-[0.72] text-[#5542FF] transition-colors duration-500 hover:text-[#EDFF66]"
        >
          ZENTRY
        </div>
      </div>

      <div className="relative border-t border-white/10 px-4 py-5 md:px-8">
        <div className="font-general mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 text-[9px] uppercase tracking-[0.18em] text-[#DFDFF0]/35 md:flex-row md:text-[10px]">
          <p>© Zentry 2026. All rights reserved</p>
          <p className="hidden md:block">Built for the play economy // Build 1.0.4</p>
          <a href="#" className="transition-colors hover:text-[#EDFF66]">
            Privacy Policy
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
