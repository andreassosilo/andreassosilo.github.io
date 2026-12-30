import { describe, it, expect, vi } from 'vitest'
import {
  activeSection,
  berlinTime,
  characters,
  nextCharacter,
  readMotion,
  saveMotion,
  sections,
} from '../../src/model'
import { approach, normalizedPointer, objects } from '../../src/scene/math'
import { mockMotion } from '../setup'
describe('Berlin time', () => {
  it.each([
    ['2027-01-03T08:03:00Z', '09:03'],
    ['2027-06-02T09:00:00Z', '11:00'],
    ['2026-12-31T23:00:00Z', '00:00'],
    ['2026-03-29T00:59:00Z', '01:59'],
    ['2026-03-29T01:00:00Z', '03:00'],
  ])('converts %s to local time %s', (utc, time) => expect(berlinTime(new Date(utc))).toBe(time))
})
describe('motion preferences', () => {
  it('respects the operating system even if the last session had motion', () => {
    saveMotion(true)
    expect(readMotion()).toBe(false)
  })
  it('enables motion when the visitor allows it', () => {
    mockMotion()
    expect(readMotion()).toBe(true)
    saveMotion(false)
    expect(readMotion()).toBe(false)
    saveMotion(true)
    expect(readMotion()).toBe(true)
  })
  it('handles blocked browser storage', () => {
    mockMotion()
    const blocked = () => {
      throw new DOMException('Denied', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    expect(() => saveMotion(false)).not.toThrow()
    expect(readMotion()).toBe(true)
  })
})
describe('navigation', () => {
  it.each([
    [[0, 700, 1400], false, 'Home'],
    [[-620, 80, 900], false, 'Projects'],
    [[-1110, -430, 224, 880], false, 'About'],
    [[-1200, -620, 140], true, 'Contact'],
    [[], false, 'Home'],
  ] as const)('identifies active section for %j', (tops, atEnd, name) =>
    expect(activeSection([...tops], 700, atEnd)).toBe(name),
  )
  it('keeps fragment names unique', () => expect(new Set(sections).size).toBe(sections.length))
  it('wraps once through all mascots', () => {
    let index = 0
    const seen = new Set<string>()
    for (const character of characters) {
      expect(characters[index]).toEqual(character)
      seen.add(character.name)
      index = nextCharacter(index)
    }
    expect(index).toBe(0)
    expect(seen.size).toBe(3)
  })
})
describe('3D stage math', () => {
  const box = { left: 10, top: 20, width: 200, height: 100 }
  it.each([
    [10, 20, -1, 1],
    [110, 70, 0, 0],
    [210, 120, 1, -1],
    [-300, 800, -1, -1],
    [160, 95, 0.5, -0.5],
  ])('maps %s, %s into the stage', (cx, cy, x, y) => {
    expect(normalizedPointer(cx, cy, box)).toEqual({ x, y })
  })
  it('handles collapsed canvas', () => {
    expect(normalizedPointer(10, 10, { ...box, width: 0 })).toEqual({ x: 0, y: 0 })
    expect(normalizedPointer(10, 10, { ...box, height: 0 })).toEqual({ x: 0, y: 0 })
  })
  it('makes damping independent of frame rate', () => {
    expect(approach(approach(0, 1, 1 / 60), 1, 1 / 60)).toBeCloseTo(approach(0, 1, 1 / 30), 10)
    expect(approach(1, 0, 0)).toBe(1)
  })
  it('keeps all decorations inside the design grid', () => {
    for (const { x, y, size } of objects)
      expect(Math.max(Math.abs(x), Math.abs(y)) + size).toBeLessThan(300)
  })
})
