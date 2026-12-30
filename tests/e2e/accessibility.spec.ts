import { AxeBuilder } from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { test, expect } from './fixtures'

async function scan(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const problems = result.violations.map(({ id, nodes }) => ({
    id,
    nodes: nodes.map((n) => [n.target, n.failureSummary]),
  }))
  expect(problems).toEqual([])
}

test('@a11y WCAG rules on first load, expanded details, changed topic and feedback', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await scan(page)
  await page.locator('summary').first().click()
  await page.getByRole('button', { name: 'Education' }).click()
  await page.getByRole('button', { name: 'Bug', exact: true }).click()
  await scan(page)
})

test('@a11y mobile menu can be opened, scanned and dismissed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await scan(page)
  await page.getByRole('button', { name: 'Close navigation' }).click()
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible()
})

test('@a11y focus moves via skip link and native disclosure controls', async ({ page }) => {
  await page.goto('/')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await skip.focus()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.locator('summary').first().focus()
  await page.keyboard.press('Space')
  await expect(page.getByText(/failing trace/)).toBeVisible()
})

test('@a11y reduced motion skips WebGL and cosmetic animations', async ({ page }) => {
  const resources: string[] = []
  page.on('request', (req) => resources.push(req.url()))
  await page.goto('/')
  await expect(page.locator('time')).toHaveText(/^\d\d:\d\d$/)
  await expect(page.getByRole('button', { name: 'Motion' })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.fallback')).toBeVisible()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await expect(page.locator('.fallback > div').first()).toHaveCSS('transition-duration', '0s')
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'instant' }))
  await expect(page.locator('header')).toHaveClass('solid')
  await expect(page.locator('header')).toHaveCSS('transition-duration', '0s')
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  expect(resources.filter((url) => url.includes('/renderer-'))).toEqual([])
})

test.describe('Progressive enhancement', () => {
  test.use({ javaScriptEnabled: false })
  test('@a11y usable portfolio and primary links without JavaScript', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('html')).toHaveClass('no-js')
    await page.getByRole('link', { name: 'View projects' }).click()
    await page.locator('summary').last().click()
    await expect(page.getByText(/synthetic documents/)).toBeVisible()
    await expect(page.getByRole('link', { name: 'LinkedIn' }).last()).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/andreassosilo/',
    )
    await expect(page.getByRole('button', { name: 'Switch character' })).toBeDisabled()
  })
})

test('@a11y keyboard completion moves focus to the next action', async ({ page }) => {
  await page.goto('/#playground')
  const answer = page.getByRole('button', { name: 'Bug', exact: true })
  await answer.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Next test' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Search' })).toBeFocused()
})

test('@a11y the laptop works with a keyboard and reveals a still cube with reduced motion', async ({
  page,
}) => {
  await page.goto('/')
  const logo = page.getByRole('button', { name: 'Laptop logo' })
  await logo.focus()
  for (const key of ['Enter', 'Space', 'Enter', 'Space', 'Enter']) await page.keyboard.press(key)
  await expect(logo).toBeFocused()
  await expect(logo).toHaveAccessibleDescription(/Speedcube unlocked/)
  await expect(page.locator('.speedcube svg')).toBeVisible()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await page.keyboard.press('Space')
  await expect(page.locator('.speedcube')).toHaveCount(0)
  await expect(logo).toBeFocused()
  await scan(page)
})
