import { useEffect, useRef, useState } from 'react'
import type { V } from './game'
import { Scene } from './Scene'
import {
  tutorialDuration,
  tutorialFrame,
  tutorialExplanation,
} from './tutorialModel'

export function Tutorial({ v, animate }: { v: V; animate: boolean }) {
  const duration = tutorialDuration(v)
  const [elapsed, setElapsed] = useState(animate ? 0 : duration)
  const position = useRef(0)
  useEffect(() => {
    if (!animate) return
    const start = performance.now() - position.current
    let handle = 0,
      last = -Infinity
    const loop = (now: number) => {
      if (now - last >= 33) {
        position.current = Math.max(0, now - start) % duration
        setElapsed(position.current)
        last = now
      }
      handle = requestAnimationFrame(loop)
    }
    handle = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(handle)
  }, [animate, duration, v.id])
  const f = tutorialFrame(v, elapsed)
  const id = v.id
  const finger =
    f.slider === undefined
      ? f.cursor
      : [
          42 + (f.b.a[f.slider] / 255) * 236,
          id === 21 ? 250 : 235 + f.slider * 24,
        ]
  const sliderColors =
    id === 21 ? ['#7061ed'] : ['#ec5d5d', '#09ae82', '#7061ed']
  // SVG sliders mirror the actual controls without allowing a preview to modify game state.
  return (
    <g data-tutorial={id} role="img" aria-label={tutorialExplanation(id)}>
      <Scene
        v={v}
        b={f.b}
        t={f.t}
        done={f.done && ![11, 15, 16, 20, 21, 22].includes(id)}
      />
      {id === 11 && f.done && (
        <g>
          <circle cx="160" cy="160" r="109" fill="var(--soft)" />
          <text
            x="160"
            y="171"
            fontSize="32"
            textAnchor="middle"
            fill="var(--ink)"
            fontWeight="800"
          >
            0.0
          </text>
        </g>
      )}
      {id === 20 && f.answer && (
        <g>
          <rect
            x="114"
            y="256"
            width="92"
            height="35"
            rx="10"
            fill="var(--paper)"
            stroke="#09ae82"
            strokeWidth="2"
          />
          <text
            x="160"
            y="281"
            fontSize="22"
            textAnchor="middle"
            fill="var(--ink)"
            fontWeight="800"
          >
            {f.answer}
          </text>
        </g>
      )}
      {(id === 21 || id === 22) &&
        f.b.a.map((n, i) => {
          const y = id === 21 ? 250 : 235 + i * 24,
            x = 42 + (n / 255) * 236
          return (
            <g key={i}>
              <line
                x1="42"
                y1={y}
                x2="278"
                y2={y}
                stroke="var(--soft)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <line
                x1="42"
                y1={y}
                x2={x}
                y2={y}
                stroke={sliderColors[i]}
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle cx={x} cy={y} r="9" fill={sliderColors[i]} />
            </g>
          )
        })}
      {finger && (!f.done || f.press) && (
        <g
          pointerEvents="none"
          data-gesture={f.press ? 'press' : 'hover'}
          transform={`translate(${finger[0]} ${finger[1]})`}
        >
          <circle r="5" fill="#7061ed" stroke="white" strokeWidth="1.5" />
          {f.press && (
            <circle r="15" fill="#7061ed22" stroke="#7061ed" strokeWidth="2" />
          )}
          <path
            transform={`rotate(${finger[1] > 255 ? 145 : finger[0] > 265 ? 40 : -25}) translate(0 ${f.press ? 0 : 7}) scale(${f.press ? 0.85 : 1})`}
            d="M-4 19V4a4 4 0 0 1 8 0v10a4 4 0 0 1 7 2 4 4 0 0 1 7 2 4 4 0 0 1 7 3v8q0 7-5 13H1l-14-18q-3-6 3-6l6 5Z"
            fill="white"
            stroke="#382d87"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}
      <g pointerEvents="none">
        <rect
          x="8"
          y="8"
          width="304"
          height="23"
          rx="11.5"
          fill="var(--paper)"
          stroke="var(--soft)"
        />
        <text
          x="160"
          y="23.5"
          fontSize="10.5"
          fontWeight="800"
          textAnchor="middle"
          fill="var(--ink)"
        >
          {'Ejemplo · ' + f.caption}
        </text>
        {f.done && (
          <g>
            <circle cx="296" cy="298" r="13" fill="#09ae82" />
            <path
              d="m290 298 4 4 8-8"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}
        <rect x="12" y="312" rx="2" width="296" height="4" fill="var(--soft)" />
        <rect
          x="12"
          y="312"
          rx="2"
          width={296 * (elapsed / duration)}
          height="4"
          fill="#09ae82"
        />
      </g>
    </g>
  )
}
