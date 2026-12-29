import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, useMemo } from 'react'
import type { PointerEvent } from 'react'
import { initial, angle, dist, clamp, moving } from './game'
import type { Answer, P, V } from './game'
import { play } from './audio'
import { registry } from './registry'
import { Tutorial } from './Tutorial'
import { tutorialExample } from './tutorialModel'
const mid: P = [160, 160],
  green = '#09ae82',
  blue = '#7061ed',
  red = '#ff694c'
export function Board({
  v,
  autoStart = false,
  result,
  finish,
  sound,
  animations,
}: {
  v: V
  autoStart?: boolean
  result?: Answer
  finish: (a: Answer) => void
  sound: boolean
  animations: boolean
}) {
  const { id, goal: g } = v,
    Visual = registry[id - 1].Visual
  const [b, set] = useState(() => result ?? initial(v)),
    [started, start] = useState(autoStart),
    [t, time] = useState(0)
  const state = useRef(b),
    origin = useRef(0),
    hold = useRef(0),
    drag = useRef(-1),
    index = useRef(0),
    offset = useRef<P>([0, 0]),
    beat = useRef(-1),
    done = !!result
  const { live, manual, traceDemo: demo } = registry[id - 1]
  const [playingExample, setPlayingExample] = useState(animations)
  const [replay, setReplay] = useState(0)
  const preview = !started && !done
  useEffect(() => {
    if (!live || !started || done) return
    if (!origin.current) origin.current = performance.now()
    let frame = 0
    function update() {
      const now = performance.now() - origin.current
      time(now)
      if (id === 16 && Math.floor(now / g) > beat.current && now < 4 * g) {
        beat.current = Math.floor(now / g)
        if (sound) play(0)
      }
      if (
        (id === 13 && now >= g) ||
        (id === 23 && now >= 1100) ||
        (id === 11 && now > g) ||
        (id === 16 && now >= 4 * g)
      )
        return
      frame = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(frame)
  }, [started, done, live, id, g, sound])
  function change(next: Answer) {
    state.current = next
    set(next)
  }
  function input(e: PointerEvent<SVGSVGElement>, phase: number) {
    if (done || preview) return
    const svg = e.currentTarget,
      now = performance.now(),
      elapsed = now - origin.current
    if (
      (id === 13 && elapsed < g) ||
      (id === 23 && elapsed < 1100) ||
      (id === 16 && elapsed < 3.4 * g)
    )
      return
    const r = svg.getBoundingClientRect(),
      u: P = [
        clamp(((e.clientX - r.left) * 320) / r.width),
        clamp(((e.clientY - r.top) * 320) / r.height),
      ]
    let { p, a } = state.current
    p = p.slice()
    a = a.slice()
    if (!phase) {
      if (drag.current !== -1) return
      svg.setPointerCapture(e.pointerId)
      drag.current = e.pointerId
      hold.current = now
      if ([3, 23].includes(id)) return finish({ p: [u], a })
      if ([11, 14, 27, 29].includes(id))
        return finish({ p, a: [id >= 27 ? moving(v, elapsed) : elapsed] })
      if (id === 15 || id === 16) {
        if (id === 15 && sound) play(0)
        a.push(elapsed)
        if (a.length === (id === 15 ? 5 : 4)) return finish({ p, a })
        change({ p, a })
        return
      }
      if (id === 4)
        index.current = +(Math.abs(a[1] - u[0]) < Math.abs(a[0] - u[0]))
      if ([24, 25, 30].includes(id)) {
        const ds = p.map((d) => dist(u, d))
        index.current = ds.indexOf(Math.min(...ds))
        const d = p[index.current]
        offset.current = [d[0] - u[0], d[1] - u[1]]
      }
      if (id === 26) offset.current = [angle(u, mid), a[0]]
      if (!manual) p = [id === 8 ? [40, 210] : u]
    }
    if (drag.current !== e.pointerId) return
    if (phase === 2) drag.current = -1
    switch (id) {
      case 12:
      case 13:
        if (phase === 2) return finish({ p, a: [now - hold.current] })
        break
      case 15:
      case 16:
      case 20:
      case 21:
      case 22:
        return
      case 1:
      case 8:
        p[1] = u
        break
      case 4:
        a[index.current] = index.current
          ? clamp(u[0], v.x + v.w, a[0] + 12)
          : clamp(u[0], a[1] - 12, v.x)
        break
      case 9:
        a = [angle(u, mid)]
        break
      case 17:
        a = [clamp(((u[0] - v.x) / v.w) * 100, 100)]
        break
      case 18:
        a = [clamp(dist(u, [236, 150]), 74, 5)]
        break
      case 19:
        a = [clamp((265 - u[1]) / 2.1, 100)]
        break
      case 24:
      case 25:
      case 30:
        p[index.current] = [
          clamp(u[0] + offset.current[0], 301, 19),
          clamp(u[1] + offset.current[1], 301, 19),
        ]
        break
      case 26:
        a = [
          clamp(
            offset.current[1] +
              (((angle(u, mid) - offset.current[0] + 540) % 360) - 180),
            55,
            -55,
          ),
        ]
        break
      default:
        if (dist(p.at(-1)!, u) > 1 && p.length < 1800) p.push(u)
    }
    if (phase === 2 && !manual) {
      if (p.length < 2) return change(initial(v))
      return finish({ p, a })
    }
    change({ p, a })
  }
  const example = useMemo(() => tutorialExample(v), [v])

  return (
    <>
      <div className="board">
        <svg
          viewBox="0 0 320 320"
          onPointerDown={(e) => input(e, 0)}
          onPointerMove={(e) => input(e, 1)}
          onPointerUp={(e) => input(e, 2)}
          onPointerCancel={() => {
            drag.current = -1
            if (!manual && id !== 15 && id !== 16) change(initial(v))
          }}
        >
          {preview ? (
            <Tutorial key={replay} v={example} animate={playingExample} />
          ) : (
            <Visual v={v} b={result ?? b} t={t} done={done} />
          )}
        </svg>
        {[21, 22].includes(id) && !done && !preview && (
          <div className="sliders">
            {b.a.map((n, i) => (
              <input
                key={i}
                aria-label={id === 21 ? 'Brillo' : ['Rojo', 'Verde', 'Azul'][i]}
                disabled={preview}
                type="range"
                min="0"
                max="255"
                value={n}
                style={{
                  accentColor: id === 21 ? blue : [red, green, blue][i],
                }}
                onChange={(e) =>
                  change({
                    ...b,
                    a: b.a.map((m, j) =>
                      i === j ? Number(e.target.value) : m,
                    ),
                  })
                }
              />
            ))}
          </div>
        )}
      </div>
      {!done &&
        (preview ? (
          <div className="tutorial-actions">
            <button
              aria-label={
                playingExample ? 'Pausar ejemplo' : 'Reproducir ejemplo'
              }
              onClick={() => setPlayingExample(!playingExample)}
            >
              {playingExample ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button
              aria-label="Repetir ejemplo"
              onClick={() => {
                setReplay((n) => n + 1)
                setPlayingExample(true)
              }}
            >
              <RotateCcw size={20} />
            </button>
            <button
              className="primary"
              onClick={() => {
                origin.current = performance.now()
                start(true)
              }}
            >
              Empezar
            </button>
          </div>
        ) : id === 20 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              finish(b)
            }}
          >
            <input
              required
              aria-label="Puntos"
              type="number"
              min="1"
              max="999"
              inputMode="numeric"
              onChange={(e) => change({ ...b, a: [Number(e.target.value)] })}
            />
            <button className="primary">Comprobar</button>
          </form>
        ) : manual ? (
          <button
            className="primary"
            disabled={!b.a.length && !b.p.length}
            onClick={() => finish(b)}
          >
            Comprobar
          </button>
        ) : (
          <strong className="status">
            {id === 23 && t < 1100
              ? 'Memoriza'
              : id === 13 && t < g
                ? 'Observa'
                : id === 16 && t < 3.4 * g
                  ? 'Sigue el pulso'
                  : id === 12 || id === 13
                    ? 'Mantén y suelta'
                    : demo
                      ? 'Traza con el dedo'
                      : 'Toca el tablero'}
          </strong>
        ))}
    </>
  )
}
