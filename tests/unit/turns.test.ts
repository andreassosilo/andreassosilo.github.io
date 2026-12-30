import { expect, it } from 'vitest'
import { faces } from '../../src/scene/turns'

it('starts solved and returns to the same three complete faces after the fourth inverse turn', () => {
  const solved = faces(0)
  expect(solved).toHaveLength(27)
  for (const color of ['#ff4668', '#ffe575', '#377bff'])
    expect(solved.filter((f) => f.color === color)).toHaveLength(9)
  expect(new Set(faces(2550).map((f) => f.color)).size).toBeGreaterThan(3)
  const projected = (ms: number) =>
    faces(ms)
      .map((f) => [f.color, ...f.points.flatMap((p) => [p.x.toFixed(5), p.y.toFixed(5)])].join(' '))
      .sort()
  expect(projected(4650)).toEqual(projected(0))
})
it.each([680, 1140, 1600, 2060, 3000, 3500, 4000, 4440])(
  'keeps stickers rigid and inside the canvas at %d ms',
  (ms) => {
    const stickers = faces(ms)
    expect(stickers).toHaveLength(27)
    for (const { points } of stickers) {
      for (const [i, p] of points.entries()) {
        expect(p.distanceTo(points[(i + 1) % 4])).toBeCloseTo(1, 8)
        expect(Math.max(Math.abs(p.x), Math.abs(p.y)) * 60).toBeLessThan(160)
      }
    }
  },
)
