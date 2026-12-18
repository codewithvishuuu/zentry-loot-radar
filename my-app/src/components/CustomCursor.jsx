import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const CARD_SELECTOR = '[data-cursor]'
const NATIVE_SELECTOR =
  'a, button, input, textarea, select, label, [role="button"]'

const CustomCursor = () => {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const labelRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(min-width: 768px) and (pointer: fine)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reduceMotion.matches) return

    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current

    document.documentElement.classList.add('has-custom-cursor')

    gsap.set(dot, { xPercent: -50, yPercent: -50, opacity: 0 })
    gsap.set(ring, {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      width: 28,
      height: 28,
      borderRadius: 999,
    })
    gsap.set(label, { opacity: 0 })

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3.out' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3.out' })
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3.out' })

    let visible = false
    let mode = 'default'
    let cardEl = null

    const showCursor = () => {
      if (visible) return
      visible = true
      gsap.to([dot, ring], { opacity: 1, duration: 0.25, overwrite: 'auto' })
    }

    const hideCursor = () => {
      if (!visible) return
      visible = false
      gsap.to([dot, ring], { opacity: 0, duration: 0.18, overwrite: 'auto' })
    }

    const showCard = (card) => {
      if (mode === 'card' && card === cardEl) return
      mode = 'card'
      cardEl = card
      label.textContent = card.getAttribute('data-cursor') || 'VIEW'
      showCursor()

      ring.style.mixBlendMode = 'normal'
      gsap.to(dot, { opacity: 0, scale: 0, duration: 0.2, overwrite: 'auto' })
      gsap.to(ring, {
        width: 72,
        height: 26,
        borderColor: 'rgba(255, 255, 255, 0.45)',
        backgroundColor: 'rgba(10, 10, 12, 0.62)',
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(label, { opacity: 1, duration: 0.22, overwrite: 'auto' })
    }

    const showDefault = () => {
      if (mode === 'default') return
      mode = 'default'
      cardEl = null
      showCursor()

      ring.style.mixBlendMode = 'difference'
      gsap.to(dot, {
        opacity: visible ? 1 : 0,
        scale: 1,
        duration: 0.25,
        overwrite: 'auto',
      })
      gsap.to(ring, {
        width: 28,
        height: 28,
        borderColor: 'rgba(255, 255, 255, 0.7)',
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(label, { opacity: 0, duration: 0.15, overwrite: 'auto' })
    }

    const hideForNative = () => {
      if (mode === 'hidden') return
      mode = 'hidden'
      cardEl = null
      hideCursor()
    }

    const handleMove = (event) => {
      dotX(event.clientX)
      dotY(event.clientY)
      ringX(event.clientX)
      ringY(event.clientY)

      if (!visible && mode !== 'hidden') showCursor()
    }

    const handleOver = (event) => {
      const target = event.target
      if (!(target instanceof Element)) return

      const card = target.closest(CARD_SELECTOR)
      if (card) {
        showCard(card)
        return
      }

      if (target.closest(NATIVE_SELECTOR)) {
        hideForNative()
        return
      }

      showDefault()
    }

    const handleWindowLeave = () => {
      visible = false
      gsap.to([dot, ring], { opacity: 0, duration: 0.18, overwrite: 'auto' })
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    document.addEventListener('pointerover', handleOver)
    document.documentElement.addEventListener('mouseleave', handleWindowLeave)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', handleMove)
      document.removeEventListener('pointerover', handleOver)
      document.documentElement.removeEventListener('mouseleave', handleWindowLeave)
      gsap.killTweensOf([dot, ring, label])
    }
  }, [])

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 rounded-full bg-white opacity-0 mix-blend-difference will-change-transform"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] flex items-center justify-center rounded-full border border-white/70 bg-white/[0.06] opacity-0 mix-blend-difference backdrop-blur-[2px] will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-general whitespace-nowrap text-[8px] uppercase tracking-[0.16em] text-white"
        >
          VIEW
        </span>
      </div>
    </>
  )
}

export default CustomCursor
