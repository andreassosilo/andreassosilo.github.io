import { useEffect, useRef } from 'react'
import { normalizedPointer } from './math'

// A bounded pool keeps long pointer sessions from growing the DOM.
export function StarTrail() {
  const trail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const layer = trail.current!
    const section = layer.parentElement!
    let index = 0,
      previousX = -100,
      previousY = -100
    function draw(event: PointerEvent) {
      if (
        event.pointerType === 'touch' ||
        Math.hypot(event.clientX - previousX, event.clientY - previousY) < 22
      )
        return
      previousX = event.clientX
      previousY = event.clientY
      const bounds = layer.getBoundingClientRect()
      const { x, y } = normalizedPointer(previousX, previousY, bounds)
      section.style.setProperty('--offset-x', x * 16 + 'px')
      section.style.setProperty('--offset-y', -y * 13 + 'px')
      const star = layer.children[index % layer.childElementCount] as HTMLElement
      const position = `translate(${previousX - bounds.left - 5}px,${previousY - bounds.top - 5}px)`
      index++
      star.getAnimations?.().forEach((animation) => animation.cancel())
      star.animate?.(
        [
          { transform: position + ' scale(0.35)', opacity: 0 },
          { transform: position + ' scale(1)', opacity: 0.95, offset: 0.22 },
          {
            transform: position + ` translate(${Math.sin(index) * 15}px,18px) rotate(55deg) scale(0.2)`,
            opacity: 0,
          },
        ],
        { duration: 570, easing: 'ease-out' },
      )
    }
    section.addEventListener('pointermove', draw, { passive: true })
    return () => {
      section.removeEventListener('pointermove', draw)
      section.style.removeProperty('--offset-x')
      section.style.removeProperty('--offset-y')
    }
  }, [])
  return (
    <div ref={trail} className="trail" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}
