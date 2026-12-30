import { test, expect } from './fixtures'

test('home, project deep link and return to top', async ({ page }) => {
  await page.goto('/')
  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toHaveAccessibleName('Andreas Sosilo')
  await expect(page.getByText('Fullstack Engineer', { exact: true })).toBeVisible()
  await expect(page).toHaveTitle('Andreas Sosilo · Fullstack Engineer')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', await page.title())
  await expect(page.locator('#about')).toContainText('fullstack engineer in Berlin')
  await page.getByRole('link', { name: 'View projects' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
  await page.getByRole('link', { name: 'Back to top' }).click()
  await expect(title).toBeInViewport()
})

test('global navigation honors keyboard dismissal and the selected section', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  if (isMobile) {
    const open = page.getByRole('button', { name: 'Open navigation' })
    await open.click()
    await expect(nav).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(nav).toBeHidden()
    await expect(open).toBeFocused()
    await open.click()
  }
  await nav.getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/#about$/)
  await expect(page.getByRole('heading', { name: 'About me' })).toBeInViewport()
  if (isMobile) await expect(nav).toBeHidden()
  else
    await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'location')
  await page.getByRole('link', { name: 'Let’s talk' }).click()
  await expect(page.getByRole('heading', { name: 'Let’s talk.' })).toBeInViewport()
})

test('an accessible control cycles through three distinct illustrations', async ({ page }) => {
  await page.goto('/')
  const control = page.getByRole('button', { name: 'Switch character' })
  for (const name of ['Byron', 'Shelley', 'Andreas']) {
    await control.click()
    const illustration = page.getByRole('img', { name: new RegExp('^' + name) })
    await expect(illustration).toBeVisible()
    await expect
      .poll(() => illustration.evaluate((node) => (node as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0)
  }
})

test('each project reveals its own testing approach', async ({ page }) => {
  await page.goto('/#projects')
  const cards = page.getByRole('article')
  await expect(cards).toHaveCount(3)
  for (const [index, sample] of ['failing trace', 'invalid input', 'synthetic documents'].entries()) {
    const card = cards.nth(index)
    const trigger = card.locator('summary')
    const detail = card.getByText(sample, { exact: false })
    await expect(detail).toBeHidden()
    await trigger.click()
    await expect(detail).toBeVisible()
    await trigger.click()
    await expect(detail).toBeHidden()
  }
})

test('profile topics and contact destinations', async ({ page }) => {
  await page.goto('/#about')
  for (const [label, result] of [
    [
      'Education',
      'After completing a coding bootcamp, I transitioned into a career as a Fullstack TypeScript Developer.',
    ],
    ['Off the clock', 'Speedcubing'],
    ['Engineering', 'TypeScript, React & Next.js'],
  ]) {
    const button = page.getByRole('button', { name: label })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText(result, { exact: false })).toBeVisible()
  }
  for (const group of ['Node.js & Express.js', 'PostgreSQL & MongoDB', 'Jenkins & GitHub Actions']) {
    await expect(page.locator('#topic')).toContainText(group)
  }
  for (const [platform, destination] of [
    ['GitHub', 'https://github.com/andreassosilo'],
    ['LinkedIn', 'https://www.linkedin.com/in/andreassosilo/'],
  ]) {
    const anchors = page.getByRole('link', { name: platform, exact: true })
    await expect(anchors).toHaveCount(2)
    for (const a of await anchors.all()) {
      await expect(a).toHaveAttribute('href', destination)
      await expect(a).toHaveAttribute('rel', 'noopener noreferrer')
    }
  }
})

test('play five rounds, show the result and reset without reloading', async ({ page }) => {
  await page.goto('/#playground')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const answers = ['Bug', 'Pass', 'Bug', 'Pass', 'Bug']
  for (const [i, label] of answers.entries()) {
    await expect(page.getByText(`Test ${i + 1} of 5`)).toBeVisible()
    await button(label).click()
    await expect(page.getByRole('status')).toContainText('Correct!')
    await expect(button(label)).toHaveCount(0)
    if (i < 4) await button('Next test').click()
  }
  await expect(page.getByRole('status')).toContainText('Final score 5 / 5')
  await button('Play again').click()
  await expect(page.getByText('Score 0 / 5')).toBeVisible()
  await button('Pass').click()
  await expect(page.getByRole('status')).toContainText('That’s a bug.')
})

test('no third-party requests, broken asset loads or missing fonts', async ({ page, baseURL }) => {
  const issues: string[] = []
  page.on('response', (resp) => {
    if (!resp.url().startsWith(baseURL + '/') || resp.status() >= 400) issues.push(resp.url())
  })
  page.on('requestfailed', (r) => issues.push(r.url()))
  await page.goto('/')
  await page.getByRole('link', { name: 'Let’s talk' }).click()
  const missing = await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((image) => {
        image.loading = 'eager'
        return image.decode()
      }),
    )
    return [...document.fonts].filter((font) => font.status === 'error').map((font) => font.family)
  })
  expect(missing).toEqual([])
  expect(issues).toEqual([])
})

test('static 404 links back to a real page', async ({ page }) => {
  await page.goto('/404.html')
  await expect(page.getByRole('heading', { name: /Page not found/ })).toBeVisible()
  await page.getByRole('link', { name: 'Back home' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Andreas Sosilo')
})

test('public code links open safely and the personal knowledge base stays private', async ({
  page,
}) => {
  await page.goto('/#projects')
  const cards = page.getByRole('article')
  for (const [i, repo] of ['playwright-lab', 'api-quality-engineering-portfolio'].entries()) {
    const card = cards.nth(i)
    await card.locator('summary').click()
    const source = card.getByRole('link', { name: /source/ })
    await expect(source).toBeVisible()
    await expect(source).toHaveAttribute('href', 'https://github.com/sparkcubelabs/' + repo)
    await expect(source).toHaveAttribute('target', '_blank')
    await expect(source).toHaveAttribute('rel', 'noopener noreferrer')
  }
  await expect(cards.last().locator('a')).toHaveCount(0)
})

test('old portfolio bookmarks land on the corresponding section', async ({ page }) => {
  for (const [hash, heading] of [
    ['aboutme', 'About me'],
    ['contactme', 'Let’s talk.'],
    ['myskills', 'About me'],
  ]) {
    await page.goto('/#' + hash)
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeInViewport()
  }
})
