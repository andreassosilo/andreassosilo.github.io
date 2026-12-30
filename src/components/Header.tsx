import { useEffect, useRef, useState } from 'react'
import { Menu, MessageCircle, X } from 'lucide-react'
import { sections, activeSection, type Section } from '../model'

export function Wordmark() {
  return (
    <a className="brand" href="#home" aria-label="Andreas Sosilo home">
      <img src="/art/wordmark.svg" alt="" width="210" height="40" />
    </a>
  )
}
export function Header() {
  const [active, setActive] = useState<Section>('Home')
  const [expanded, setExpanded] = useState(false)
  const [solid, setSolid] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const elements = sections.map((name) => document.getElementById(name.toLowerCase())!)
    function refresh() {
      setActive(
        activeSection(
          elements.map((el) => el.getBoundingClientRect().top),
          window.innerHeight,
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2,
        ),
      )
      setSolid(window.scrollY > 24)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && expanded) {
        setExpanded(false)
        toggle.current?.focus()
      }
    }
    function outside(e: Event) {
      if (!(e.target as Element).closest('header')) setExpanded(false)
    }
    refresh()
    window.addEventListener('scroll', refresh, { passive: true })
    window.addEventListener('resize', refresh)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      window.removeEventListener('scroll', refresh)
      window.removeEventListener('resize', refresh)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [expanded])
  return (
    <header
      className={solid || expanded ? 'solid' : ''}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) setExpanded(false)
      }}
    >
      <div className="wrap header-inner">
        <Wordmark />
        <button
          ref={toggle}
          className="circle menu"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls="primary"
          aria-label={expanded ? 'Close navigation' : 'Open navigation'}
        >
          {expanded ? <X /> : <Menu />}
        </button>
        <nav id="primary" aria-label="Main" className={expanded ? 'expanded' : ''}>
          {sections.slice(0, 4).map((name) => (
            <a
              href={'#' + name.toLowerCase()}
              key={name}
              aria-current={active === name ? 'location' : undefined}
            >
              {name}
            </a>
          ))}
        </nav>
        <a
          className="button talk"
          href="#contact"
          aria-current={active === 'Contact' ? 'location' : undefined}
        >
          <MessageCircle size={18} />
          Let’s talk
        </a>
      </div>
    </header>
  )
}
