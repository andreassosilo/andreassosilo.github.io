import { test, expect } from './fixtures'

test.use({ reducedMotion: 'no-preference' })

test('sky lights track the artwork through live resizes and the meteor repeats', async ({ page }) => {
  await page.goto('/')
  const sky = page.locator('.sky')
  const meteor = sky.locator('.meteor')
  await expect(sky.locator('.window-light')).toHaveCount(16)
  await expect(sky.locator('.twinkle')).toHaveCount(20)
  await expect(meteor).toHaveCSS('animation-delay', '8s')
  await meteor.evaluate((node) => node.getAnimations()[0].finish())
  await expect
    .poll(() => meteor.evaluate((node) => parseFloat(getComputedStyle(node).animationDelay)))
    .toBeGreaterThanOrEqual(30)
  expect(
    await meteor.evaluate((node) => parseFloat(getComputedStyle(node).animationDelay)),
  ).toBeLessThanOrEqual(60)
  for (const [width, height] of [
    [1440, 900],
    [960, 1080],
    [390, 844],
    [768, 1024],
    [1920, 720],
  ]) {
    await page.setViewportSize({ width, height })
    const offset = await sky.evaluate((node) => {
      const b = node.getBoundingClientRect()
      const h =
        innerWidth <= 480
          ? b.height * 0.65
          : innerWidth <= 850
            ? b.height * 0.78
            : Math.max(b.height, (b.width * 846) / 1860)
      const w = (h * 1860) / 846
      const beacon = node.querySelector('.beacon')!.getBoundingClientRect()
      return Math.hypot(
        beacon.left + beacon.width / 2 - (b.left + 0.92 * (b.width - w) + (w * 1707) / 1860),
        beacon.top + beacon.height / 2 - (b.bottom - h + (h * 379) / 846),
      )
    })
    expect(offset).toBeLessThan(1)
  }
})

test('leaving the hero pauses the sky, returning resumes it, motion off clears it', async ({
  page,
}) => {
  await page.goto('/')
  const beacon = page.locator('.beacon')
  await expect(beacon).toHaveCSS('animation-play-state', 'running')
  await expect(page.locator('.sticker')).toHaveCSS('animation-name', 'mark-light')
  await page.locator('#about').evaluate((node) => node.scrollIntoView({ behavior: 'instant' }))
  await expect(beacon).toHaveCSS('animation-play-state', 'paused')
  await expect(page.locator('.meteor')).toHaveCSS('animation-play-state', 'paused')
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(beacon).toHaveCSS('animation-play-state', 'running')
  await page.getByRole('button', { name: 'Motion' }).click()
  await expect(page.locator('.sky i')).toHaveCount(0)
  await expect(page.locator('.sticker')).toHaveCSS('animation-name', 'none')
})

test('five logo activations turn and solve the cube without switching the avatar', async ({
  page,
  isMobile,
}) => {
  test.setTimeout(60_000)
  await page.goto('/')
  const logo = page.getByRole('button', { name: 'Laptop logo' })
  const puzzle = page.locator('.speedcube')
  await expect(logo).toBeVisible()
  expect(
    await page.locator('.sticker').evaluate((img) => {
      const b = img.getBoundingClientRect()
      return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.className
    }),
  ).toBe('logo-trigger')
  for (let i = 0; i < 5; i++) {
    if (isMobile) await logo.tap()
    else await logo.click()
    if (i === 3) await expect(puzzle).toHaveCount(0)
  }
  await expect(page.getByAltText(/^Andreas.*headphones/)).toBeVisible()
  await expect(puzzle).toHaveClass(/playing/)
  // Seek the real timeline and sample pixels from the rendered puzzle.
  const seek = (ms: number) =>
    puzzle.evaluate(async (box, time) => {
      for (const animation of box.getAnimations({ subtree: true })) {
        animation.pause()
        animation.currentTime = time
      }
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      )
      const ctx = box.querySelector('canvas')!.getContext('2d')!
      const { data } = ctx.getImageData(0, 0, 320, 320)
      const palette = new Set<string>()
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 3] === 255) palette.add([data[i], data[i + 1], data[i + 2]].join(','))
      return [
        '55,123,255',
        '255,229,117',
        '255,70,104',
        '43,229,167',
        '255,136,58',
        '249,242,255',
      ].filter((color) => palette.has(color))
    }, ms)
  const solved = await seek(420)
  expect(solved).toEqual(['55,123,255', '255,229,117', '255,70,104'])
  const scrambled = await seek(2520)
  expect(scrambled.length).toBeGreaterThan(3)
  if (process.env.PW_CAPTURE)
    await page.screenshot({
      path: 'test-results/scrambled-' + test.info().project.name + '.png',
      scale: 'css',
    })
  expect(await seek(4930)).toEqual(solved)
  if (process.env.PW_CAPTURE)
    await page.screenshot({
      path: 'test-results/solved-' + test.info().project.name + '.png',
      scale: 'css',
    })
  await puzzle.evaluate((box) =>
    box
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName === 'reveal-puzzle')!
      .finish(),
  )
  await expect(puzzle).toHaveCount(0)
  await logo.click()
  await expect(page.locator('.progress-dots .lit')).toHaveCount(1)
  await page.getByRole('button', { name: 'Switch character' }).click()
  await expect(logo).toHaveCount(0)
})
