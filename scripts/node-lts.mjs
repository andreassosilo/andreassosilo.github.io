import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs'

function parts(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`Invalid stable version: ${version}`)
  return version.split('.').map(Number)
}

// Use the LTS codename from the running binary. A major version alone cannot distinguish Current from LTS.
export function shouldUpdate(pin, candidate, lts) {
  if (typeof lts !== 'string' || !lts.trim()) return false
  const current = parts(pin)
  const next = parts(candidate)
  const index = next.findIndex((value, i) => value !== current[i])
  return index !== -1 && next[index] > current[index]
}

function prepare() {
  const pin = readFileSync('.nvmrc', 'utf8').trim()
  const candidate = process.versions.node
  const upgrade = shouldUpdate(pin, candidate, process.release.lts)
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `upgrade=${upgrade}\n`)
  if (!upgrade) {
    console.log(`No newer LTS detected. Keeping Node.js ${pin}.`)
    return
  }

  const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
  const readme = readFileSync('README.md', 'utf8')
  const label = `Node.js ${pin} LTS`
  if (manifest.engines.node !== pin || !readme.includes(label)) throw new Error('Node pins disagree')
  console.log(`Preparing Node.js ${pin} → ${candidate} (${process.release.lts})`)
  manifest.engines.node = candidate
  writeFileSync('.nvmrc', candidate + '\n')
  writeFileSync('package.json', JSON.stringify(manifest, null, 2) + '\n')
  writeFileSync('README.md', readme.replace(label, `Node.js ${candidate} LTS`))
  execFileSync(
    'npm',
    [
      'install',
      '--package-lock-only',
      '--ignore-scripts',
      '--no-fund',
      '--no-audit',
      '--save-dev',
      '--save-exact',
      `@types/node@${parts(candidate)[0]}`,
    ],
    { stdio: 'inherit' },
  )
}

if (import.meta.main) prepare()
