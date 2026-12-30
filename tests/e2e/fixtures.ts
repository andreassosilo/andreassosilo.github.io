import { test as base, expect } from '@playwright/test'
import { resolve, sep } from 'node:path'
import { existsSync } from 'node:fs'

// Optional network-free mode exercises the exact built files in isolated runners.
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    if (process.env.PW_OFFLINE === '1') {
      await page.context().route('**/*', async (route) => {
        const url = new URL(route.request().url())
        const file = resolve('dist', url.pathname === '/' ? 'index.html' : url.pathname.slice(1))
        if (url.origin !== baseURL || !file.startsWith(resolve('dist') + sep) || !existsSync(file)) {
          errors.push('Unexpected request ' + url)
          await route.abort()
          return
        }
        await route.fulfill({ path: file })
      })
    }
    await use(page)
    expect(errors, 'Unexpected browser errors').toEqual([])
  },
})
export { expect }
