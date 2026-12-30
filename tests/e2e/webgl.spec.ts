import { test, expect } from './fixtures'
test.use({ reducedMotion: 'no-preference' })
test('Three.js renders geometry, updates after input and can release the scene', async ({ page }) => {
  await page.goto('/')
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('data-ready', 'true', { timeout: 15000 })
  const bounds = (await canvas.boundingBox())!
  // Sample the upper-right cube only, away from the character and the clock.
  const clip = {
    x: bounds.x + bounds.width * 0.68,
    y: bounds.y + bounds.height * 0.06,
    width: bounds.width * 0.28,
    height: bounds.height * 0.27,
  }
  const before = await page.screenshot({ clip })
  await page.mouse.move(800, 280, { steps: 4 })
  await expect.poll(async () => before.equals(await page.screenshot({ clip }))).toBe(false)
  if (process.env.PW_CAPTURE) await page.screenshot({ path: 'test-results/webgl.png' })
  await page.getByRole('button', { name: 'Switch character' }).click()
  await expect(page.getByAltText(/Byron/)).toBeVisible()
  await page.getByRole('button', { name: 'Motion' }).click()
  await expect(canvas).not.toHaveAttribute('data-ready', 'true')
  await expect(page.locator('.fallback')).toBeVisible()
  await page.getByRole('button', { name: 'Motion' }).click()
  await expect(canvas).toHaveAttribute('data-ready', 'true')
})
