import { shapes, cutError } from './cuts'
export type P = [number, number]
export type Answer = { p: P[]; a: number[] }
export const cats = [
  'Geometría',
  'Tiempo y ritmo',
  'Estimación visual',
  'Destreza',
]
export const levels = ['Fácil', 'Normal', 'Difícil']
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const clamp = (n: number, max = 320, min = 0) =>
  Math.max(min, Math.min(max, n))
export const avg = (a: number[]) =>
  a.reduce((x, y) => x + y, 0) / (a.length || 1)
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const polar = (c: P, r: number, d: number): P => [
  c[0] + r * Math.sin((d * Math.PI) / 180),
  c[1] - r * Math.cos((d * Math.PI) / 180),
]
export const angle = (p: P, c: P) =>
  ((Math.atan2(p[0] - c[0], c[1] - p[1]) * 180) / Math.PI + 360) % 360
export const delta = (x: number, y: number) =>
  Math.abs(((((x - y) % 360) + 540) % 360) - 180)
export function variant(id: number, seed: number, l: number) {
  const r = random(seed),
    int = (a: number, b: number) => Math.floor(r() * (b - a + 1)) + a
  const c: P = [int(113, 207), int(113, 207)],
    s = int(62, 95),
    x = int(20, 50),
    w = 320 - 2 * x,
    y = int(125, 195)
  const goal =
    (
      {
        8: int(90, 224),
        9: int(1, 35) * 10,
        11: int(45, 75) * 100,
        12: int(10, 38) * 100,
        13: int(9, 28) * 100,
        14: int(1500, 3000),
        16: int(45, 85) * 10,
        17: int(13, 87),
        18: int(32, 64),
        19: int(20, 87),
        20: int(10, 24 + l * 10),
        21: int(55, 210),
        27: int(70, 250),
      } as Record<number, number>
    )[id] ?? s
  const dots: P[] = []
  if (id === 20)
    while (dots.length < goal) {
      const b: P = [int(24, 296), int(30, 290)]
      if (dots.every((d) => dist(d, b) > 21)) dots.push(b)
    }
  const path: P[] = Array.from({ length: 101 }, (_, i) => [
    30 + 2.6 * i,
    160 + s * 0.8 * Math.sin(i * 0.02 * Math.PI + x),
  ])
  const mirror: P[] = Array.from({ length: 6 }, (_, i) => [
    int(190, 282),
    50 + i * 44,
  ])
  const rgb = [int(10, 245), int(10, 245), int(10, 245)]
  const start: P = [int(50, 85), int(225, 266)]
  if (id === 30 || id === 25) {
    c[0] = int(145, 246)
    c[1] = int(74, 164)
  }
  if (id === 23) {
    c[0] = int(30, 290)
    c[1] = int(30, 290)
  }
  return {
    id,
    seed,
    shape: id === 1 ? shapes[seed % shapes.length] : undefined,
    l,
    c,
    s,
    x,
    w,
    y,
    goal,
    dots,
    path,
    mirror,
    rgb,
    start,
    tilt: int(9, 29) * (r() < 0.5 ? -1 : 1),
    speed: ((0.8 + l * 0.2) * int(90, 120)) / 100,
  }
}
export type V = ReturnType<typeof variant>
export const moving = (v: V, t: number) =>
  v.id === 27
    ? 160 - 134 * Math.cos((t * v.speed) / 490)
    : 255 - 194 * Math.abs(Math.sin((t * v.speed) / 700))
export const hands = (v: V, t: number) => [
  (t * 90) / v.goal,
  180 - (t * 90) / v.goal,
]
export function ideal(v: V): Answer {
  const { id, c, s, x, y, w, goal: g } = v
  let p: P[] = [c],
    a = [g]
  switch (id) {
    case 1:
      p = [
        [c[0], c[1] - s],
        [c[0], c[1] + s],
      ]
      break
    case 2:
      p = Array.from({ length: 101 }, (_, i) => polar(c, s, i * 3.6))
      break
    case 4:
      a = [x + w / 3, x + (2 * w) / 3]
      break
    case 5:
      p = [
        [x, y],
        [x + w, y],
      ]
      break
    case 6:
      p = [
        [y, x],
        [y, x + w],
      ]
      break
    case 7:
      p = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ].map(([i, j]) => [c[0] + i * s, c[1] + j * s])
      break
    case 8:
      p = [
        [40, 210],
        [40 + g, 210],
      ]
      break
    case 10:
      p = v.mirror
      break
    case 15:
      a = [0, 500, 1000, 1500, 2000]
      break
    case 16:
      a = [4 * g, 5 * g, 6 * g, 7 * g]
      break
    case 22:
      a = v.rgb
      break
    case 24:
      p = [polar(c, s, 0), polar(c, s, 120), polar(c, s, 240)]
      break
    case 26:
      a = [0]
      break
    case 28:
      p = v.path
      break
    case 29:
      a = [61]
      break
  }
  return { p, a }
}
export function initial(v: V): Answer {
  switch (v.id) {
    case 4:
      return { p: [], a: [v.x + 30, v.x + v.w - 30] }
    case 24:
      return {
        a: [],
        p: [
          [55, v.y],
          [260, 75],
          [220, 255],
        ],
      }
    case 25:
    case 30:
      return { p: [v.start], a: [] }
    case 22:
      return { p: [], a: [128, 128, 128] }
    case 26:
      return { p: [], a: [v.tilt] }
    case 18:
      return { p: [], a: [14] }
    case 21:
      return { p: [], a: [20] }
    default:
      return { p: [], a: [] }
  }
}
function samples(p: P[]) {
  return p.flatMap((b, i) => {
    if (!i) return [b]
    const a = p[i - 1],
      n = Math.ceil(dist(a, b) / 3)
    return Array.from({ length: n }, (_, j): P => [
      a[0] + ((b[0] - a[0]) * (j + 1)) / n,
      a[1] + ((b[1] - a[1]) * (j + 1)) / n,
    ])
  })
}
function trace(p: P[], q: P[], margin = 0) {
  if (
    p.length < 2 ||
    p.slice(1).reduce((total, pt, i) => total + dist(pt, p[i]), 0) > 1800
  )
    return 2
  const a = samples(p),
    b = samples(q)
  const errors = (u: P[], v: P[]) =>
    u.map((z) => Math.max(0, Math.min(...v.map((t) => dist(z, t))) - margin))
  const e = errors(a, b),
    f = errors(b, a)
  const len = (u: P[]) =>
    u.slice(1).reduce((sum, t, i) => sum + dist(t, u[i]), 0)
  return (
    (avg(e) +
      avg(f) +
      0.4 * Math.max(...e, ...f) +
      Math.abs(len(p) - len(q)) * 0.028) /
    48
  )
}
type ErrorFn = (v: V, b: Answer, q: Answer) => number
const abs = Math.abs
const point: ErrorFn = (v, b) => dist(v.c, b.p[0]) / 90
const relative: ErrorFn = (v, b) => abs(v.goal - b.a[0]) / v.goal
const stroke: ErrorFn = (_, b, q) => trace(b.p, q.p)
const percent: ErrorFn = (v, b) => abs(v.goal - b.a[0]) / 50
const timed: ErrorFn = (v, b) => abs(v.goal - b.a[0]) / (350 + v.goal * 0.25)
type Definition = {
  id: number
  name: string
  cat: number
  prompt: string
  error: ErrorFn
  live?: boolean
  manual?: boolean
  traceDemo?: boolean
}
const definitions: Definition[] = [
  {
    id: 1,
    name: 'Dos mitades',
    cat: 0,
    prompt: 'Divide la figura en dos áreas iguales',
    error: (v, { p }) => cutError(v, p),
    traceDemo: true,
  },
  {
    id: 2,
    name: 'Círculo perfecto',
    cat: 0,
    prompt: 'Traza el círculo pasando por los cuatro puntos',
    error: stroke,
    traceDemo: true,
  },
  {
    id: 3,
    name: 'Centro exacto',
    cat: 0,
    prompt: 'Toca el centro de la figura',
    error: point,
  },
  {
    id: 4,
    name: 'En tercios',
    cat: 0,
    prompt: 'Arrastra las marcas para formar tres partes iguales',
    error: (v, b, q) =>
      (Math.max(...q.a.map((x, i) => abs(x - b.a[i]))) * 3) / v.w,
    manual: true,
  },
  {
    id: 5,
    name: 'Horizontal',
    cat: 0,
    prompt: 'Une los puntos con una horizontal',
    error: stroke,
    traceDemo: true,
  },
  {
    id: 6,
    name: 'Vertical',
    cat: 0,
    prompt: 'Une los puntos con una vertical',
    error: stroke,
    traceDemo: true,
  },
  {
    id: 7,
    name: 'Cuadrado perfecto',
    cat: 0,
    prompt: 'Dibuja el cuadrado por sus cuatro vértices',
    error: stroke,
    traceDemo: true,
  },
  {
    id: 8,
    name: 'Misma longitud',
    cat: 0,
    prompt: 'Traza desde el punto una línea igual de larga',
    error: (v, b) => abs(dist(b.p[0], b.p.at(-1)!) - v.goal) / v.goal,
    traceDemo: true,
  },
  {
    id: 9,
    name: 'Ángulo exacto',
    cat: 0,
    prompt: 'Gira la aguja a #° desde arriba ↻',
    error: (v, b) => delta(v.goal, b.a[0]) / 90,
    manual: true,
  },
  {
    id: 10,
    name: 'Simetría',
    cat: 0,
    prompt: 'Dibuja el reflejo al otro lado del eje',
    error: stroke,
    traceDemo: true,
  },
  {
    id: 11,
    name: 'Cuenta atrás',
    cat: 1,
    prompt: 'Toca al llegar a cero',
    error: timed,
    live: true,
  },
  {
    id: 12,
    name: 'Pulso sostenido',
    cat: 1,
    prompt: 'Mantén pulsado durante # s',
    error: timed,
  },
  {
    id: 13,
    name: 'Eco temporal',
    cat: 1,
    prompt: 'Mantén pulsado lo que duró el destello',
    error: timed,
    live: true,
  },
  {
    id: 14,
    name: 'Agujas',
    cat: 1,
    prompt: 'Toca cuando coincidan las agujas',
    error: (v, b) => delta(...(hands(v, b.a[0]) as P)) / 100,
    live: true,
  },
  {
    id: 15,
    name: 'Cinco toques',
    cat: 1,
    prompt: 'Da cinco toques a intervalos iguales',
    error: (_, { a }) => {
      const d = a.slice(1).map((t, i) => t - a[i]),
        m = avg(d)
      return m < 100 ? 1 : Math.sqrt(avg(d.map((x) => (x / m - 1) ** 2))) * 2
    },
  },
  {
    id: 16,
    name: 'Metrónomo',
    cat: 1,
    prompt: 'Sigue el ritmo con cuatro toques',
    error: (v, b, q) => (avg(q.a.map((x, i) => abs(x - b.a[i]))) / v.goal) * 2,
    live: true,
  },
  {
    id: 17,
    name: 'Porcentaje',
    cat: 2,
    prompt: 'Marca el # % de la barra',
    error: percent,
    manual: true,
  },
  {
    id: 18,
    name: 'Círculos gemelos',
    cat: 2,
    prompt: 'Ajusta el círculo derecho al izquierdo',
    error: relative,
    manual: true,
  },
  {
    id: 19,
    name: 'El vaso',
    cat: 2,
    prompt: 'Llena el vaso al # %',
    error: percent,
    manual: true,
  },
  {
    id: 20,
    name: 'Cuenta los puntos',
    cat: 2,
    prompt: '¿Cuántos puntos hay?',
    error: relative,
  },
  {
    id: 21,
    name: 'Brillo',
    cat: 2,
    prompt: 'Iguala el brillo de ambos discos',
    error: (v, b) => abs(v.goal - b.a[0]) / 200,
    manual: true,
  },
  {
    id: 22,
    name: 'Mezcla RGB',
    cat: 2,
    prompt: 'Reproduce el color izquierdo con las barras',
    error: (v, b) => Math.hypot(...v.rgb.map((x, i) => x - b.a[i])) / 300,
    manual: true,
  },
  {
    id: 23,
    name: 'Memoria visual',
    cat: 2,
    prompt: 'Toca donde estaba el punto',
    error: point,
    live: true,
  },
  {
    id: 24,
    name: 'Equidistancia',
    cat: 2,
    prompt: 'Coloca los tres puntos a igual distancia entre sí',
    error: (_, { p }) => {
      const d = p.map((t, i) => dist(t, p[(i + 1) % 3]))
      return Math.min(...d) < 40
        ? 1
        : (Math.max(...d) - Math.min(...d)) / avg(d)
    },
    manual: true,
  },
  {
    id: 25,
    name: 'Encaje',
    cat: 3,
    prompt: 'Centra el disco dentro del aro',
    error: point,
    manual: true,
  },
  {
    id: 26,
    name: 'Cuadro recto',
    cat: 3,
    prompt: 'Gira el cuadro hasta nivelarlo',
    error: (_, b) => abs(b.a[0]) / 35,
    manual: true,
  },
  {
    id: 27,
    name: 'En la marca',
    cat: 3,
    prompt: 'Toca cuando la barra llegue a la marca',
    error: (v, b) => abs(v.goal - b.a[0]) / 145,
    live: true,
  },
  {
    id: 28,
    name: 'El camino',
    cat: 3,
    prompt: 'Recorre la pista de izquierda a derecha',
    error: (v, b, q) =>
      trace(b.p, q.p, 12 - v.l * 3) +
      Math.max(
        0,
        dist(b.p[0], q.p[0]) - 15,
        dist(b.p.at(-1)!, q.p.at(-1)!) - 15,
      ) /
        100,
    traceDemo: true,
  },
  {
    id: 29,
    name: 'En la cima',
    cat: 3,
    prompt: 'Toca en el punto más alto',
    error: (_, b) => abs(b.a[0] - 61) / 194,
    live: true,
  },
  {
    id: 30,
    name: 'Silueta',
    cat: 3,
    prompt: 'Arrastra la figura sobre su contorno',
    error: point,
    manual: true,
  },
]
export const games = definitions.map(
  ({
    id,
    name,
    cat,
    prompt,
    error,
    live = false,
    manual = false,
    traceDemo = false,
  }) => ({
    id,
    name,
    cat,
    levels,
    live,
    manual,
    traceDemo,
    instruction: (v: V) =>
      prompt.replace('#', String(id === 12 ? v.goal / 1000 : v.goal)),
    generate: (seed: number, l: number) => variant(id, seed, l),
    score: (v: V, b: Answer) => {
      const e = error(v, b, ideal(v))
      return Number.isFinite(e)
        ? Math.round(100 * clamp(1 - e * [0.7, 1, 1.5][v.l], 1))
        : 0
    },
  }),
)
export function nextPractice(previous: V, seed: number): V {
  const generate = games[previous.id - 1].generate
  if (previous.id !== 1) {
    return generate(
      seed === previous.seed ? (seed + 1) >>> 0 : seed,
      previous.l,
    )
  }
  // Map the random draw onto the six other shapes, preserving seed reproducibility.
  const excluded = shapes.indexOf(previous.shape ?? 'círculo')
  const slot = seed % (shapes.length - 1)
  const index = slot >= excluded ? slot + 1 : slot
  const base = seed - (seed % shapes.length)
  return generate(base + index, previous.l)
}

export function deck(seed: number, l: number) {
  const r = random(seed),
    pool = games.slice()
  return Array.from({ length: 10 }, () =>
    pool
      .splice(Math.floor(r() * pool.length), 1)[0]
      .generate(Math.floor(r() * 4294967296), l),
  )
}
