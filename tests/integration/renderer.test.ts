import { expect, it, vi } from 'vitest'
import type { Scene } from 'three'
import { mount } from '../../src/scene/renderer'

// Exercise real Three.js scene construction, geometry and state transitions.
// Only replace GPU submission and browser observer delivery.
const gpu = vi.hoisted(() => ({
  render: vi.fn(),
  setSize: vi.fn(),
  setClearColor: vi.fn(),
  dispose: vi.fn(),
}))
vi.mock('three', async (importOriginal) => {
  const three = await importOriginal<typeof import('three')>()
  return {
    ...three,
    WebGLRenderer: class {
      constructor() {
        Object.assign(this, gpu)
      }
    },
  }
})

it('clamps GPU resolution, responds to input and stops drawing offscreen', () => {
  const canvas = document.createElement('canvas')
  Object.defineProperty(canvas, 'clientWidth', { value: 1400 })
  vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 600, 600))
  let observeVisibility: (entries: { isIntersecting: boolean }[]) => void
  const disconnect = vi.fn()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(onVisibility: typeof observeVisibility) {
        observeVisibility = onVisibility
      }
      observe() {}
      disconnect = disconnect
    },
  )
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect = disconnect
    },
  )
  let renderFrame: FrameRequestCallback
  const cancel = vi.fn()
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
    renderFrame = fn
    return 7
  })
  vi.stubGlobal('cancelAnimationFrame', cancel)
  const scene = mount(canvas)
  expect(gpu.setSize).toHaveBeenCalledWith(1140, 1140, false)
  renderFrame!(5)
  expect(gpu.render).not.toHaveBeenCalled()
  renderFrame!(35)
  expect(canvas.dataset.ready).toBe('true')
  const root = gpu.render.mock.calls[0][0] as Scene
  const group = root.children[0]
  expect(group.children).toHaveLength(5)
  const initial = group.children[1].rotation.y
  window.dispatchEvent(new MouseEvent('pointermove', { clientX: 540, clientY: 150 }))
  canvas.dataset.puzzle = 'true'
  scene.burst()
  renderFrame!(80)
  expect(group.children[1].visible).toBe(false)
  delete canvas.dataset.puzzle
  expect(group.children[1].rotation.y).not.toBe(initial)
  document.dispatchEvent(new Event('pointerleave'))
  observeVisibility!([{ isIntersecting: false }])
  expect(cancel).toHaveBeenCalledWith(7)
  observeVisibility!([{ isIntersecting: true }])
  canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
  expect(canvas.hasAttribute('data-ready')).toBe(false)
  canvas.dispatchEvent(new Event('webglcontextrestored'))
  renderFrame!(200)
  expect(group.children[1].visible).toBe(true)
  expect(canvas.dataset.ready).toBe('true')
  scene.dispose()
  expect(gpu.dispose).toHaveBeenCalledOnce()
  expect(disconnect).toHaveBeenCalledTimes(2)
})
