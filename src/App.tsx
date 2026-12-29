import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronRight,
  Crosshair,
  Settings,
  Sun,
  Moon,
  Volume2,
  Sparkles,
  Play,
  X,
  Trophy,
} from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { Board } from './Board'
import { tutorialExplanation } from './tutorialModel'
import { play } from './audio'
import { registry } from './registry'
import { Landscape, Art } from './Art'
import { useGame } from './store'
import type { RecordRow, Run } from './store'
import { avg, cats, levels, deck, nextPractice } from './game'
import type { Answer } from './game'
import './App.css'
const today = () => new Date().toISOString().slice(0, 10)
const seed = () => Math.floor(Math.random() * 4294967296)
const modes = ['Desafío', 'Práctica', 'Reto diario']
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0)
const max = (n: number[]) => n.reduce((a, b) => Math.max(a, b), 0)
const best = (rows: RecordRow[]) =>
  rows.length ? max(rows.map((r) => r.points)) + ' %' : '—'
// Some touch browsers suppress the compatibility click immediately after a drag.
// A deliberate, stationary touch on a result action should still work on the first tap.
function ResultButton({
  children,
  onActivate,
}: {
  children: ReactNode
  onActivate: () => void
}) {
  const touch = useRef<{ id: number; x: number; y: number } | null>(null)
  const activated = useRef(false)
  return (
    <button
      className="primary"
      onPointerDown={(e) => {
        if (e.pointerType === 'touch' && e.isPrimary) {
          touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }
      }}
      onPointerMove={(e) => {
        if (
          touch.current &&
          e.pointerId === touch.current.id &&
          Math.hypot(e.clientX - touch.current.x, e.clientY - touch.current.y) >
            12
        ) {
          touch.current = null
        }
      }}
      onPointerCancel={() => {
        touch.current = null
      }}
      onPointerUp={(e) => {
        const start = touch.current
        touch.current = null
        if (
          !start ||
          e.pointerType !== 'touch' ||
          e.pointerId !== start.id ||
          activated.current
        )
          return
        const r = e.currentTarget.getBoundingClientRect()
        if (
          Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12 ||
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          return
        activated.current = true
        e.preventDefault()
        onActivate()
      }}
      onClick={() => {
        if (activated.current) return
        activated.current = true
        onActivate()
      }}
    >
      {children}
    </button>
  )
}
function Stats({ rows }: { rows: RecordRow[] }) {
  const scores = rows.map((r) => r.points),
    recent = scores.slice(-30)
  return (
    <>
      <h1>Estadísticas</h1>
      <div className="metrics">
        {['Precisión media', 'Pruebas', 'Récord desafío', 'Récord diario'].map(
          (t, i) => (
            <div key={t}>
              {t}
              <b>
                {
                  [
                    Math.round(avg(scores)) + ' %',
                    scores.length,
                    ...[0, 2].map(
                      (j) =>
                        max(
                          rows
                            .filter((r) => r.mode === modes[j])
                            .map((r) => r.total ?? 0),
                        ) + ' / 1000',
                    ),
                  ][i]
                }
              </b>
            </div>
          ),
        )}
      </div>
      <h2>Evolución</h2>
      {recent.length ? (
        <div className="chart">
          {recent.map((n, i) => (
            <span
              key={i}
              style={{ height: Math.max(n, 2) + '%' }}
              title={n + ' %'}
            />
          ))}
        </div>
      ) : (
        <p>Completa tu primera prueba para ver tu evolución.</p>
      )}
      {!!recent.length && (
        <small>Últimas {recent.length} pruebas · de 0 a 100 %</small>
      )}
      <h2>Mejores resultados</h2>
      {cats.map((cat, i) => (
        <details key={cat}>
          <summary>
            {cat}{' '}
            <b>{best(rows.filter((r) => registry[r.id - 1].cat === i))}</b>
          </summary>
          {registry
            .filter((g) => g.cat === i)
            .map((g) => (
              <p key={g.id}>
                {g.name}
                <b>{best(rows.filter((r) => r.id === g.id))}</b>
              </p>
            ))}
        </details>
      ))}
    </>
  )
}
function Meter({ value, animate }: { value: number; animate: boolean }) {
  const [n, set] = useState(0)
  useEffect(() => {
    if (!animate) return
    const start = performance.now()
    let f = 0
    function go() {
      const t = Math.min((performance.now() - start) / 650, 1)
      set(Math.round(value * (1 - (1 - t) ** 3)))
      if (t < 1) f = requestAnimationFrame(go)
    }
    go()
    return () => cancelAnimationFrame(f)
  }, [value, animate])
  const number = animate ? n : value
  return (
    <div className="meter">
      <svg viewBox="0 0 90 90">
        <circle cx="45" cy="45" r="40" stroke="var(--soft)" />
        <circle
          cx="45"
          cy="45"
          r="40"
          pathLength="100"
          stroke="#0bb185"
          strokeDasharray={number + ' 100'}
        />
      </svg>
      {number}%
    </div>
  )
}
export default function App() {
  const { ready, rows, run, save, load, error } = useGame()
  const [page, setPage] = useState('Inicio'),
    [cat, category] = useState(-1),
    [level, difficulty] = useState(1),
    [pending, replace] = useState<Run>(),
    [date, day] = useState(today)
  const [prefs, update] = useState<boolean[]>(
    () =>
      JSON.parse(localStorage.precisionPrefs ?? 'null') ?? [
        false,
        true,
        !matchMedia('(prefers-reduced-motion: reduce)').matches,
      ],
  )
  const [dark, sound, animations] = prefs
  useEffect(() => {
    void load()
    const timer = setInterval(() => day(today()), 10000)
    return () => clearInterval(timer)
  }, [load])
  useEffect(() => {
    document.documentElement.dataset.dark = String(dark)
    localStorage.precisionPrefs = JSON.stringify(prefs)
  }, [dark, prefs])
  const currentSeed = run?.list[0]?.seed
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page, currentSeed, run?.scores.length])
  const home = () => {
    setPage('Inicio')
    replace(undefined)
  }
  const practice = (i = -1) => {
    category(i)
    setPage(modes[1])
  }
  function begin(r: Run, force = false) {
    if (
      !force &&
      run &&
      run.scores.length < run.list.length &&
      !(run.mode === modes[1] && run.result)
    ) {
      replace(r)
      return
    }
    save(r)
    replace(undefined)
    setPage('Juego')
  }
  function launch(mode: number, id = 1, force = false) {
    const d = today()
    if (
      mode === 2 &&
      run?.mode === modes[2] &&
      run.date === d &&
      run.scores.length < 10
    ) {
      setPage('Juego')
      return
    }
    begin(
      {
        mode: modes[mode],
        list:
          mode === 1
            ? [registry[id - 1].generate(seed(), level)]
            : deck(
                mode === 2 ? Number(d.replaceAll('-', '')) : seed(),
                mode === 2 ? 1 : level,
              ),
        scores: [],
        date: d,
      },
      force,
    )
  }
  const daily = rows.filter(
    (r) => r.date === date && r.mode === modes[2] && r.total !== undefined,
  )
  const active = run && run.scores.length < run.list.length
  const v = run?.list[run.scores.length - (run.result ? 1 : 0)],
    game = v && registry[v.id - 1]
  function finish(answer: Answer) {
    if (!run || !game || !v || run.result) return
    const points = game.score(v, answer),
      scores = [...run.scores, points]
    save(
      { ...run, scores, result: answer },
      {
        id: v.id,
        points,
        date: run.mode === modes[2] ? run.date : today(),
        mode: run.mode,
        l: v.l,
        total: scores.length === 10 ? sum(scores) : undefined,
      },
    )
    if (sound) play(points === 100 ? 2 : 1)
    if (points === 100 && animations)
      void import('canvas-confetti').then(({ default: confetti }) =>
        confetti({ particleCount: 120, spread: 95, origin: { y: 0.63 } }),
      )
  }
  const back = (
    <button aria-label="Volver" className="round" onClick={home}>
      <ArrowLeft />
    </button>
  )
  const options = (
    <div className="options">
      {levels.map((text, i) => (
        <button
          key={text}
          className={level === i ? 'on' : ''}
          onClick={() => difficulty(i)}
        >
          {text}
        </button>
      ))}
    </div>
  )
  const playing = page === 'Juego' && run
  return (
    <MotionConfig reducedMotion={animations ? 'never' : 'always'}>
      <main className={animations ? '' : 'still'}>
        {error && <p>No se pudo guardar en este dispositivo.</p>}
        {!playing && (
          <header>
            {page === 'Inicio' ? (
              <div className="brand">
                <Crosshair />
                Precisión
              </div>
            ) : (
              back
            )}
            <div className="tools">
              <button
                className="round"
                aria-label="Estadísticas"
                onClick={() => setPage('Estadísticas')}
              >
                <ChartNoAxesColumn />
              </button>
              <button
                aria-label="Ajustes"
                className="round"
                onClick={() => setPage('Ajustes')}
              >
                <Settings />
              </button>
            </div>
          </header>
        )}
        {ready && (
          <motion.section
            key={page}
            initial={animations ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {page === 'Inicio' && (
              <>
                {active && (
                  <button className="resume" onClick={() => setPage('Juego')}>
                    Continuar · {run.mode} · {run.scores.length}/
                    {run.list.length}
                    <ArrowRight />
                  </button>
                )}
                <button className="hero" onClick={() => launch(2)}>
                  <Landscape />
                  <span className="copy">
                    <span className="date">
                      <CalendarDays size={16} />
                      {new Date(date + 'T12:00Z').toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                      })}
                    </span>
                    <b>Reto diario</b>
                    <span>
                      10 pruebas ·{' '}
                      {daily.length
                        ? 'Récord ' + max(daily.map((r) => r.total!)) + '/1000'
                        : 'Un nuevo reto cada día'}
                    </span>
                    <span className="cta">
                      <Play size={17} fill="currentColor" />
                      {daily.length ? 'Repetir reto' : 'Jugar ahora'}
                    </span>
                  </span>
                </button>
                <div className="modes">
                  {modes.slice(0, 2).map((m, i) => (
                    <button
                      key={m}
                      onClick={() => (i ? practice() : setPage(m))}
                    >
                      <Art i={i} />
                      <b>{m}</b>
                      <span>
                        {i ? 'Elige una prueba' : '10 pruebas aleatorias'}
                      </span>
                      <ArrowRight className="arrow" />
                    </button>
                  ))}
                </div>
                <h2>Categorías</h2>
                <div className="cats">
                  {cats.map((name, i) => (
                    <button key={name} onClick={() => practice(i)}>
                      <Art i={i + 2} />
                      <b>{name}</b>
                      <span>
                        {registry.filter((g) => g.cat === i).length} pruebas
                      </span>
                      <ChevronRight className="chev" />
                    </button>
                  ))}
                </div>
              </>
            )}
            {page === 'Ajustes' && (
              <div className="panel">
                <h1>Ajustes</h1>
                {['Modo oscuro', 'Sonidos', 'Animaciones'].map((s, i) => {
                  const Icon = [dark ? Moon : Sun, Volume2, Sparkles][i]
                  return (
                    <button
                      className="row"
                      role="switch"
                      aria-checked={prefs[i]}
                      key={s}
                      onClick={() =>
                        update(prefs.map((p, j) => (i === j ? !p : p)))
                      }
                    >
                      <Icon />
                      {s}
                      <i />
                    </button>
                  )
                })}
              </div>
            )}
            {page === 'Estadísticas' && (
              <div className="panel">
                <Stats rows={rows} />
              </div>
            )}
            {page === modes[0] && (
              <div className="panel center">
                <Art i={0} />
                <h1>Desafío</h1>
                <p>10 pruebas aleatorias · Hasta 1.000 puntos</p>
                <h2>Dificultad</h2>
                {options}
                <button className="primary" onClick={() => launch(0)}>
                  Jugar desafío <ArrowRight />
                </button>
              </div>
            )}
            {page === modes[1] && (
              <div className="panel">
                <h1>Práctica</h1>
                {options}
                <select
                  aria-label="Categoría"
                  value={cat}
                  onChange={(e) => category(+e.target.value)}
                >
                  <option value="-1">Todas las categorías</option>
                  {cats.map((c, i) => (
                    <option value={i} key={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {registry
                  .filter((g) => cat < 0 || g.cat === cat)
                  .map((g) => (
                    <button
                      key={g.id}
                      className="row"
                      onClick={() => launch(1, g.id)}
                    >
                      <Art i={2 + g.cat} />
                      {g.name}
                      <small>{best(rows.filter((r) => r.id === g.id))}</small>
                      <ChevronRight />
                    </button>
                  ))}
              </div>
            )}
            {playing && (
              <div className="session">
                {v && game ? (
                  <>
                    <header>
                      <button
                        aria-label="Salir"
                        className="round"
                        onClick={home}
                      >
                        <X />
                      </button>
                      <b>
                        {run.mode} ·{' '}
                        {run.mode === modes[1]
                          ? levels[v.l]
                          : run.list.indexOf(v) + 1 + '/10'}
                      </b>
                      <strong>{sum(run.scores)} pts</strong>
                    </header>
                    <h1>{game.name}</h1>
                    <div className="instruction tutorial-instruction">
                      <b>{game.instruction(v)}</b>
                      <small>{tutorialExplanation(v.id)}</small>
                    </div>
                    <Board
                      key={v.seed}
                      v={v}
                      autoStart={run.repeat}
                      result={run.result}
                      finish={finish}
                      sound={sound}
                      animations={animations}
                    />
                    {run.result && (
                      <>
                        <div className="outcome">
                          <Meter
                            value={run.scores.at(-1)!}
                            animate={animations}
                          />
                          <div>
                            <b>
                              {run.scores.at(-1) === 100
                                ? '¡Perfecto!'
                                : 'Precisión'}
                            </b>
                            <small>
                              <em />
                              Tu resultado <em />
                              Ideal
                            </small>
                          </div>
                        </div>
                        <ResultButton
                          onActivate={() =>
                            run.mode === modes[1]
                              ? begin(
                                  {
                                    ...run,
                                    repeat: true,
                                    list: [nextPractice(v, seed())],
                                    scores: [],
                                    result: undefined,
                                  },
                                  true,
                                )
                              : save({ ...run, result: undefined })
                          }
                        >
                          {run.mode === modes[1]
                            ? 'Repetir'
                            : active
                              ? 'Siguiente'
                              : 'Ver resumen'}
                          <ArrowRight />
                        </ResultButton>
                        {run.mode === modes[1] && (
                          <button
                            className="link"
                            onClick={() => practice(cat)}
                          >
                            Elegir otra prueba
                          </button>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Trophy size={54} />
                    <h1>{run.mode}</h1>
                    <h2>{sum(run.scores)} / 1.000 puntos</h2>
                    {run.list.map((item, i) => (
                      <div key={item.id} className="summary">
                        {registry[item.id - 1].name}
                        <b>{run.scores[i]} %</b>
                      </div>
                    ))}
                    <button className="primary" onClick={home}>
                      Inicio
                    </button>
                  </>
                )}
              </div>
            )}
          </motion.section>
        )}
        {pending && (
          <div className="shade">
            <div role="dialog">
              <h2>¿Sustituir la partida?</h2>
              <p>Se conservarán los resultados de las pruebas completadas.</p>
              <button className="primary" onClick={() => begin(pending, true)}>
                Nueva partida
              </button>
              <button className="link" onClick={() => replace(undefined)}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </main>
    </MotionConfig>
  )
}
