import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'

// Render a real document for search engines, slow connections and JS-disabled visitors.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
try {
  const { App } = await server.ssrLoadModule('/src/App.tsx')
  const markup = renderToString(createElement(App))
  const file = 'dist/index.html'
  const html = await readFile(file, 'utf8')
  if (!html.includes('<!--app-->')) throw Error('Missing prerender marker')
  await writeFile(
    file,
    html.replace('<!--app-->', () => markup),
  )
} finally {
  await server.close()
}
