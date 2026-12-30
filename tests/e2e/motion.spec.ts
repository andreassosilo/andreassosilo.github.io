import { test, expect } from './fixtures'
test.use({ reducedMotion: 'no-preference' })

test('motion toggle persists after a reload', async ({ page }) => {
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Motion' })
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await expect(page.locator('time')).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('canvas')).not.toHaveAttribute('data-ready', 'true')
})

test('missing WebGL support leaves an interactive alternative', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }),
  )
  await page.goto('/')
  await expect(page.locator('.trail')).toHaveCount(1)
  await expect(page.locator('.fallback')).toBeVisible()
  await page.getByRole('button', { name: 'Switch character' }).click()
  await expect(page.getByAltText(/Byron/)).toBeVisible()
})

test('pointer particles are bounded and pause removes the trail', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.trail i')).toHaveCount(12)
  await page.mouse.move(19, 120)
  await page.mouse.move(255, 230, { steps: 10 })
  await expect(page.locator('.trail i')).toHaveCount(12)
  await expect
    .poll(() => page.locator('#home').evaluate((el) => el.style.getPropertyValue('--offset-x')))
    .not.toBe('')
  await page.getByRole('button', { name: 'Motion' }).click()
  await expect(page.locator('.trail')).toHaveCount(0)
})
