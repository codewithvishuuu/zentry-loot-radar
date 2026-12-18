import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

/**
 * Centered theater modal for the RAWG game dossier. It portals to `body`,
 * locks page scroll, keeps focus inside the dialog, and animates both enter
 * and exit states with GSAP.
 */
const GameDetailModal = ({ open, onClose, labelledBy, id, children }) => {
  const rootRef = useRef(null)
  const backdropRef = useRef(null)
  const panelRef = useRef(null)
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const root = rootRef.current
    const backdrop = backdropRef.current
    const panel = panelRef.current
    if (!root || !backdrop || !panel) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hideRoot = () => gsap.set(root, { autoAlpha: 0, pointerEvents: 'none' })

    if (!open) {
      root.inert = true
      if (reduceMotion) {
        hideRoot()
        return undefined
      }
      gsap.to(backdrop, {
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
        overwrite: 'auto',
      })
      gsap.to(panel, {
        opacity: 0,
        scale: 0.95,
        y: 16,
        duration: 0.25,
        ease: 'power2.in',
        overwrite: 'auto',
        onComplete: hideRoot,
      })
      return undefined
    }

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    const appRoot = document.getElementById('root')

    root.inert = false
    if (appRoot) appRoot.inert = true
    document.body.style.overflow = 'hidden'
    gsap.set(root, { autoAlpha: 1, pointerEvents: 'auto' })
    gsap.fromTo(
      backdrop,
      { opacity: 0 },
      {
        opacity: 1,
        duration: reduceMotion ? 0 : 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      }
    )
    gsap.fromTo(
      panel,
      { opacity: 0, scale: 0.95, y: 16 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: reduceMotion ? 0 : 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      }
    )

    const focusTarget = panel.querySelector('[data-autofocus]') || panel
    focusTarget.focus({ preventScroll: true })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        closeRef.current?.()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = [...panel.querySelectorAll(FOCUSABLE)].filter(
        (el) => el.getClientRects().length > 0 && !el.hasAttribute('disabled')
      )
      if (!focusable.length) {
        event.preventDefault()
        panel.focus({ preventScroll: true })
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === panel)
      ) {
        event.preventDefault()
        last.focus()
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || document.activeElement === panel)
      ) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (appRoot) appRoot.inert = false
      previousFocus?.focus?.({ preventScroll: true })
    }
  }, [open])

  return createPortal(
    <div
      ref={rootRef}
      aria-hidden={!open}
      style={{ visibility: 'hidden', opacity: 0, pointerEvents: 'none' }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-8"
    >
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => closeRef.current?.()}
        className="absolute inset-0 bg-black/80 opacity-0 backdrop-blur-md"
      />
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className="theater-scroll relative z-10 w-full max-w-5xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#0B0B0F] text-[#DFDFF0] shadow-2xl outline-none"
      >
        {children}
      </div>
    </div>,
    document.body
  )
}

export default GameDetailModal
