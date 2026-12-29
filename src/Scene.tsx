import { outline, bisector } from './cuts'
import { useEffect, useState } from 'react'
import {
  ideal,
  initial,
  angle,
  dist,
  clamp,
  hands,
  moving,
  polar,
  avg,
  delta,
} from './game'
import type { Answer, P, V } from './game'
const blue = '#7061ed',
  green = '#09ae82',
  red = '#ff694c',
  ink = 'var(--ink)',
  soft = 'var(--soft)',
  mid: P = [160, 160]
const dot = ([cx, cy]: P, r = 6, fill = blue, stroke = 'none', width = 2) => (
  <circle {...{ cx, cy, r, fill, stroke }} strokeWidth={width} />
)
const line = (p: P[], stroke = blue, width = 4, dash = '') => (
  <polyline
    points={p.join(' ')}
    fill="none"
    stroke={stroke}
    strokeWidth={width}
    strokeDasharray={dash}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
)
const label = (t: string, y = 170, size = 28) => (
  <text
    x="160"
    y={y}
    fontSize={size}
    textAnchor="middle"
    fill={ink}
    fontWeight="800"
  >
    {t}
  </text>
)
const markers = (u: P[]) => u.map((d, i) => <g key={i}>{dot(d, 5, ink)}</g>)
export function Scene({
  v,
  b,
  t,
  done,
}: {
  v: V
  b: Answer
  t: number
  done: boolean
}) {
  const { id, c, s, x, w, y, goal: g } = v,
    { p, a } = b,
    q = ideal(v),
    z = a[0] ?? 0
  const guide = (u: P[]) => done && line(u, green, 3, '6 5')

  const bar = (value: number, color: string) => (
    <rect
      x={x}
      y={y - 17}
      width={(w * value) / 100}
      height="34"
      rx="6"
      fill={color}
    />
  )
  const mark = (u: number, color: string) => (
    <path
      d={`M${u} ${y - 32}v64`}
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
    />
  )
  const clock = (d: number, color: string) =>
    line([mid, polar(mid, 100, d)], color, 6)
  const tap = done ? z : t
  const overlay = (
    real: number,
    target: number,
    range: number,
    unit = ' ms',
  ) => (
    <>
      {label(Math.round(real) + unit, 136, 35)}
      {line(
        [
          [32, 175],
          [288, 175],
        ],
        soft,
        10,
      )}
      {dot([160, 175], 10, green)}
      {dot(
        [160 + clamp(((real - target) / range) * 125, 125, -125), 175],
        7,
        blue,
      )}
      {label('Ideal · ' + Math.round(target) + unit, 225, 17)}
    </>
  )
  switch (id) {
    case 1: {
      const points = outline(v)
      const d = p.length === 2 ? angle(p[1], p[0]) : 0
      return (
        <>
          <g data-shape={v.shape ?? 'círculo'}>
            {points.length ? (
              <polygon points={points.join(' ')} fill="#ffb74c" />
            ) : (
              dot(c, s, '#ffb74c')
            )}
          </g>
          {p.length === 2 && line(p)}
          {done &&
            guide(
              points.length
                ? bisector(v, p)
                : [polar(c, s, d), polar(c, s, d + 180)],
            )}
        </>
      )
    }
    case 2:
    case 5:
    case 6:
    case 7:
      return (
        <>
          {markers(id === 2 ? [0, 25, 50, 75].map((i) => q.p[i]) : q.p)}
          {line(p)}
          {guide(q.p)}
        </>
      )
    case 3:
    case 23:
      return (
        <>
          {id === 3 ? (
            <rect
              x={c[0] - s}
              y={c[1] - s * 0.75}
              width={2 * s}
              height={s * 1.5}
              rx="22"
              transform={`rotate(${v.tilt} ${c.join(' ')})`}
              fill="#ffb74c"
            />
          ) : (
            t < 1100 && !done && dot(c, 11, red)
          )}
          {done && dot(c, 10, 'none', green, 4)}
          {p[0] && dot(p[0])}
        </>
      )
    case 4:
      return (
        <>
          {bar(100, soft)}
          {a.map((u, i) => (
            <g key={i}>
              {mark(u, blue)}
              {dot([u, y], 12)}
            </g>
          ))}
          {done && q.a.map((u) => <g key={u}>{mark(u, green)}</g>)}
        </>
      )
    case 8:
      return (
        <>
          {line(
            [
              [40, 100],
              [40 + g, 100],
            ],
            ink,
            6,
          )}
          {dot([40, 210])}
          {line(p)}
          {guide(
            p.length > 1 ? [p[0], polar(p[0], g, angle(p[1], p[0]))] : q.p,
          )}
        </>
      )
    case 9:
    case 14: {
      const [h, j] = hands(v, tap)
      return (
        <>
          {dot(mid, 117, 'none', soft, 5)}
          {label('0°', 29, 14)}
          {clock(id === 9 ? z : h, blue)}
          {id === 14 && clock(j, red)}
          {done &&
            (id === 9
              ? clock(g, green)
              : dot(polar(mid, 100, h), 10, 'none', green, 4))}
          {dot(mid, 10, ink)}
          {done &&
            label(
              id === 9
                ? Math.round(z) + '° / ' + g + '°'
                : delta(h, j).toFixed(1) + '° de diferencia',
              307,
              15,
            )}
        </>
      )
    }
    case 10:
      return (
        <>
          {line(
            [
              [160, 20],
              [160, 300],
            ],
            ink,
            2,
            '4 6',
          )}
          {line(
            q.p.map(([i, j]) => [320 - i, j]),
            ink,
          )}
          {line(p)}
          {guide(q.p)}
        </>
      )
    case 11:
    case 12:
    case 13:
      return done ? (
        overlay(z, g, g * 0.6)
      ) : (
        <>
          {dot(
            mid,
            109,
            (id === 13 && t < g) || (id !== 11 && p.length) ? '#b6a8ff' : soft,
          )}
          {label(
            id === 11
              ? t < g - 2000 - v.l * 400
                ? ((g - t) / 1000).toFixed(1)
                : '?'
              : id === 13 && t < g
                ? 'Observa'
                : p.length
                  ? 'Suelta'
                  : 'Mantén',
            171,
            32,
          )}
        </>
      )
    case 15:
    case 16: {
      const step = id === 15 ? avg(a.slice(1).map((u, i) => u - a[i])) : g
      return done ? (
        <>
          {a.slice(id === 15 ? 1 : 0).map((n, i) => {
            const u = id === 15 ? n - a[i] : n - (4 + i) * g,
              k = id === 15 ? step : 0
            return (
              <g key={i}>
                {line(
                  [
                    [40, 70 + i * 56],
                    [280, 70 + i * 56],
                  ],
                  soft,
                  8,
                )}
                {dot([160, 70 + i * 56], 9, green)}
                {dot(
                  [160 + clamp(((u - k) / step) * 120, 120, -120), 70 + i * 56],
                  6,
                )}
                {label(
                  (u > 0 && id === 16 ? '+' : '') + Math.round(u) + ' ms',
                  54 + i * 56,
                  15,
                )}
              </g>
            )
          })}
          {label(
            id === 15
              ? 'Media · ' + Math.round(step) + ' ms'
              : 'Ritmo · ' + g + ' ms',
            293,
            16,
          )}
        </>
      ) : (
        <>
          {dot(
            id === 15 ? [v.y, 160] : mid,
            id === 16 && t < 4 * g && t % g < 130 ? 105 : 82,
            soft,
          )}
          {label(
            id === 16 && t < 3.4 * g
              ? 'Pulso'
              : a.length + ' / ' + (id === 15 ? 5 : 4),
          )}
        </>
      )
    }
    case 17:
      return (
        <>
          {bar(100, soft)}
          {bar(z, blue)}
          {done && mark(x + (w * g) / 100, green)}
          {done && label(z.toFixed(1) + ' %', y + 72, 20)}
        </>
      )
    case 18:
    case 21:
    case 22: {
      const color = (k: number[]) => 'rgb(' + k.join(',') + ')'
      return (
        <>
          {[false, true].map((right) => {
            const h = right ? z : g
            return (
              <g key={+right}>
                {dot(
                  [right ? 236 : 84, 150],
                  id === 18 ? h : 66,
                  id === 18
                    ? blue
                    : id === 21
                      ? color([h, h, h])
                      : color(right ? a : v.rgb),
                )}
              </g>
            )
          })}
          {done &&
            (id === 18 ? (
              dot([236, 150], g, 'none', green, 3)
            ) : (
              <>
                {dot(
                  [236, 150],
                  36,
                  id === 21 ? color([g, g, g]) : color(v.rgb),
                  green,
                  2,
                )}
                {label(
                  (id === 22 ? v.rgb : [g]).join(' · ') +
                    '   /   ' +
                    a.map(Math.round).join(' · '),
                  254,
                  16,
                )}
              </>
            ))}
        </>
      )
    }
    case 19:
      return (
        <>
          <rect
            x="91"
            y={265 - z * 2.1}
            width="138"
            height={z * 2.1}
            fill="#45adff"
          />
          {line(
            [
              [90, 55],
              [90, 265],
              [230, 265],
              [230, 55],
            ],
            ink,
            5,
          )}
          {done &&
            line(
              [
                [78, 265 - g * 2.1],
                [242, 265 - g * 2.1],
              ],
              green,
            )}
          {done && label(z.toFixed(1) + ' %', 302, 18)}
        </>
      )
    case 20:
      return done ? overlay(z, g, g, ' puntos') : markers(v.dots)
    case 24: {
      const center: P = [avg(p.map((d) => d[0])), avg(p.map((d) => d[1]))],
        d = angle(p[0], center),
        r = avg(p.map((u) => dist(u, center))),
        sign =
          delta(angle(p[1], center), d + 120) <
          delta(angle(p[1], center), d - 120)
            ? 120
            : -120
      return (
        <>
          {line([...p, p[0]], soft, 3)}
          {guide([0, 1, 2, 3].map((i) => polar(center, r, d + i * sign)))}
          {p.map((u, i) => (
            <g key={i}>{dot(u, 17, blue)}</g>
          ))}
        </>
      )
    }
    case 25:
      return (
        <>
          {dot(c, s, 'none', done ? green : ink, 4)}
          {dot(p[0], 44)}
          {done && dot(c, 44, 'none', green, 3)}
        </>
      )
    case 26:
      return (
        <>
          <g transform={`rotate(${z} 160 160)`}>
            <rect
              x="57"
              y="91"
              width="206"
              height="138"
              rx="4"
              fill="#ffdf94"
              stroke={ink}
              strokeWidth="9"
            />
            {dot([200, 139], 23, red)}
            <path
              d="M62 224V200L118 138L180 203L218 167L258 201V224Z"
              fill={green}
            />
          </g>
          {guide([
            [57, 91],
            [263, 91],
            [263, 229],
            [57, 229],
            [57, 91],
          ])}
        </>
      )
    case 27:
      return (
        <>
          {bar(100, soft)}
          {mark(g, green)}
          {mark(done ? z : moving(v, t), blue)}
        </>
      )
    case 28:
      return (
        <>
          {line(q.p, soft, 24 - v.l * 6)}
          {dot(q.p[0], 9, green)}
          {dot(q.p[100], 9, red)}
          {line(p, blue, 3)}
          {guide(q.p)}
        </>
      )
    case 29:
      return (
        <>
          {line(
            [
              [55, 275],
              [265, 275],
            ],
            soft,
          )}
          {dot([y, done ? z : moving(v, t)], 20, done ? blue : red)}
          {done && dot([y, 61], 20, 'none', green, 3)}
        </>
      )
    case 30: {
      const shape = (u: P, color: string, fill: string) => (
        <polygon
          transform={`rotate(${v.tilt} ${u.join(' ')})`}
          points={Array.from({ length: 10 }, (_, i) =>
            polar(u, i % 2 ? 22 : 44, i * 36),
          ).join(' ')}
          stroke={color}
          strokeWidth="3"
          fill={fill}
        />
      )
      return (
        <>
          {shape(p[0], blue, blue)}
          {shape(c, done ? green : ink, 'none')}
        </>
      )
    }
    default:
      return null
  }
}
export function Demo({ v, animate }: { v: V; animate: boolean }) {
  const id = v.id
  const [phase, frame] = useState(0.6)
  useEffect(() => {
    if (!animate || id === 20 || id === 3) return
    const start = performance.now()
    let f = 0
    function next() {
      frame(((performance.now() - start) % 2800) / 2800)
      f = requestAnimationFrame(next)
    }
    next()
    return () => cancelAnimationFrame(f)
  }, [animate, id])
  const { goal: g } = v,
    b = initial(v)
  const k = clamp(phase * 1.6, 1),
    mix = (x: number, y: number) => x + (y - x) * k
  let cursor: P | undefined,
    t = phase * 2800
  switch (id) {
    case 3:
      cursor = v.c
      break
    case 4:
      b.a[0] = mix(b.a[0], v.x + v.w / 3)
      cursor = [b.a[0], v.y]
      break
    case 9:
      b.a = [g * k]
      cursor = polar(mid, 100, b.a[0])
      break
    case 11:
      t = g - 3500 + phase * 4200
      if (t > g) cursor = mid
      break
    case 12:
      if (phase < 0.75) {
        cursor = mid
        b.p = [mid]
      }
      break
    case 13:
      t = g * phase * 2.7
      if (t > g * 1.4) cursor = mid
      break
    case 14:
      t = g * phase * 1.2
      if (Math.abs(t - g) < 220) cursor = mid
      break
    case 15:
      b.a = Array(Math.floor(phase * 6)).fill(0)
      if ((phase * 6) % 1 < 0.45) cursor = [160, 202]
      break
    case 16:
      t = phase * 8 * g
      b.a = Array(Math.max(0, Math.floor(t / g) - 3)).fill(0)
      if (t > 4 * g && t % g < g * 0.45) cursor = [160, 205]
      break
    case 17:
      b.a = [g * k]
      cursor = [v.x + (v.w * g * k) / 100, v.y]
      break
    case 18:
      b.a = [mix(14, g)]
      cursor = [236 + b.a[0], 150]
      break
    case 19:
      b.a = [g * k]
      cursor = [160, 265 - 2.1 * g * k]
      break
    case 20:
      return (
        <>
          {markers(
            Array.from({ length: 7 }, (_, i) => polar(mid, 92, (i * 360) / 7)),
          )}
          {label('7', 172, 40)}
        </>
      )
    case 21:
      b.a = [mix(20, g)]
      break
    case 22:
      b.a = v.rgb.map((n) => mix(128, n))
      break
    case 23:
      if (t > 1550) cursor = v.c
      break
    case 24:
    case 25:
    case 30: {
      const targets = id === 24 ? ideal(v).p : [v.c]
      b.p = b.p.map(([x, y], i) => [
        mix(x, targets[i][0]),
        mix(y, targets[i][1]),
      ])
      cursor = b.p[0]
      break
    }
    case 26:
      b.a = [mix(v.tilt, 0)]
      cursor = polar(mid, 92, 90 + b.a[0])
      break
    case 27:
      if (Math.abs(moving(v, t) - g) < 25) cursor = [g, v.y]
      break
    case 29:
      if (moving(v, t) < 69) cursor = [v.y, 61]
      break
  }
  return (
    <>
      <Scene v={v} b={b} t={t} done={false} />
      {cursor && (
        <g className="hint">{dot(cursor, 15, '#ffffffaa', blue, 3)}</g>
      )}
    </>
  )
}
