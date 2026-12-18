import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Splits a heading into lines (`<br />`) and words, then reveals the words
 * on scroll. `<b>` tags inside words inherit the `.special-font` treatment.
 */
const AnimatedTitle = ({ title, containerClass = '' }) => {
  const containerRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = containerRef.current.querySelectorAll('.animated-word')

      gsap.from(words, {
        opacity: 0,
        x: -28,
        y: 22,
        z: -60,
        rotateX: -20,
        rotateY: 55,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.045,
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [title])

  const lines = title.split(/<br\s*\/?>/i)

  return (
    <h2
      ref={containerRef}
      className={`special-font font-zentry ${containerClass}`}
      style={{ perspective: '1000px' }}
    >
      {lines.map((line, lineIndex) => (
        <span
          key={`${line}-${lineIndex}`}
          className="flex flex-wrap justify-center gap-x-[0.22em] gap-y-[0.02em]"
        >
          {line
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((word, wordIndex) => (
              <span
                key={`${word}-${wordIndex}`}
                className="animated-word inline-block will-change-transform"
                dangerouslySetInnerHTML={{ __html: word }}
              />
            ))}
        </span>
      ))}
    </h2>
  )
}

export default AnimatedTitle
