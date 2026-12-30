import {
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhongMaterial,
  OrthographicCamera,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { approach, normalizedPointer, objects } from './math'

// The orthographic stage shares its 600-unit design grid with the CSS fallback.
function glyph(kind: 'code' | 'braces') {
  const paths: Shape[] = []
  function polygon(vertices: number[][]) {
    const p = new Shape()
    vertices.forEach(([x, y], i) => {
      if (i) p.lineTo(x, y)
      else p.moveTo(x, y)
    })
    p.closePath()
    paths.push(p)
  }
  for (const sign of [-1, 1]) {
    if (kind === 'code') {
      polygon([
        [sign * 23, 19],
        [sign * 40, 3],
        [sign * 40, -3],
        [sign * 23, -19],
        [sign * 18, -13],
        [sign * 32, 0],
        [sign * 18, 13],
      ])
    } else {
      const p = new Shape()
      p.moveTo(11 * sign, 31)
      p.bezierCurveTo(35 * sign, 31, 16 * sign, 5, 34 * sign, 4)
      p.lineTo(34 * sign, -4)
      p.bezierCurveTo(16 * sign, -5, 35 * sign, -31, 11 * sign, -31)
      p.lineTo(11 * sign, -23)
      p.bezierCurveTo(23 * sign, -23, 10 * sign, -5, 24 * sign, 0)
      p.bezierCurveTo(10 * sign, 5, 23 * sign, 23, 11 * sign, 23)
      p.closePath()
      paths.push(p)
    }
  }
  if (kind === 'code')
    polygon([
      [-12, -26],
      [-5, -26],
      [12, 26],
      [5, 26],
    ])
  const geometry = new ExtrudeGeometry(paths, {
    depth: 9,
    bevelSegments: 5,
    bevelSize: 1.75,
    bevelThickness: 2.4,
    curveSegments: 16,
  })
  geometry.center()
  return geometry
}

export function mount(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setClearColor(0, 0)
  const scene = new Scene()
  const camera = new OrthographicCamera(-300, 300, 300, -300, 1, 1000)
  camera.position.z = 500
  const master = new Group()
  const key = new DirectionalLight(0xffccff, 2.1)
  key.position.set(-2, 4, 3)
  const rim = new DirectionalLight(0x8651ff, 3.8)
  rim.position.set(1, -2, -1)
  const cursor = new PointLight(0xffcaf7, 49000, 465)
  scene.add(master, new AmbientLight(0xc3acff, 1.15), key, rim, cursor)
  const pieces = objects.map(({ kind, size }, index) => {
    const geometry = kind === 'cube' ? new RoundedBoxGeometry(size, size, size, 4, 3) : glyph(kind)
    const material = new MeshPhongMaterial({
      color: [0xa26bff, 0xae6aff, 0x7373ff, 0xd66afa][index],
      specular: 0xf5cfff,
      shininess: 27,
      emissive: [0x431192, 0x4c0db7, 0x3527c1, 0x7e177d][index],
    })
    const piece = new Mesh(geometry, material)
    if (kind !== 'cube') piece.scale.setScalar(size / 82)
    master.add(piece)
    return piece
  })

  // Small star field and a finite burst triggered by a character change.
  const count = 140
  const coords = new Float32Array(count * 3)
  const palette = new Float32Array(count * 3)
  const seeds = Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963
    const radius = 128 + ((i * 83) % 157)
    new Color([0xffc7ff, 0x9e99ff, 0xeb83fd][i % 3]).toArray(palette, i * 3)
    return { angle, radius }
  })
  const geometry = new BufferGeometry()
  const positions = new BufferAttribute(coords, 3)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', new BufferAttribute(palette, 3))
  const dustMaterial = new PointsMaterial({
    vertexColors: true,
    size: 1.95,
    transparent: true,
    opacity: 0.83,
    blending: AdditiveBlending,
    depthWrite: false,
  })
  const dust = new Points(geometry, dustMaterial)
  dust.frustumCulled = false
  master.add(dust)
  let target = { x: 0, y: 0 }
  let x = 0,
    y = 0,
    elapsed = 0,
    flash = 0,
    frame = 0,
    last = 0,
    visible = true,
    lost = false
  const move = (event: PointerEvent) => {
    target = normalizedPointer(event.clientX, event.clientY, canvas.getBoundingClientRect())
  }
  const reset = () => {
    target = { x: 0, y: 0 }
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < 1000 / 48) return
    const delta = Math.min((now - last) / 1000, 0.065)
    last = now
    elapsed += delta
    x = approach(x, target.x, delta)
    y = approach(y, target.y, delta)
    flash = Math.max(0, flash - delta * 1.35)
    cursor.position.set(x * 310, y * 310, 97)
    pieces.forEach((piece, i) => {
      const item = objects[i]
      // The secret puzzle temporarily takes the upper cube’s place.
      if (i === 1) piece.visible = !canvas.hasAttribute('data-puzzle')
      const t = elapsed * 0.82 + i * 1.6
      const hover = Math.max(0, 1 - Math.hypot(x * 300 - item.x, y * 300 - item.y) / 138)
      const isBox = item.kind === 'cube'
      piece.position.set(
        item.x + x * (11 + 3 * i) + Math.sin(t) * 5,
        item.y + y * 14 + Math.cos(t) * 8,
        5,
      )
      piece.rotation.set(
        (isBox ? 0.5 : 0.03) - y * 0.3 + Math.sin(t) * 0.12,
        (isBox ? 0.72 : 0.1) + x * 0.34 + Math.cos(t) * 0.22 + hover * 0.8 + flash * 6.28,
        item.tilt + Math.sin(t * 0.8) * 0.1,
      )
      piece.material.emissiveIntensity = 0.9 + hover * 0.6
    })
    seeds.forEach(({ angle, radius }, i) => {
      const spin = angle + elapsed * 0.037
      const r = radius + Math.sin(angle + elapsed * 0.6) * 6 + flash * (i % 4) * 19
      positions.setXYZ(
        i,
        Math.cos(spin) * r * (0.94 + 0.08 * Math.sin(i)) + x * 12,
        Math.sin(spin) * r * 0.9 + y * 8,
        0,
      )
    })
    positions.needsUpdate = true
    renderer.render(scene, camera)
    if (!canvas.hasAttribute('data-ready')) canvas.setAttribute('data-ready', 'true')
  }
  function schedule() {
    cancelAnimationFrame(frame)
    if (visible && !lost && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const size = Math.max(1, Math.min(1140, Math.round(canvas.clientWidth * window.devicePixelRatio)))
    renderer.setSize(size, size, false)
    dustMaterial.size = (1.95 * size) / 600
    schedule()
  }
  function onLost(event: Event) {
    event.preventDefault()
    lost = true
    canvas.removeAttribute('data-ready')
    schedule()
  }
  function onRestored() {
    lost = false
    resize()
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  intersection.observe(canvas)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  window.addEventListener('pointermove', move, { passive: true })
  document.addEventListener('pointerleave', reset)
  document.addEventListener('visibilitychange', schedule)
  resize()
  return {
    burst() {
      flash = 1
    },
    dispose() {
      intersection.disconnect()
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', reset)
      document.removeEventListener('visibilitychange', schedule)
      for (const obj of [...pieces, dust]) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
      renderer.dispose()
    },
  }
}
