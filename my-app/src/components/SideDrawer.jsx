import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'

/**
 * Portal-rendered right slide-over. The app root goes inert while open so
 * keyboard focus stays inside, ESC/backdrop close it, and page scroll locks
 * without shifting layout.
 */
const SideDrawer = ({ open, onClose, labelledBy, id, children, panelClass = 'max-w-md' }) => {
  const rootRef = useRef(null)
  const overlayRef = useRef(null)
  const panelRef = useRef(null)
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const root = rootRef.current
    const overlay = overlayRef.current
    const panel = panelRef.current

    if (!open) {
      root.inert = true
      gsap.to(overlay, { opacity: 0, duration: 0.2, ease: 'power2.in', overwrite: 'auto' })
      gsap.to(panel, {
        xPercent: 100,
        duration: 0.3,
        ease: 'power3.in',
        overwrite: 'auto',
        onComplete: () => gsap.set(root, { autoAlpha: 0, pointerEvents: 'none' }),
      })
      return
    }

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    const appRoot = document.getElementById('root')

    root.inert = false
    if (appRoot) appRoot.inert = true
    document.body.style.overflow = 'hidden'
    gsap.set(root, { autoAlpha: 1, pointerEvents: 'auto' })
    gsap.fromTo(
      overlay,
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' }
    )
    gsap.fromTo(
      panel,
      { xPercent: 100 },
      { xPercent: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }
    )

    const focusTarget = panel.querySelector('[data-autofocus]') || panel
    focusTarget.focus({ preventScroll: true })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        closeRef.current?.()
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
      style={{ visibility: 'hidden', opacity: 0 }}
      className="fixed inset-0 z-[100]"
    >
      <div
        ref={overlayRef}
        aria-hidden="true"
        onClick={() => closeRef.current?.()}
        className="absolute inset-0 bg-black/75 opacity-0 backdrop-blur-sm"
      />
      <aside
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`absolute right-0 top-0 flex h-full w-full flex-col border-l border-white/10 bg-[#0B0B0F]/95 text-[#DFDFF0] shadow-[-30px_0_80px_rgba(0,0,0,0.6)] backdrop-blur-2xl outline-none ${panelClass}`}
      >
        {children}
      </aside>
    </div>,
    document.body
  )
}

export default SideDrawer
