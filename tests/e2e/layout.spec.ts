import { test, expect } from './fixtures'
for (const [width, height] of [
  [320, 640],
  [390, 844],
  [768, 1024],
  [851, 620],
  [960, 1080],
  [1024, 768],
  [1440, 900],
]) {
  test(`@a11y responsive layout ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    // Prevent stretching the skyline when a desktop window is snapped to half width.
    const sky = page.locator('.sky')
    await expect(sky).toHaveCSS('background-size', /^(cover|auto [0-9]+%)(,|$)/)
    await expect(sky).toHaveCSS('background-position', /^92% 100%/)
    const bounds = await page.evaluate(() => {
      const cut = [...document.querySelectorAll('h1,h2,h3,button,a,summary,p,dd')]
        .filter((e) => {
          const b = e.getBoundingClientRect()
          return b.width > 0 && (b.left < -1 || b.right > document.documentElement.clientWidth + 1)
        })
        .map((e) => e.textContent)
      const intro = document.querySelector('.intro')!.getBoundingClientRect()
      const avatar = document.querySelector('.figure')!.getBoundingClientRect()
      return {
        cut,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        collision:
          Math.min(intro.right, avatar.right) > Math.max(intro.left, avatar.left) &&
          Math.min(intro.bottom, avatar.bottom) > Math.max(intro.top, avatar.top),
      }
    })
    expect(bounds).toEqual({ cut: [], overflow: false, collision: false })
    if (process.env.PW_CAPTURE && test.info().project.name === 'chromium')
      await page.screenshot({
        path: `test-results/layout-${test.info().project.name}-${width}.png`,
        fullPage: true,
        scale: 'css',
      })
  })
}

test('the logo stays centered and follows the laptop lid toward the hinge', async ({ page }) => {
  await page.goto('/')
  const mark = page.locator('.sticker')
  await expect(mark).toBeVisible()
  const geometry = await mark.evaluate(async (logo: HTMLImageElement) => {
    await logo.decode()
    const art = logo.closest('.figure')!.getBoundingClientRect()
    const bounds = logo.getBoundingClientRect()
    const style = getComputedStyle(logo)
    const matrix = new DOMMatrixReadOnly(style.transform)
    const halfWidth = parseFloat(style.width) / 2
    const halfHeight = parseFloat(style.height) / 2
    const project = (x: number, y: number) => {
      const p = matrix.transformPoint({ x, y })
      return { x: p.x / p.w, y: p.y / p.w }
    }
    const widthAt = (y: number) => project(halfWidth, y).x - project(-halfWidth, y).x
    const top = project(0, -halfHeight)
    const bottom = project(0, halfHeight)
    return {
      centerX: (bounds.left + bounds.width / 2 - art.left) / art.width,
      centerY: (bounds.top + bounds.height / 2 - art.top) / art.height,
      lean: (bottom.x - top.x) / (bottom.y - top.y),
      taper: widthAt(-halfHeight) / widthAt(halfHeight),
    }
  })
  // Compare with the lid in the original artwork, independently of screen size.
  expect(geometry.centerX).toBeCloseTo(0.418, 2)
  expect(geometry.centerY).toBeCloseTo(0.767, 2)
  expect(geometry.lean).toBeGreaterThan(0.055)
  expect(geometry.lean).toBeLessThan(0.11)
  expect(geometry.taper).toBeGreaterThan(1.035)
  expect(geometry.taper).toBeLessThan(1.1)
})
