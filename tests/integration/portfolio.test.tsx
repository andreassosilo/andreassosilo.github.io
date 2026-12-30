import { render, screen, within, fireEvent, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { App } from '../../src/App'
import { BerlinClock } from '../../src/components/Hero'
import { mockMotion } from '../setup'

describe('personal portfolio', () => {
  it('provides a skip link and a target for every internal link', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName('Andreas Sosilo')
    expect(screen.getByText('Skip to content')).toHaveAttribute('href', '#main')
    for (const link of screen.getAllByRole('link')) {
      const url = link.getAttribute('href')!
      if (url.startsWith('#')) expect(document.getElementById(url.slice(1))).toBeInTheDocument()
    }
  })
  it('restores focus on Escape and closes on selection or outside interaction', async () => {
    render(<App />)
    const user = userEvent.setup()
    const toggle = screen.getByRole('button', { name: 'Open navigation' })
    const nav = screen.getByRole('navigation')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(toggle).toHaveFocus()
    await user.click(toggle)
    await user.click(within(nav).getByText('Projects'))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    fireEvent.pointerDown(screen.getByRole('main'))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    fireEvent.focusIn(screen.getByText('View projects'))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
  it('keeps navigation above the page when scrolling', () => {
    render(<App />)
    vi.stubGlobal('scrollY', 90)
    fireEvent.scroll(window)
    expect(screen.getByRole('banner')).toHaveClass('solid')
  })
  it('includes exact contact links twice without opener access', () => {
    render(<App />)
    for (const [name, url] of Object.entries({
      LinkedIn: 'https://www.linkedin.com/in/andreassosilo/',
      GitHub: 'https://github.com/andreassosilo',
    })) {
      const links = screen.getAllByRole('link', { name })
      expect(links).toHaveLength(2)
      links.forEach((a) => {
        expect(a).toHaveAttribute('href', url)
        expect(a).toHaveAttribute('target', '_blank')
        expect(a).toHaveAttribute('rel', 'noopener noreferrer')
      })
    }
  })
  it('changes topics without changing the route', async () => {
    render(<App />)
    const user = userEvent.setup()
    const start = location.href
    for (const [label, detail] of [
      [
        'Education',
        /bachelor’s and master’s degrees in Mechatronics Engineering.*Fullstack TypeScript Developer/,
      ],
      ['Off the clock', /Rubik’s Cube/],
      ['Engineering', /Node.js & Express.js/],
    ] as const) {
      const button = screen.getByRole('button', { name: label })
      await user.click(button)
      expect(button).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByText(detail)).toBeInTheDocument()
    }
    expect(location.href).toBe(start)
  })
  it('uses the Berlin timezone and clears its timer on unmount', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-06-01T10:59:59Z'))
    const { unmount } = render(<BerlinClock />)
    const icon = screen.getByText('12:59').previousElementSibling
    expect(icon).toHaveClass('lucide-clock')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('12:59')).toHaveAttribute('datetime', '12:59')
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText('13:00')).toBeInTheDocument()
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('keeps the laptop mark on the programmer and announces character changes', async () => {
    render(<App />)
    const user = userEvent.setup()
    const button = screen.getByRole('button', { name: 'Switch character' })
    for (const name of ['Byron', 'Shelley', 'Andreas']) {
      await user.click(button)
      expect(within(button).getByAltText(new RegExp(name))).toBeInTheDocument()
      expect(button.querySelectorAll('.sticker')).toHaveLength(name === 'Andreas' ? 1 : 0)
    }
  })
  it('listens to OS preferences and allows pausing', async () => {
    const media = mockMotion(false)
    const user = userEvent.setup()
    render(<App />)
    const control = screen.getByRole('button', { name: /Motion/ })
    expect(control).toHaveAttribute('aria-pressed', 'true')
    await user.click(control)
    expect(localStorage.getItem('portfolio-motion')).toBe('off')
    await user.click(control)
    expect(localStorage.getItem('portfolio-motion')).toBe('on')
    act(() => {
      media.matches = true
      media.dispatchEvent(new Event('change'))
    })
    expect(control).toHaveAttribute('aria-pressed', 'false')
  })
  it('explains a false alarm without awarding another point', async () => {
    const user = userEvent.setup()
    render(<App />)
    const bug = () => screen.getByRole('button', { name: 'Bug' })
    await user.click(bug())
    await user.click(screen.getByRole('button', { name: 'Next test' }))
    await user.click(bug())
    expect(screen.getByRole('status')).toHaveTextContent('This one passes.')
    expect(screen.getByText('Score 1 / 5')).toBeInTheDocument()
  })
  it('supports an entire keyboard challenge, scoring, feedback and restart', async () => {
    render(<App />)
    const user = userEvent.setup()
    const control = (name: string) => screen.getByRole('button', { name })
    for (const [index, name] of ['Pass', 'Pass', 'Bug', 'Pass', 'Bug'].entries()) {
      control(name).focus()
      await user.keyboard('{Enter}')
      expect(screen.getByRole('status')).toHaveTextContent(index === 0 ? 'That’s a bug.' : 'Correct!')
      if (index === 4) expect(screen.getByRole('status')).toHaveTextContent('Final score 4 / 5')
      await waitFor(() => expect(control(index === 4 ? 'Play again' : 'Next test')).toHaveFocus())
      await user.keyboard('{Enter}')
      await waitFor(() =>
        expect(screen.getByRole('region', { name: 'Pass or bug?' }).querySelector('h3')).toHaveFocus(),
      )
    }
    expect(screen.getByText('Score 0 / 5')).toBeInTheDocument()
    expect(screen.getByText('Test 1 of 5')).toBeInTheDocument()
  })
})
