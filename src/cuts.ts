import type { P, V } from './game'

export const shapes = [
  'círculo',
  'triángulo',
  'rectángulo',
  'rombo',
  'trapecio',
  'pentágono',
  'hexágono',
] as const
export function outline({ shape, c, s }: V): P[] {
  let vertices: P[]
  switch (shape) {
    case 'triángulo':
      vertices = [
        [0, -1],
        [1, 0.85],
        [-1, 0.85],
      ]
      break
    case 'rectángulo':
      vertices = [
        [-1, -0.7],
        [1, -0.7],
        [1, 0.7],
        [-1, 0.7],
      ]
      break
    case 'rombo':
      vertices = [
        [0, -1],
        [0.8, 0],
        [0, 1],
        [-0.8, 0],
      ]
      break
    case 'trapecio':
      vertices = [
        [-0.48, -0.8],
        [0.48, -0.8],
        [1, 0.8],
        [-1, 0.8],
      ]
      break
    case 'pentágono':
    case 'hexágono': {
      const n = shape === 'pentágono' ? 5 : 6
      vertices = Array.from({ length: n }, (_, i) => [
        Math.sin((i * 2 * Math.PI) / n),
        -Math.cos((i * 2 * Math.PI) / n),
      ])
      break
    }
    default:
      return []
  }
  return vertices.map(([x, y]) => [c[0] + s * x, c[1] + s * y])
}

function area(points: P[]) {
  return (
    Math.abs(
      points.reduce((sum, [x, y], i) => {
        const [u, v] = points[(i + 1) % points.length]
        return sum + x * v - y * u
      }, 0),
    ) / 2
  )
}

// Clip the convex polygon against one side of the line, retaining both crossings.
function clip(points: P[], distance: (p: P) => number) {
  const half: P[] = [],
    crossings: P[] = []
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length],
      u = distance(a),
      v = distance(b)
    if (u <= 0) half.push(a)
    if (u <= 0 !== v <= 0) {
      const t = u / (u - v)
      const point: P = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
      half.push(point)
      crossings.push(point)
    }
  })
  return { area: area(half), crossings }
}
export function cutError(v: V, [a, b]: P[]) {
  if (!a || !b) return 1
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy)
  if (!length) return 1
  const distance = ([x, y]: P) => ((x - a[0]) * dy - (y - a[1]) * dx) / length
  const along = ([x, y]: P) => ((x - a[0]) * dx + (y - a[1]) * dy) / length
  const points = outline(v)
  if (!points.length) {
    const d = Math.abs(distance(v.c)) / v.s
    if (d >= 1) return 1
    const radius = v.s * Math.sqrt(1 - d * d)
    if (Math.min(along(v.c), length - along(v.c)) < radius - 0.01) return 1
    return (2 * (Math.asin(d) + d * Math.sqrt(1 - d * d))) / Math.PI
  }
  const split = clip(points, distance)
  if (
    split.crossings.length !== 2 ||
    split.crossings.some((p) => along(p) < -0.01 || along(p) > length + 0.01)
  )
    return 1
  return Math.abs((2 * split.area) / area(points) - 1)
}

// Translate a parallel line until its half-plane contains half the area.
export function bisector(v: V, [a, b]: P[]): P[] {
  const points = outline(v)
  if (!a || !b || !points.length) return []
  const dx = b[0] - a[0],
    dy = b[1] - a[1]
  if (!dx && !dy) return []
  const projection = ([x, y]: P) => x * dy - y * dx
  const values = points.map(projection),
    target = area(points) / 2
  let lo = Math.min(...values),
    hi = Math.max(...values)
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (clip(points, (p) => projection(p) - mid).area < target) lo = mid
    else hi = mid
  }
  return clip(points, (p) => projection(p) - (lo + hi) / 2).crossings
}
