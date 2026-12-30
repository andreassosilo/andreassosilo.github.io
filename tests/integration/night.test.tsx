import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import { Hero } from '../../src/components/Hero'
import { Scene } from '../../src/scene/Scene'
import { Speedcube } from '../../src/scene/Speedcube'
import { NightSky } from '../../src/scene/NightSky'

// In jsdom React selects the prefixed event when AnimationEvent is absent.
const endEvent = 'AnimationEvent' in window ? 'animationend' : 'webkitAnimationEnd'
it('keeps stars stable and schedules only one meteor at a time', () => {
  const view = render(<NightSky />)
  const stars = view.container.querySelectorAll<HTMLElement>('.twinkle')
  expect(stars).toHaveLength(20)
  for (const star of stars) {
    expect(parseFloat(star.style.animationDuration)).toBeGreaterThanOrEqual(8)
    expect(parseFloat(star.style.animationDuration)).toBeLessThanOrEqual(15)
  }
  const meteor = view.container.querySelector<HTMLElement>('.meteor')!
  expect(meteor.style.animationDelay).toBe('8s')
  fireEvent(meteor, new Event(endEvent, { bubbles: true }))
  const next = view.container.querySelectorAll<HTMLElement>('.meteor')
  expect(next).toHaveLength(1)
  expect(next[0]).not.toBe(meteor)
  expect(parseFloat(next[0].style.animationDelay)).toBeGreaterThanOrEqual(30)
  expect(parseFloat(next[0].style.animationDelay)).toBeLessThanOrEqual(60)
  expect(view.container.querySelector('.twinkle')).toBe(stars[0])
})

it('requires both hero and tab visibility and disconnects on pause', () => {
  let intersect: (entries: { isIntersecting: boolean }[]) => void
  const disconnect = vi.fn()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof intersect) {
        intersect = callback
      }
      observe() {}
      disconnect = disconnect
    },
  )
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  const view = render(<Hero motion toggle={vi.fn()} />)
  const section = view.container.querySelector('section')!
  act(() => intersect([{ isIntersecting: false }]))
  expect(section).toHaveAttribute('data-suspended')
  hidden.mockReturnValue(true)
  act(() => intersect([{ isIntersecting: true }]))
  expect(section).toHaveAttribute('data-suspended')
  expect(section.querySelector('.trail')).toBeNull()
  hidden.mockReturnValue(false)
  fireEvent(document, new Event('visibilitychange'))
  expect(section).not.toHaveAttribute('data-suspended')
  expect(section.querySelector('.trail')).toBeInTheDocument()
  view.rerender(<Hero motion={false} toggle={vi.fn()} />)
  expect(disconnect).toHaveBeenCalledOnce()
  expect(section.querySelector('.beacon')).toBeNull()
})

it('shows a static solved puzzle with no motion, allows dismissal, and resets on character change', () => {
  vi.useFakeTimers()
  const view = render(<Scene motion={false} />)
  const logo = screen.getByRole('button', { name: 'Laptop logo' })
  const clickLogo = (n: number) => {
    for (let i = 0; i < n; i++) fireEvent.click(logo)
  }
  const solved = () => view.container.querySelector('.speedcube svg')
  clickLogo(4)
  expect(solved()).toBeNull()
  expect(logo).toHaveAccessibleDescription(/4 of 5/)
  fireEvent.click(screen.getByRole('button', { name: 'Switch character' }))
  expect(screen.queryByRole('button', { name: 'Laptop logo' })).toBeNull()
  for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole('button', { name: 'Switch character' }))
  const back = screen.getByRole('button', { name: 'Laptop logo' })
  expect(back).toHaveAccessibleDescription(/0 of 5/)
  for (let i = 0; i < 5; i++) fireEvent.click(back)
  expect(solved()).toBeVisible()
  expect(back).toHaveAccessibleDescription(/Speedcube unlocked/)
  fireEvent.click(back)
  expect(solved()).toBeNull()
  for (let i = 0; i < 5; i++) fireEvent.click(back)
  act(() => vi.advanceTimersByTime(4000))
  expect(solved()).toBeNull()
})

function drawing() {
  const ctx = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    closePath: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  )
  return ctx
}

it('draws the puzzle on the reveal timeline, skips duplicate frames and cancels while hidden', async () => {
  const ctx = drawing()
  const timeline = { animationName: 'reveal-puzzle', currentTime: 0 }
  let frame: FrameRequestCallback
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
    frame = fn
    return 42
  })
  const cancel = vi.fn()
  vi.stubGlobal('cancelAnimationFrame', cancel)
  const finish = vi.fn()
  const view = render(<Speedcube motion suspended={false} finish={finish} />)
  const cube = view.container.querySelector('.speedcube')!
  Object.assign(cube, { getAnimations: () => [timeline] })
  await waitFor(() => expect(ctx.stroke).toHaveBeenCalledTimes(27))
  frame!(5)
  expect(ctx.clearRect).toHaveBeenCalledOnce()
  timeline.currentTime = 1000
  frame!(1000)
  expect(ctx.clearRect).toHaveBeenCalledTimes(2)
  view.rerender(<Speedcube motion suspended finish={finish} />)
  expect(cancel).toHaveBeenCalledWith(42)
  const end = (animationName: string) =>
    fireEvent(cube, Object.assign(new Event(endEvent, { bubbles: true }), { animationName }))
  end('spark')
  expect(finish).not.toHaveBeenCalled()
  end('reveal-puzzle')
  expect(finish).toHaveBeenCalledOnce()
})
it('degrades to a still cube without a 2D context', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const view = render(<Speedcube motion suspended={false} finish={vi.fn()} />)
  expect(view.container.querySelector('svg')).toBeVisible()
})
it('degrades to a still cube when the browser suppresses CSS animations', async () => {
  drawing()
  const view = render(<Speedcube motion suspended={false} finish={vi.fn()} />)
  Object.assign(view.container.querySelector('.speedcube')!, { getAnimations: () => [] })
  await waitFor(() => expect(view.container.querySelector('svg')).toBeVisible())
})
it('allows dismissal before the optional puzzle code arrives', async () => {
  const ctx = drawing()
  const view = render(<Speedcube motion suspended={false} finish={vi.fn()} />)
  view.unmount()
  await vi.dynamicImportSettled()
  expect(ctx.fill).not.toHaveBeenCalled()
})

it('keeps the solved illustration if the optional turns chunk fails to load', async () => {
  drawing()
  vi.doMock('../../src/scene/turns', () => {
    throw new Error('offline')
  })
  try {
    const view = render(<Speedcube motion suspended={false} finish={vi.fn()} />)
    await waitFor(() => expect(view.container.querySelector('svg')).toBeVisible())
  } finally {
    vi.doUnmock('../../src/scene/turns')
  }
})
