import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FaXmark } from 'react-icons/fa6'
import Button from './Button'

gsap.registerPlugin(ScrollTrigger)

const heroVideos = [
  '/videos/hero-1.mp4',
  '/videos/hero-2.mp4',
  '/videos/hero-3.mp4',
  '/videos/hero-4.mp4',
]

const Hero = () => {
  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const heroUiRef = useRef(null)
  const heroCopyRef = useRef(null)
  const whiteHeadingRef = useRef(null)
  const blackLayerRef = useRef(null)
  const blackHeadingRef = useRef(null)
  const videoRef = useRef(null)
  const switchingRef = useRef(false)
  const [activeVideo, setActiveVideo] = useState(0)
  const [cinemaMode, setCinemaMode] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // The full-bleed video morphs into a tilted portal while the copy drifts away.
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'center center',
          end: 'bottom center',
          scrub: true,
        },
      })

      timeline
        .fromTo(
          frameRef.current,
          {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            borderRadius: '0% 0% 0% 0%',
            scale: 1,
          },
          {
            clipPath: 'polygon(14% 0%, 72% 0%, 90% 90%, 0% 100%)',
            borderRadius: '0% 0% 40% 10%',
            scale: 0.96,
            ease: 'power1.inOut',
            duration: 1,
          },
          0
        )
        // Same scale on a full-size mirror keeps both GAMING layers pixel-identical.
        .fromTo(
          blackLayerRef.current,
          { scale: 1 },
          { scale: 0.96, ease: 'power1.inOut', duration: 1 },
          0
        )
        .fromTo(
          heroCopyRef.current,
          { y: 0, opacity: 1 },
          { y: -90, opacity: 0.15, ease: 'power1.inOut', duration: 1 },
          0
        )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // New trailer elements enter with a zoom-fade so the swap never cuts.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const tween = gsap.fromTo(
      video,
      { opacity: 0, scale: 1.12 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.75,
        ease: 'power2.out',
        onComplete: () => {
          switchingRef.current = false
        },
      }
    )

    return () => tween.kill()
  }, [activeVideo])

  // Cinema mode unmutes the full-bleed trailer; leaving it mutes again.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.muted = !cinemaMode
    if (cinemaMode) video.play().catch(() => {})
  }, [cinemaMode, activeVideo])

  useEffect(() => {
    const ui = heroUiRef.current
    if (!ui) return

    gsap.to(ui, {
      autoAlpha: cinemaMode ? 0 : 1,
      y: cinemaMode ? 16 : 0,
      pointerEvents: cinemaMode ? 'none' : 'auto',
      duration: 0.55,
      ease: 'power2.inOut',
      overwrite: 'auto',
    })
    gsap.to([whiteHeadingRef.current, blackHeadingRef.current].filter(Boolean), {
      autoAlpha: cinemaMode ? 0 : 1,
      duration: 0.55,
      ease: 'power2.inOut',
      overwrite: 'auto',
    })
  }, [cinemaMode])

  useEffect(() => {
    if (!cinemaMode) return

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setCinemaMode(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cinemaMode])

  const switchVideo = (index) => {
    if (index === activeVideo || switchingRef.current) return
    const video = videoRef.current
    if (!video) {
      setActiveVideo(index)
      return
    }

    switchingRef.current = true
    gsap.to(video, {
      opacity: 0,
      scale: 1.08,
      duration: 0.3,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => setActiveVideo(index),
    })
  }

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-dvh w-full overflow-x-clip bg-[#DFDFF0]"
    >
      <div
        id="video-frame"
        ref={frameRef}
        className="relative z-10 h-dvh w-full overflow-hidden bg-black"
      >
        <video
          key={activeVideo}
          ref={videoRef}
          src={heroVideos[activeVideo]}
          autoPlay
          muted={!cinemaMode}
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="h-full w-full object-cover opacity-0 will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/70" />

        <div
          ref={whiteHeadingRef}
          aria-hidden="true"
          className="hero-heading font-zentry pointer-events-none absolute bottom-5 right-5 z-40 select-none text-[clamp(2.75rem,11vw,8rem)] leading-[0.75] text-[#DFDFF0] md:right-10"
        >
          GAMING
        </div>
      </div>

      <div
        ref={blackLayerRef}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <div
          ref={blackHeadingRef}
          aria-hidden="true"
          className="hero-heading font-zentry absolute bottom-5 right-5 select-none text-[clamp(2.75rem,11vw,8rem)] leading-[0.75] text-black md:right-10"
        >
          GAMING
        </div>
      </div>

      <div
        ref={heroUiRef}
        className="absolute inset-0 z-20 px-4 pt-24 sm:px-6 md:px-8 md:pt-28"
      >
        <div ref={heroCopyRef} className="max-w-xl">
          <p className="font-general text-[10px] uppercase tracking-[0.34em] text-[#DFDFF0]/70 md:text-xs">
            Zentry · The Metagame Layer
          </p>
          <h1 className="font-zentry mt-3 text-[clamp(3.75rem,13vw,9rem)] leading-[0.8] text-white">
            REDEFINE
          </h1>
          <p className="font-roobert mt-3 text-sm leading-relaxed text-[#DFDFF0]/80 md:text-base">
            Enter the Metagame Layer
            <br />
            Unleash the Play Economy
          </p>
          <Button
            onClick={() => setCinemaMode(true)}
            leftIcon={<img src="/img/play.svg" alt="" className="h-3.5 w-3.5" />}
            containerClass="mt-5 bg-[#EDFF66] text-black shadow-[0_0_28px_rgba(237,255,102,0.35)] hover:bg-white"
          >
            Watch Trailer
          </Button>

          <div
            role="group"
            aria-label="Choose hero trailer"
            className="mt-4 flex items-center gap-2"
          >
            {heroVideos.map((video, index) => (
              <button
                key={video}
                type="button"
                onClick={() => switchVideo(index)}
                aria-pressed={activeVideo === index}
                aria-label={`Play hero trailer ${index + 1}`}
                className={`font-general h-8 min-w-8 rounded-full border px-2 text-[10px] tracking-[0.18em] transition-colors duration-300 ${
                  activeVideo === index
                    ? 'border-[#EDFF66] bg-[#EDFF66] text-black'
                    : 'border-white/25 text-white/60 hover:border-white/60 hover:text-white'
                }`}
              >
                0{index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {cinemaMode ? (
        <button
          type="button"
          onClick={() => setCinemaMode(false)}
          className="font-general absolute bottom-5 right-5 z-40 flex items-center gap-3 rounded-full border border-white/20 bg-black/45 px-4 py-2.5 text-[9px] uppercase tracking-[0.24em] text-white backdrop-blur-md transition-colors duration-300 hover:border-white/50 hover:bg-black/65 md:bottom-8 md:right-8 md:px-5 md:py-3 md:text-[10px]"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EDFF66]/70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#EDFF66]" />
          </span>
          Exit cinema mode
          <span className="rounded border border-white/20 px-1.5 py-0.5 text-[8px] text-white/50">
            ESC
          </span>
          <FaXmark aria-hidden="true" className="text-[10px] text-white/60" />
        </button>
      ) : null}
    </section>
  )
}

export default Hero
