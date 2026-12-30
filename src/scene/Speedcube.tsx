import { useEffect, useRef, useState } from 'react'
import './speedcube.css'

interface Props {
  motion: boolean
  suspended: boolean
  finish: () => void
}

// Use an unanimated, solved illustration when motion is off or graphics fail.
function Solved() {
  return (
    <svg viewBox="0 0 100 100" stroke="#180f36" strokeWidth="2" strokeLinejoin="round">
      <path d="M50 4 94 23 50 42 6 23Z" fill="#ffe575" />
      <path d="M6 23 50 42V96L6 77Z" fill="#377bff" />
      <path d="M94 23 50 42V96L94 77Z" fill="#ff4668" />
      <path
        d="M6 41 50 60 94 41M6 59 50 78 94 59M21 83V29L65 10M35 90V36L79 17M79 83V29L35 10M65 90V36L21 17"
        fill="none"
      />
    </svg>
  )
}

export function Speedcube({ motion, suspended, finish }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [draw, setDraw] = useState<((ms: number) => void) | null>()
  useEffect(() => {
    if (!motion) return
    const ctx = ref.current!.getContext('2d')
    if (!ctx) {
      setDraw(null)
      return
    }
    let cancelled = false
    import('./turns')
      .then(({ paint }) => {
        if (!cancelled) setDraw(() => (ms: number) => paint(ctx, ms))
      })
      .catch(() => setDraw(null))
    return () => {
      cancelled = true
    }
  }, [motion])
  const playing = motion && !!draw
  useEffect(() => {
    if (suspended) return
    if (!motion || draw === null) {
      const timeout = setTimeout(finish, 4000)
      return () => clearTimeout(timeout)
    }
    if (!draw) return
    // Share a timeline with the CSS fade so pausing never skips a turn.
    const timeline = ref
      .current!.parentElement!.getAnimations()
      .find((animation) => (animation as CSSAnimation).animationName === 'reveal-puzzle')
    if (!timeline) {
      setDraw(null)
      return
    }
    let frame: number
    let previous = -Infinity
    const update = () => {
      const ms = Number(timeline.currentTime)
      if (Math.abs(ms - previous) >= 1000 / 40) {
        previous = ms
        draw(ms)
      }
      frame = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(frame)
  }, [suspended, motion, draw, finish])
  return (
    <div
      className={playing ? 'speedcube playing' : 'speedcube'}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.animationName === 'reveal-puzzle') finish()
      }}
    >
      <canvas ref={ref} width="320" height="320" hidden={!playing} />
      {(!motion || draw === null) && <Solved />}
    </div>
  )
}
