import { useRef } from 'react'
import gsap from 'gsap'
import AnimatedTitle from './AnimatedTitle'
import BentoTilt from './BentoTilt'
import Button from './Button'
import { FaArrowRight } from 'react-icons/fa6'

const Story = () => {
  const glowRef = useRef(null)

  const moveGlow = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 160
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 100

    gsap.to(glowRef.current, {
      x,
      y,
      duration: 0.8,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }

  const resetGlow = () => {
    gsap.to(glowRef.current, {
      x: 0,
      y: 0,
      duration: 1,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }

  return (
    <section
      id="story"
      className="relative overflow-hidden bg-black px-4 py-24 text-[#DFDFF0] md:px-8 md:py-32"
    >
      <svg
        className="pointer-events-none absolute h-0 w-0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id="rounded-frame-filter">
            <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="mx-auto max-w-5xl">
        <p className="font-general text-center text-[10px] uppercase tracking-[0.4em] text-[#DFDFF0]/45 md:text-xs">
          The Multiversal IP World
        </p>
        <AnimatedTitle
          title="THE ST<b>O</b>RY OF A HIDDEN REAL<b>M</b>"
          containerClass="mt-5 text-center text-[clamp(2rem,6vw,4.5rem)] leading-[0.95] tracking-tight"
        />

        <div
          onMouseMove={moveGlow}
          onMouseLeave={resetGlow}
          className="relative mt-12 [perspective:1200px] md:mt-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div
              ref={glowRef}
              className="h-[92%] w-[92%] rounded-full bg-[radial-gradient(circle_at_center,rgba(85,66,255,0.65)_0%,rgba(34,211,238,0.24)_42%,rgba(0,0,0,0)_72%)] blur-3xl will-change-transform"
            />
          </div>

          <div className="relative -rotate-2 md:-rotate-3">
            <BentoTilt
              maxTilt={6}
              data-cursor="VIEW"
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-[0_30px_80px_rgba(85,66,255,0.18)]"
            >
              <div className="aspect-[16/10] md:aspect-[16/9]">
                <img
                  src="/img/entrance.webp"
                  alt="The entrance to a hidden realm, framed in lavender light"
                  className="h-full w-full object-cover [filter:url(#rounded-frame-filter)]"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

              <div className="font-general absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-[9px] uppercase tracking-[0.22em] text-white/85 backdrop-blur-md md:left-6 md:top-6 md:text-[10px]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EDFF66] opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#EDFF66]" />
                </span>
                Prologue // Chapter 01
              </div>
            </BentoTilt>
          </div>
        </div>

        <div className="mt-10 flex justify-end md:mt-12">
          <div className="max-w-md">
            <p className="font-circular text-sm leading-relaxed text-[#DFDFF0]/60 md:text-base">
              Beneath the surface of every game lies a hidden realm—an ancient,
              multiversal world where the stories we play are written first. The
              Prologue is the doorway. Step through, and the metagame becomes
              yours.
            </p>
            <Button
              rightIcon={<FaArrowRight aria-hidden="true" className="text-[10px]" />}
              containerClass="mt-6 bg-white text-black hover:bg-[#EDFF66]"
            >
              Discover Prologue
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Story
