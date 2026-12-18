import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FaArrowRight } from 'react-icons/fa6'

gsap.registerPlugin(ScrollTrigger)

const realms = [
  {
    id: '01',
    name: 'AETHERIA',
    image: '/img/gallery-3.webp',
    imgClass: 'object-center',
    lore: 'Sky-shattered cathedral realms adrift above an endless cloud sea.',
  },
  {
    id: '02',
    name: 'NEON CITADEL',
    image: '/img/gallery-2.webp',
    imgClass: 'object-center',
    lore: 'A storm-locked monolith where outlaws trade lightning for favours.',
  },
  {
    id: '03',
    name: 'VOID SANCTUM',
    image: '/img/gallery-4.webp',
    imgClass: 'object-center',
    lore: 'Fractured crystal spires hum with the first code of the metagame.',
  },
  {
    id: '04',
    name: 'IRON BASTION',
    image: '/img/gallery-5.webp',
    imgClass: 'object-center',
    lore: 'Riders patrol the last free skyway between broken realms.',
  },
  {
    id: '05',
    name: 'ASTRAL NEXUS',
    image: '/img/gallery-1.webp',
    imgClass: 'object-top',
    lore: 'The wandering pilots who map new worlds before anyone else dares.',
  },
]

const RealmGallery = () => {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const cardRefs = useRef([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.realm-card', {
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: {
          trigger: trackRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleKeyDown = (event) => {
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
    const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
    if (!forward && !back) return

    event.preventDefault()
    const next = (active + (forward ? 1 : -1) + realms.length) % realms.length
    setActive(next)
    cardRefs.current[next]?.focus({ preventScroll: true })
  }

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative overflow-hidden bg-black px-4 py-24 text-[#DFDFF0] md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
          <div>
            <p className="font-general text-[10px] uppercase tracking-[0.36em] text-[#EDFF66]/70 md:text-xs">
              Interactive Realm Explorer
            </p>
            <h2 className="special-font font-zentry mt-3 text-[clamp(2.5rem,6.5vw,5rem)] leading-[0.9] text-white">
              FIVE W<b>O</b>RLDS. ONE METAGAME.
            </h2>
          </div>

          <div className="flex items-end justify-between gap-6 md:justify-end">
            <p className="font-general max-w-[11rem] text-[9px] uppercase leading-relaxed tracking-[0.24em] text-white/40">
              Click a realm or use ← → to explore
            </p>
            <span className="font-zentry text-4xl leading-none text-[#EDFF66] md:text-5xl">
              0{active + 1}
              <span className="text-xl text-white/30">/05</span>
            </span>
          </div>
        </div>

        <div
          ref={trackRef}
          onKeyDown={handleKeyDown}
          className="flex flex-col gap-3 md:h-[62vh] md:min-h-[28rem] md:flex-row md:gap-4"
        >
          {realms.map((realm, index) => {
            const isActive = active === index

            return (
              <button
                key={realm.id}
                type="button"
                ref={(node) => {
                  cardRefs.current[index] = node
                }}
                data-cursor="EXPLORE"
                aria-pressed={isActive}
                aria-label={`${realm.id} ${realm.name} — ${realm.lore}`}
                onClick={() => setActive(index)}
                style={{ flexGrow: isActive ? 2.6 : 1 }}
                className={`realm-card group relative w-full min-w-0 shrink-0 overflow-hidden rounded-2xl border text-left transition-[height,flex-grow,border-color] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] md:h-full md:basis-0 ${
                  isActive
                    ? 'h-[24rem] border-[#EDFF66]/45 md:border-[#EDFF66]/45'
                    : 'h-[4.75rem] border-white/10 hover:border-white/30 md:border-white/10'
                }`}
              >
                <img
                  src={realm.image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${
                    realm.imgClass
                  } ${isActive ? 'scale-100' : 'scale-110 grayscale-[45%] brightness-[0.7]'}`}
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-colors duration-700 ${
                    isActive
                      ? 'bg-gradient-to-t from-black/90 via-black/25 to-black/10'
                      : 'bg-gradient-to-t from-black/90 via-black/55 to-black/30'
                  }`}
                />

                <div className="relative z-10 flex h-full flex-col justify-end p-5 md:p-6">
                  <span className="font-general text-[9px] uppercase tracking-[0.3em] text-white/55">
                    {realm.id} // {isActive ? 'Realm active' : 'Standby'}
                  </span>
                  <h3
                    className={`font-zentry mt-1.5 text-white transition-all duration-500 ${
                      isActive
                        ? 'text-[clamp(1.9rem,3.4vw,3.25rem)] leading-[0.95]'
                        : 'text-xl leading-none md:text-lg'
                    }`}
                  >
                    {realm.name}
                  </h3>

                  <div
                    className={`overflow-hidden transition-all duration-500 ${
                      isActive
                        ? 'mt-2 max-h-28 opacity-100'
                        : 'max-h-0 opacity-0 md:max-h-0'
                    }`}
                  >
                    <p className="font-circular max-w-sm text-sm leading-relaxed text-[#DFDFF0]/70">
                      {realm.lore}
                    </p>
                    <span className="font-general mt-3 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-[#EDFF66]">
                      Enter realm
                      <FaArrowRight aria-hidden="true" className="text-[9px]" />
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default RealmGallery
