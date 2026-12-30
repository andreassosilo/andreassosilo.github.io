import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { shouldUpdate } from './node-lts.mjs'

const pin = readFileSync('.nvmrc', 'utf8').trim()
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')).packages

test('local and CI verification run on the pinned LTS', () => {
  assert.equal(process.versions.node, pin, 'Run nvm install in the project root')
  assert.ok(process.release.lts)
  assert.equal(pkg.engines.node, pin)
  assert.equal(lock[''].engines.node, pin)
  assert.ok(readFileSync('README.md', 'utf8').includes(`Node.js ${pin} LTS`))
})

test('Node declarations match the runtime major and the lockfile', () => {
  const types = pkg.devDependencies['@types/node']
  assert.equal(types.split('.')[0], pin.split('.')[0])
  assert.equal(lock[''].devDependencies['@types/node'], types)
  assert.equal(lock['node_modules/@types/node'].version, types)
})

test('new LTS patch, minor and major versions are eligible', () => {
  for (const version of ['26.9.10', '26.10.0', '27.0.0']) {
    assert.equal(shouldUpdate('26.9.9', version, 'Example'), true)
  }
})

test('Current and prerelease builds cannot trigger updates', () => {
  for (const flag of [false, undefined, '']) {
    assert.equal(shouldUpdate('26.9.9', '28.0.0', flag), false)
  }
  assert.throws(() => shouldUpdate('26.9.9', '28.0.0-rc.1', 'Example'), /Invalid stable/)
})

test('same and older LTS releases do not trigger dependency changes', () => {
  for (const version of ['26.9.9', '26.9.8', '26.8.11', '24.23.1']) {
    assert.equal(shouldUpdate('26.9.9', version, 'Example'), false)
  }
})
