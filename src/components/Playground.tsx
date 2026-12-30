import { useReducer, useRef } from 'react'
import { Bug, Check, Gamepad2, RotateCcw } from 'lucide-react'
import { cases, initialRun, progress, type Step } from '../challenge'
export function Playground() {
  const [run, dispatch] = useReducer(progress, initialRun)
  const current = cases[run.index]
  const last = run.index === cases.length - 1
  const title = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  function act(step: Step) {
    dispatch(step)
    requestAnimationFrame(() => {
      ;(typeof step === 'boolean' ? next.current : title.current)?.focus({ preventScroll: true })
    })
  }
  return (
    <section
      id="playground"
      tabIndex={-1}
      aria-labelledby="play-title"
      className="section wrap play-layout"
    >
      <div>
        <p className="kicker">
          <Gamepad2 size={26} />
          Playground
        </p>
        <h2 id="play-title">
          Pass or <span>bug?</span>
        </h2>
        <p>
          Take my seat for five quick tests. Compare each result with the requirement and decide if it
          passes.
        </p>
        <div className="players" aria-hidden="true">
          <img src="/art/companions.webp" alt="" loading="lazy" width="1536" height="1024" />
        </div>
      </div>
      <div className="challenge">
        <div className="score">
          <span>
            Test {run.index + 1} of {cases.length}
          </span>
          <span>
            Score {run.score} / {cases.length}
          </span>
        </div>
        <h3 tabIndex={-1} ref={title}>
          {current.title}
        </h3>
        <dl>
          <dt>Requirement</dt>
          <dd>{current.rule}</dd>
          <dt>Actual result</dt>
          <dd>{current.result}</dd>
        </dl>
        {!run.verdict && (
          <div className="actions">
            <button className="button pass" onClick={() => act(true)}>
              <Check size={19} />
              Pass
            </button>
            <button className="button bug" onClick={() => act(false)}>
              <Bug size={19} />
              Bug
            </button>
          </div>
        )}
        <div role="status">
          {run.verdict && (
            <p className="explanation">
              <strong>
                {run.verdict === 'correct'
                  ? 'Correct!'
                  : current.passes
                    ? 'This one passes.'
                    : 'That’s a bug.'}
              </strong>{' '}
              {current.why}
              {last && (
                <b>
                  Final score {run.score} / {cases.length}
                </b>
              )}
            </p>
          )}
        </div>
        {run.verdict && (
          <button ref={next} className="button primary" onClick={() => act(last ? 'reset' : 'next')}>
            {last ? (
              <>
                <RotateCcw size={18} />
                Play again
              </>
            ) : (
              'Next test'
            )}
          </button>
        )}
      </div>
      <noscript>Enable JavaScript to play the challenge.</noscript>
    </section>
  )
}
