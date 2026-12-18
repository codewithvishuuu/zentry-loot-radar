import { useEffect, useRef } from 'react'
import { FaArrowRight } from 'react-icons/fa6'
import BentoTilt from './BentoTilt'

const ComingSoonButton = () => {
  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  return (
    <button
      type="button"
      onMouseMove={handleMouseMove}
      className="group relative overflow-hidden rounded-full border border-white/20 bg-black/70 px-5 py-2.5 backdrop-blur-sm transition-colors duration-300 hover:border-[#EDFF66]/60"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(120px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(237,255,102,0.35), transparent 65%)',
        }}
      />
      <span className="font-general relative text-[10px] uppercase tracking-[0.18em] text-white/80 transition-colors group-hover:text-white">
        Coming Soon
      </span>
    </button>
  )
}

const FeatureCard = ({ id, title, video, description, className = '', maxTilt = 8 }) => {
  return (
    <BentoTilt
      id={id}
      maxTilt={maxTilt}
      data-cursor="EXPLORE"
      className={`relative overflow-hidden rounded-xl border border-white/15 bg-zinc-900 transition-colors duration-500 hover:border-[#EDFF66]/50 ${className}`}
    >
      <video
        src={video}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />

      <div className="relative flex h-full flex-col justify-end p-5 md:p-7">
        <h3 className="font-zentry text-[clamp(2.25rem,5vw,4rem)] leading-none text-white">
          {title}
        </h3>
        {description ? (
          <p className="font-circular mt-3 max-w-md text-sm leading-relaxed text-[#DFDFF0]/65 md:text-base">
            {description}
          </p>
        ) : null}
        <div className="mt-5">
          <ComingSoonButton />
        </div>
      </div>
    </BentoTilt>
  )
}

const Features = () => {
  const sectionRef = useRef(null)

  // Off-screen feature videos cost GPU/network for nothing, so only play what is visible.
  useEffect(() => {
    const videos = sectionRef.current?.querySelectorAll('video')
    if (!videos?.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.play().catch(() => {})
          } else {
            entry.target.pause()
          }
        })
      },
      { threshold: 0.15 }
    )

    videos.forEach((video) => observer.observe(video))
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative bg-black px-4 py-24 text-white md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
          <h2 className="font-zentry text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[0.88]">
            Into the
            <br />
            Metagame Layer
          </h2>
          <p className="font-circular max-w-md text-sm leading-relaxed text-[#DFDFF0]/55 md:text-base">
            Every match, quest and guild feeds one persistent world. Zentry turns
            play into a living economy—where your progress travels with you,
            across every game and every platform.
          </p>
        </div>

        <FeatureCard
          id="radiant"
          title="RADIANT"
          video="/videos/feature-1.mp4"
          description="A luminous frontier where the play economy is born. Trade, build and rise through a world that never stops running."
          maxTilt={5}
          className="h-[65vh] w-full"
        />

        <div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-2 md:grid-rows-[19rem_19rem_15rem]">
          <FeatureCard
            id="zigma"
            title="ZIGMA"
            video="/videos/feature-2.mp4"
            className="h-[60vh] md:row-span-2 md:h-full"
          />
          <FeatureCard
            id="nexus"
            title="NEXUS"
            video="/videos/feature-3.mp4"
            className="h-[45vh] md:h-full"
          />
          <FeatureCard
            id="azul"
            title="AZUL"
            video="/videos/feature-4.mp4"
            className="h-[45vh] md:h-full"
          />

          <div
            data-cursor="EXPLORE"
            className="group relative flex min-h-[16rem] flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-[#5724FF] p-6 transition-colors duration-500 hover:border-[#EDFF66]/50 md:min-h-0"
          >
            <span className="font-general text-[10px] uppercase tracking-[0.25em] text-white/60">
              Next drop
            </span>
            <h3 className="special-font font-zentry text-[clamp(1.9rem,7vw,2.75rem)] leading-[0.95] text-white">
              M<b>O</b>RE C<b>O</b>MING S<b>O</b>ON.
            </h3>
            <span className="flex h-11 w-11 items-center justify-center self-end rounded-full bg-black/20 text-white transition-transform duration-300 group-hover:translate-x-1">
              <FaArrowRight aria-hidden="true" />
            </span>
          </div>

          <FeatureCard
            title="CHRONOS"
            video="/videos/feature-5.mp4"
            description="A time-locked arena where every season rewrites the map. Enter, and the clock starts running with you."
            className="h-64 md:h-full"
          />
        </div>
      </div>
    </section>
  )
}

export default Features
