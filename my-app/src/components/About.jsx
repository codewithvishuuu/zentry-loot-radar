import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AnimatedTitle from './AnimatedTitle'

gsap.registerPlugin(ScrollTrigger)

const About = () => {
  const sectionRef = useRef(null)
  const pinRef = useRef(null)
  const frameRef = useRef(null)
  const imageRef = useRef(null)
  const stonesRef = useRef(null)
  const captionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // The framed card grows into a full-viewport portal while pinned. Stones
      // drift against the image direction to add foreground depth.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinRef.current,
          start: 'top top',
          end: '+=100%',
          scrub: 0.5,
          pin: true,
          anticipatePin: 1,
        },
      })

      tl.fromTo(
        frameRef.current,
        {
          width: () => Math.min(window.innerWidth * 0.8, 384),
          height: () => Math.min(window.innerHeight * 0.6, 560),
          borderRadius: 24,
        },
        {
          width: '100vw',
          height: '100vh',
          borderRadius: 0,
          ease: 'none',
          duration: 1,
        },
        0
      )
        .fromTo(
          imageRef.current,
          { scale: 1.14, yPercent: 3 },
          { scale: 1.08, yPercent: -3, ease: 'none', duration: 1 },
          0
        )
        .fromTo(
          stonesRef.current,
          { scale: 1.04, yPercent: 16 },
          { scale: 1.14, yPercent: -12, ease: 'none', duration: 1 },
          0
        )
        .fromTo(
          captionRef.current,
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.22 },
          0.78
        )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#DFDFF0] text-black"
    >
      <div className="px-4 pb-8 pt-24 text-center md:pt-32">
        <p className="font-general text-[10px] uppercase tracking-[0.36em] text-black/50 md:text-xs">
          Welcome to Zentry
        </p>
        <AnimatedTitle
          title="DISC<b>O</b>VER THE WORLD'S LARGEST SHARED <b>A</b>DVENTURE"
          containerClass="mx-auto mt-4 max-w-5xl text-[clamp(2rem,6.4vw,4.75rem)] leading-[0.95] tracking-tight"
        />
      </div>

      <div
        ref={pinRef}
        className="relative flex h-screen items-center justify-center overflow-hidden"
      >
        <div
          id="clip"
          ref={frameRef}
          className="relative h-[60vh] w-[80vw] shrink-0 overflow-hidden rounded-3xl bg-black shadow-2xl md:w-96"
        >
          <img
            ref={imageRef}
            src="/img/about.webp"
            alt="A Zentry hero overlooking a vast, luminous game world"
            className="h-full w-full object-cover will-change-transform"
          />
          <div className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-t from-black/70 via-transparent to-black/10" />

          <img
            ref={stonesRef}
            src="/img/stones.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[88%] w-full object-cover object-bottom opacity-80 select-none will-change-transform"
          />

          <p className="font-general absolute left-5 top-5 z-20 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[9px] uppercase tracking-[0.3em] text-white/80 backdrop-blur-sm md:left-8 md:top-8">
            01 // The Metagame Layer
          </p>

          <div
            ref={captionRef}
            className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-6 pb-8 pt-28 md:px-12 md:pb-12 md:pt-40"
          >
            <div className="mx-auto max-w-3xl text-center">
              <p className="font-roobert text-lg leading-snug text-white md:text-2xl">
                The Game of Games begins—your life, now an epic MMORPG
              </p>
              <p className="font-circular mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#DFDFF0]/65 md:text-base">
                Zentry unites every player from countless digital worlds and
                physical platforms into one shared play economy—a single,
                persistent adventure where what you earn, build and become
                actually matters.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
