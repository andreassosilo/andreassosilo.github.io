import { useEffect, useState } from 'react'
import { Header, Wordmark } from './components/Header'
import { Hero } from './components/Hero'
import { Projects, About } from './components/Work'
import { Social } from './components/Social'
import { Playground } from './components/Playground'
import { readMotion, saveMotion } from './model'

export function App() {
  const [motion, setMotion] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotion(readMotion())
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return (
    <div className={motion ? 'alive' : 'still'}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero
          motion={motion}
          toggle={() => {
            setMotion(!motion)
            saveMotion(!motion)
          }}
        />
        <Projects />
        <About />
        <Playground />
        <section id="contact" className="contact" tabIndex={-1} aria-labelledby="get-in-touch">
          <span id="contactme" className="legacy-target" aria-hidden="true" />
          <div className="wrap">
            <h2 id="get-in-touch">
              Let’s <span>talk.</span>
            </h2>
            <p>
              Have a testing question, an idea for a project, or a favorite chess opening? Send me a
              message on LinkedIn.
            </p>
            <div className="actions">
              <Social name="LinkedIn" showText />
              <Social name="GitHub" showText />
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Wordmark />
          <a href="#home">Back to top</a>
        </div>
      </footer>
    </div>
  )
}
