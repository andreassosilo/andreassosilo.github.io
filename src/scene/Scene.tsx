import { useCallback, useEffect, useRef, useState } from 'react'
import { Braces, CodeXml, Shuffle } from 'lucide-react'
import { characters, nextCharacter } from '../model'
import { objects } from './math'
import { Speedcube } from './Speedcube'
import './scene.css'

function SkyObjects() {
  return (
    <div className="fallback" aria-hidden="true">
      {objects.map(({ x, y, tilt, kind, size }) => (
        <div
          key={x}
          style={{
            left: 50 + x / 6 + '%',
            top: 50 - y / 6 + '%',
            width: size / 6 + '%',
            transform: `translate(-50%, -50%) rotate(${-tilt}rad)`,
          }}
        >
          {kind === 'code' ? (
            <CodeXml />
          ) : kind === 'braces' ? (
            <Braces />
          ) : (
            <svg viewBox="0 0 52 60">
              <path fill="#d2a4ff" d="M0 15 26 0 52 15 26 30Z" />
              <path fill="#9651f1" d="M0 15 26 30 26 60 0 45Z" />
              <path fill="#5625ba" d="M26 30 52 15 52 45 26 60Z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  )
}
function Portal() {
  return (
    <div className="portal" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
export function Scene({ motion, suspended = false }: { motion: boolean; suspended?: boolean }) {
  const [hits, setHits] = useState(0)
  const finish = useCallback(() => setHits(0), [])
  const unlocked = hits === 5
  const [index, setIndex] = useState(0)
  const [interactive, setInteractive] = useState(false)
  useEffect(() => {
    setInteractive(true)
  }, [])
  const canvas = useRef<HTMLCanvasElement>(null)
  const burst = useRef<null | (() => void)>(null)
  useEffect(() => {
    const node = canvas.current!
    if (
      !motion ||
      !('WebGL2RenderingContext' in window) ||
      !node.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
    )
      return
    let cancelled = false
    let dispose: (() => void) | undefined
    // Graphics are optional. Keep the static artwork when loading or GPU setup fails.
    import('./renderer')
      .then(({ mount }) => {
        if (cancelled) return
        const renderer = mount(node)
        burst.current = renderer.burst
        dispose = renderer.dispose
      })
      .catch(() => {
        node.removeAttribute('data-ready')
      })
    return () => {
      cancelled = true
      dispose?.()
      burst.current = null
      node.removeAttribute('data-ready')
    }
  }, [motion])
  const active = characters[index]
  function change() {
    finish()
    setIndex(nextCharacter)
    burst.current?.()
  }
  return (
    <div className="stage">
      <div className="aura" aria-hidden="true" />
      <Portal />
      <canvas aria-hidden="true" ref={canvas} data-puzzle={unlocked || undefined} />
      <SkyObjects />
      <button
        className="mascot"
        disabled={!interactive}
        onClick={change}
        aria-label="Switch character"
        title="Switch character"
      >
        <span className={index === 0 ? 'figure' : 'figure changed'} key={active.name}>
          {index === 0 ? (
            <>
              <img
                className="programmer"
                alt={active.description}
                draggable="false"
                width="1145"
                height="1374"
                src="/art/andreas.webp"
                fetchPriority="high"
              />
              <img
                className="sticker"
                alt=""
                draggable="false"
                src="/art/mark.svg"
                width="82"
                height="94"
              />
            </>
          ) : (
            <span className={'sprite ' + active.name}>
              <img
                src="/art/companions.webp"
                alt={active.description}
                draggable="false"
                width="1536"
                height="1024"
              />
            </span>
          )}
        </span>
        <span className="shuffle">
          <Shuffle size={16} />
          Switch character
        </span>
      </button>
      {index === 0 && interactive && (
        <>
          <button
            type="button"
            className="logo-trigger"
            aria-label="Laptop logo"
            aria-describedby="logo-hint"
            onClick={() => setHits(unlocked ? 0 : hits + 1)}
          >
            {hits > 0 && !unlocked && (
              <span className="progress-dots" key={hits} aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={hits >= n ? 'lit' : ''} />
                ))}
              </span>
            )}
          </button>
          <span className="sr-only" id="logo-hint" aria-live="polite">
            {unlocked
              ? 'Speedcube unlocked! Activate again to dismiss.'
              : 'Activate five times for a surprise. ' + hits + ' of 5.'}
          </span>
          {unlocked && <Speedcube motion={motion} suspended={suspended} finish={finish} />}
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {active.description}
      </span>
    </div>
  )
}
