export type Point = { x: number; y: number }
const limit = (n: number) => Math.min(1, Math.max(-1, n))
export function normalizedPointer(
  clientX: number,
  clientY: number,
  bounds: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
): Point {
  if (!bounds.width || !bounds.height) return { x: 0, y: 0 }
  return {
    x: limit(((clientX - bounds.left) / bounds.width) * 2 - 1),
    y: limit(1 - ((clientY - bounds.top) / bounds.height) * 2),
  }
}
export function approach(now: number, target: number, dt: number) {
  return now + (target - now) * (1 - Math.exp(-9 * dt))
}
export const objects = [
  { x: -194, y: 138, size: 74, tilt: 0.31, kind: 'code' },
  { x: 187, y: 173, size: 48, tilt: -0.17, kind: 'cube' },
  { x: -207, y: -74, size: 36, tilt: 0.17, kind: 'cube' },
  { x: 201, y: -46, size: 66, tilt: -0.26, kind: 'braces' },
] as const
