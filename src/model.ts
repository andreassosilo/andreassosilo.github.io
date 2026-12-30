export const social = {
  GitHub: 'https://github.com/andreassosilo',
  LinkedIn: 'https://www.linkedin.com/in/andreassosilo/',
} as const
export const sections = ['Home', 'Projects', 'About', 'Playground', 'Contact'] as const
export type Section = (typeof sections)[number]
export const characters = [
  { name: 'Andreas', description: 'Andreas wearing headphones and coding on a laptop' },
  { name: 'Byron', description: 'Byron carrying a spell book and a star-tipped wand' },
  { name: 'Shelley', description: 'Shelley writing in a notebook with a feather quill' },
] as const
export function nextCharacter(index: number) {
  return (index + 1) % characters.length
}
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export function berlinTime(date: Date) {
  return clock.format(date)
}
export function activeSection(tops: number[], viewportHeight: number, atEnd: boolean): Section {
  if (atEnd) return 'Contact'
  const index = tops.findLastIndex((top) => top <= viewportHeight * 0.32)
  return sections[index] ?? 'Home'
}
export function readMotion() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return localStorage.getItem('portfolio-motion') !== 'off'
  } catch {
    return true
  }
}
export function saveMotion(enabled: boolean) {
  try {
    localStorage.setItem('portfolio-motion', enabled ? 'on' : 'off')
  } catch {
    /* Memory-only in private browsing. */
  }
}
