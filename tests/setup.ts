import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

export function mockMotion(reduce = false) {
  const media = Object.assign(new EventTarget(), {
    matches: reduce,
    media: '(prefers-reduced-motion: reduce)',
  })
  vi.stubGlobal('matchMedia', () => media)
  return media
}
beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  mockMotion(true)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
})
