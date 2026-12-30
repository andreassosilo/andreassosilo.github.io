import { Matrix4, Vector3 } from 'three'

// Orthographic projection keeps all six colours visible on browsers without
// GPU compositing. Each sticker belongs to a physical layer of the puzzle.
const right = new Vector3(1, 0, 0)
const up = new Vector3(0, 1, 0)
const front = new Vector3(0, 0, 1)
const moves = [right, up, front, up]
const stickers = ['#ff4668', '#ff883a', '#ffe575', '#f9f2ff', '#377bff', '#2be5a7'].flatMap(
  (color, i) => {
    const axis = Math.floor(i / 2)
    const normal = [right, up, front][axis].clone().multiplyScalar(i % 2 ? -1 : 1)
    const u = [up, front, right][axis]
    const v = normal.clone().cross(u)
    return Array.from({ length: 9 }, (_, j) => {
      const centre = normal
        .clone()
        .multiplyScalar(1.5)
        .addScaledVector(u, (j % 3) - 1)
        .addScaledVector(v, Math.floor(j / 3) - 1)
      const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([x, y]) =>
        centre
          .clone()
          .addScaledVector(u, x / 2)
          .addScaledVector(v, y / 2),
      )
      return { normal, centre, corners, color }
    })
  },
)

const ease = (n: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, n)))) / 2

export function faces(ms: number) {
  // Reverse the same sequence after the half-second hold. The camera makes
  // one full orbit, arriving back at its starting point before the sparkle.
  const progress = (Math.min(ms, 5100 - ms) - 450) / 460
  const orbit = ease((ms - 450) / 4200)
  const view = new Matrix4()
    .makeRotationX(0.44 - 0.15 * Math.sin(orbit * Math.PI))
    .multiply(new Matrix4().makeRotationY((orbit * 2 - 35 / 180) * Math.PI))
  const turns = moves.map((axis, i) =>
    new Matrix4().makeRotationAxis(axis, (((i === 3 ? -1 : 1) * Math.PI) / 2) * ease(progress - i)),
  )
  return stickers
    .flatMap(({ centre, normal, corners, color }) => {
      const location = centre.clone()
      const pose = new Matrix4()
      for (let i = 0; i < moves.length; i++) {
        if (location.dot(moves[i]) > 0.5) {
          location.applyMatrix4(turns[i])
          pose.premultiply(turns[i])
        }
      }
      pose.premultiply(view)
      if (normal.clone().applyMatrix4(pose).z <= 0) return []
      return [
        {
          color,
          depth: location.applyMatrix4(view).z,
          points: corners.map((p) => p.clone().applyMatrix4(pose)),
        },
      ]
    })
    .sort((a, b) => a.depth - b.depth)
}

export function paint(ctx: CanvasRenderingContext2D, ms: number) {
  ctx.setTransform(60, 0, 0, -60, 160, 160)
  ctx.clearRect(-3, -3, 6, 6)
  ctx.strokeStyle = ctx.fillStyle = '#160d36'
  ctx.beginPath()
  ctx.arc(0, 0, 1.46, 0, 2 * Math.PI)
  ctx.fill()
  ctx.lineWidth = 0.085
  ctx.lineJoin = 'round'
  for (const { color, points } of faces(ms)) {
    ctx.beginPath()
    for (const point of points) ctx.lineTo(point.x, point.y)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.stroke()
  }
}
