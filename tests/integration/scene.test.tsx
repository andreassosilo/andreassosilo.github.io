import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Scene } from '../../src/scene/Scene'
import { StarTrail } from '../../src/scene/StarTrail'
import { mount } from '../../src/scene/renderer'

vi.mock('../../src/scene/renderer', () => ({ mount: vi.fn() }))
function provideContext() {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as WebGL2RenderingContext)
}
describe('optional graphics', () => {
  it('starts on demand, triggers an effect and disposes resources on pause', async () => {
    provideContext()
    const burst = vi.fn(),
      dispose = vi.fn()
    vi.mocked(mount).mockReturnValueOnce({ burst, dispose })
    const view = render(<Scene motion />)
    await waitFor(() => expect(mount).toHaveBeenCalledOnce())
    fireEvent.click(screen.getByRole('button', { name: 'Switch character' }))
    expect(burst).toHaveBeenCalledOnce()
    view.rerender(<Scene motion={false} />)
    expect(dispose).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole('button'))
    expect(burst).toHaveBeenCalledOnce()
  })
  it('never mounts after an immediate unmount', async () => {
    provideContext()
    await act(async () => {
      const view = render(<Scene motion />)
      view.unmount()
    })
    expect(mount).not.toHaveBeenCalled()
  })
  it('cancels the pending renderer import when motion is paused mid-load', async () => {
    provideContext()
    const view = render(<Scene motion />)
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledOnce()
    view.rerender(<Scene motion={false} />)
    await vi.dynamicImportSettled()
    expect(mount).not.toHaveBeenCalled()
    expect(view.container.querySelector('.fallback')).toBeInTheDocument()
    expect(view.container.querySelector('canvas')).not.toHaveAttribute('data-ready')
  })
  it('restores artwork if the graphics driver fails', async () => {
    provideContext()
    vi.mocked(mount).mockImplementationOnce((node) => {
      node.setAttribute('data-ready', 'true')
      throw Error('driver unavailable')
    })
    const { container } = render(<Scene motion />)
    await waitFor(() => expect(mount).toHaveBeenCalledOnce())
    expect(container.querySelector('canvas')).not.toHaveAttribute('data-ready')
    expect(container.querySelector('.fallback')).toBeInTheDocument()
    expect(screen.getByAltText(/wearing headphones/)).toBeVisible()
  })
  it('does not request a module without a context', () => {
    provideContext()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(<Scene motion />)
    expect(mount).not.toHaveBeenCalled()
  })
  it('does not animate small movements or touch, recycles particles and clears styles', () => {
    const view = render(
      <section>
        <StarTrail />
      </section>,
    )
    const parent = view.container.querySelector('section')!
    const point = view.container.querySelector('i')!
    const animate = vi.fn(),
      cancel = vi.fn()
    Object.assign(point, { animate, getAnimations: () => [{ cancel }] })
    fireEvent.pointerMove(parent, { pointerType: 'touch', clientX: 240, clientY: 100 })
    expect(animate).not.toHaveBeenCalled()
    fireEvent.pointerMove(parent, { pointerType: 'mouse', clientX: 120, clientY: 20 })
    fireEvent.pointerMove(parent, { pointerType: 'mouse', clientX: 121, clientY: 21 })
    expect(animate).toHaveBeenCalledOnce()
    expect(cancel).toHaveBeenCalledOnce()
    expect(parent.style.getPropertyValue('--offset-x')).toBe('0px')
    view.unmount()
    expect(parent.style.getPropertyValue('--offset-x')).toBe('')
  })
})
