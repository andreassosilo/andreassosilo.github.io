import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { strict as assert } from 'node:assert'
import { JSDOM } from 'jsdom'
const read = (name) => readFileSync('dist/' + name)
const doc = new JSDOM(read('index.html').toString('utf8')).window.document
assert.equal(doc.documentElement.lang, 'en')
assert.equal(doc.querySelectorAll('h1').length, 1)
assert.ok(doc.querySelector('h1').textContent.includes('Andreas'))
assert.equal(doc.querySelectorAll('article').length, 3)
const site = 'https://andreassosilo.dev/'
assert.equal(doc.querySelector('[rel="canonical"]').href, site)
assert.equal(doc.querySelector('[property="og:url"]').content, site)
assert.ok(
  read('sitemap.xml')
    .toString()
    .includes('<loc>' + site + '</loc>'),
)
assert.ok(
  read('robots.txt')
    .toString()
    .includes(site + 'sitemap.xml'),
)
assert.ok(read('404.html').toString().includes('href="/"'))
assert.ok(read('social.jpg').length > 1000)
const ids = [...doc.querySelectorAll('[id]')].map((e) => e.id)
assert.equal(new Set(ids).size, ids.length, 'Duplicate HTML IDs')
for (const a of doc.links) {
  const href = a.getAttribute('href')
  if (href.startsWith('#')) assert.ok(ids.includes(href.slice(1)), 'Broken target ' + href)
  else {
    assert.ok(
      [
        'https://github.com/andreassosilo',
        'https://www.linkedin.com/in/andreassosilo/',
        'https://github.com/sparkcubelabs/playwright-lab',
        'https://github.com/sparkcubelabs/api-quality-engineering-portfolio',
      ].includes(href),
      'Unapproved external link ' + href,
    )
    assert.ok(a.relList.contains('noopener') && a.relList.contains('noreferrer'))
  }
}
for (const el of doc.querySelectorAll(
  'script[src],img[src],link[rel="stylesheet"],link[rel="preload"],link[rel="icon"]',
)) {
  const src = el.getAttribute('src') || el.getAttribute('href')
  assert.ok(
    src.startsWith('/') && !src.startsWith('//') && read(src.slice(1)).length > 0,
    'Expected local asset ' + src,
  )
}
for (const el of doc.images)
  assert.ok(el.hasAttribute('alt') && el.width && el.height, 'Missing image dimensions or alt')
let size = 0,
  main = 0,
  js = 0
for (const name of readdirSync('dist', { recursive: true })) {
  const stat = lstatSync('dist/' + name)
  assert.ok(
    !stat.isSymbolicLink() && !/\.(?:map|pem|ts|tsx|env|zip|pdf)$/i.test(name),
    'Unexpected build entry ' + name,
  )
  if (stat.isDirectory()) continue
  size += stat.size
  if (name.endsWith('.js')) {
    const compressed = gzipSync(read(name)).length
    js += compressed
    if (doc.querySelector('script[src="/' + name + '"]')) main += compressed
  }
  if (name.endsWith('.css')) {
    for (const [, path] of read(name)
      .toString()
      .matchAll(/url\(["']?(\/[^)"']+)/g))
      assert.ok(read(path.slice(1)).length > 0)
  }
}
assert.ok(main > 0 && main <= 110 * 1024, 'Initial JS must be at most 110 KiB gzip')
assert.ok(js <= 280 * 1024, 'Total JS must be at most 280 KiB gzip')
assert.ok(size <= 2.4 * 1024 * 1024, 'Total deployment must fit in 2.4 MiB')
console.log(
  `Verified static HTML, links, metadata and local assets. ${main} B initial JS gzip, ${js} B all JS gzip, ${size} B on disk.`,
)
