import { describe, it, expect } from 'vitest'
import { cases, initialRun, progress } from '../../src/challenge'
describe('release decisions', () => {
  const answers = [false, true, false, true, false]
  it.each(answers.map((answer, index) => ({ index, answer })))(
    'awards one point for the correct decision on test $index',
    ({ index, answer }) => {
      const run = { ...initialRun, index }
      const result = progress(run, answer)
      expect(result).toEqual({ index, verdict: 'correct', score: 1 })
      expect(progress(run, !answer)).toEqual({ index, verdict: 'missed', score: 0 })
      expect(run.verdict).toBeNull()
    },
  )
  it('rejects repeated answers', () => {
    const result = progress(initialRun, false)
    expect(progress(result, true)).toBe(result)
    expect(progress(result, false)).toBe(result)
  })
  it('does not skip an unanswered question', () =>
    expect(progress(initialRun, 'next')).toBe(initialRun))
  it('has a bounded score for every possible sequence', () => {
    for (let i = 0; i < 2 ** answers.length; i++) {
      let run = initialRun
      let score = 0
      answers.forEach((value, index) => {
        const answer = Boolean(i & (1 << index))
        if (answer === value) score++
        run = progress(run, answer)
        expect(run.score).toBe(score)
        run = progress(run, 'next')
      })
      expect(run.index).toBe(answers.length - 1)
      expect(progress(run, 'reset')).toBe(initialRun)
    }
  })
  it('presents a reason with each answer', () => {
    expect(cases).toHaveLength(answers.length)
    for (const row of cases) expect(row.why.length).toBeGreaterThan(30)
  })
})
