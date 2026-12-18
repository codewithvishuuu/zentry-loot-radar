import { useRef } from 'react'
import gsap from 'gsap'

/**
 * Wraps content in a pointer-reactive 3D tilt. The tween is short and only
 * writes transforms, so it is safe to fire on every mousemove.
 */
const BentoTilt = ({ children, className = '', maxTilt = 10, ...rest }) => {
  const cardRef = useRef(null)

  const handleMouseMove = (event) => {
    const card = cardRef.current
    if (!card) return

    const { left, top, width, height } = card.getBoundingClientRect()
    const x = (event.clientX - left) / width - 0.5
    const y = (event.clientY - top) / height - 0.5

    gsap.to(card, {
      rotateX: -y * maxTilt,
      rotateY: x * maxTilt,
      scale: 0.98,
      transformPerspective: 700,
      transformOrigin: 'center',
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }

  const handleMouseLeave = () => {
    if (!cardRef.current) return

    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.6,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`will-change-transform ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

export default BentoTilt
