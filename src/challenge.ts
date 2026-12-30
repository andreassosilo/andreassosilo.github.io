export const cases = [
  {
    title: 'Free shipping',
    rule: 'Orders of €50 or more ship free.',
    result: 'Basket €50.00 · Shipping €4.99',
    passes: false,
    why: 'Exactly €50 qualifies. The shipping charge should be €0.',
  },
  {
    title: 'Search',
    rule: 'Ignore spaces at the start and end of a search.',
    result: '“  Berlin  ” and “Berlin” both return 12 identical results.',
    passes: true,
    why: 'Both searches return the same items, even with spaces around the city.',
  },
  {
    title: 'Calendar',
    rule: 'Only show valid dates for the selected year.',
    result: 'The date picker accepts 29 February 2027.',
    passes: false,
    why: '2027 is not a leap year. February ends on the 28th.',
  },
  {
    title: 'Password length',
    rule: 'Allow passwords with 8 to 64 characters, inclusive.',
    result: 'A 64-character password is accepted.',
    passes: true,
    why: 'The upper limit of 64 is included.',
  },
  {
    title: 'Keyboard navigation',
    rule: 'Pressing Escape closes the dialog and restores focus to the button that opened it.',
    result: 'The dialog closes. Focus jumps to the top of the page.',
    passes: false,
    why: 'Closing is only half of the requirement. Focus also needs to return to the button.',
  },
] as const
export type Run = { index: number; score: number; verdict: 'correct' | 'missed' | null }
export const initialRun: Run = { index: 0, score: 0, verdict: null }
export type Step = boolean | 'next' | 'reset'
export function progress(state: Run, step: Step): Run {
  if (step === 'reset') return initialRun
  if (step === 'next') {
    return state.verdict && state.index < cases.length - 1
      ? { ...state, index: state.index + 1, verdict: null }
      : state
  }
  if (state.verdict) return state
  const correct = step === cases[state.index].passes
  return { ...state, score: state.score + Number(correct), verdict: correct ? 'correct' : 'missed' }
}
