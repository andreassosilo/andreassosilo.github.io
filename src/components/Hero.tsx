import { StarTrail } from '../scene/StarTrail'
import { NightSky } from '../scene/NightSky'
import { useEffect, useRef, useState } from 'react'
import { Clock, CodeXml, Layers3, MapPin, Mouse, Pause, Play } from 'lucide-react'
import { berlinTime } from '../model'
import { Scene } from '../scene/Scene'
import { Social } from './Social'

export function BerlinClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const update = () => setTime(berlinTime(new Date()))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="location">
      <MapPin size={18} aria-hidden="true" />
      Berlin, Germany
      {time && (
        <>
          <Clock size={17} aria-hidden="true" />
          <time dateTime={time}>{time}</time>
        </>
      )}
    </div>
  )
}
export function Hero({ motion, toggle }: { motion: boolean; toggle: () => void }) {
  const home = useRef<HTMLElement>(null)
  const [suspended, setSuspended] = useState(false)
  useEffect(() => {
    if (!motion) return
    let visible = true
    const update = () => setSuspended(document.hidden || !visible)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(home.current!)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [motion])
  return (
    <section
      ref={home}
      data-suspended={suspended || undefined}
      id="home"
      tabIndex={-1}
      aria-labelledby="name"
    >
      <div className="sky" aria-hidden="true">
        {motion && <NightSky />}
      </div>
      {motion && !suspended && <StarTrail />}
      <div className="wrap hero">
        <div className="intro">
          <p className="hello">
            <span aria-hidden="true">👋</span> Hi, I’m
          </p>
          <h1 id="name">
            Andreas <span>Sosilo</span>
          </h1>
          <p className="role">
            <CodeXml aria-hidden="true" strokeWidth={2.5} />
            Fullstack Engineer
            <i aria-hidden="true" />
          </p>
          <p className="pitch">
            I build web apps and APIs with TypeScript, automate tests, and explore how AI can help catch
            bugs.
          </p>
          <div className="actions">
            <a className="button primary" href="#projects">
              <Layers3 size={21} />
              View projects
            </a>
            <Social name="GitHub" />
            <Social name="LinkedIn" />
          </div>
        </div>
        <Scene motion={motion} suspended={suspended} />
      </div>
      <div className="wrap hero-bottom">
        <BerlinClock />
        <a href="#projects" className="scroll">
          <Mouse size={21} strokeWidth={1.6} />
          Scroll to explore
        </a>
        <button aria-pressed={motion} className="motion" onClick={toggle}>
          {motion ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}{' '}
          Motion {motion ? 'on' : 'off'}
        </button>
      </div>
    </section>
  )
}
