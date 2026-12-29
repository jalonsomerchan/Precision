import { useEffect, useState } from 'react'
import type { V } from './game'
import { Scene } from './Scene'
import {
  tutorialDuration,
  tutorialFrame,
  tutorialExplanation,
} from './tutorialModel'

export function Tutorial({ v, animate }: { v: V; animate: boolean }) {
  const [elapsed, setElapsed] = useState(0)
  const duration = tutorialDuration(v)
  useEffect(() => {
    if (!animate) return
    const start = performance.now()
    let handle = 0,
      last = -Infinity
    const loop = (now: number) => {
      if (now - last >= 33) {
        setElapsed((now - start) % duration)
        last = now
      }
      handle = requestAnimationFrame(loop)
    }
    handle = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(handle)
  }, [animate, duration, v.id])
  const f = tutorialFrame(v, animate ? elapsed : duration)
  const id = v.id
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
              {f.slider === i && !f.done && (
                <circle
                  cx={x}
                  cy={y}
                  r="15"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                />
              )}
            </g>
          )
        })}
      {f.cursor && (
        <g pointerEvents="none">
          <circle
            cx={f.cursor[0]}
            cy={f.cursor[1]}
            r={f.press ? 16 : 21}
            fill="#ffffff85"
            stroke="#7061ed"
            strokeWidth="2"
          />
          <circle cx={f.cursor[0]} cy={f.cursor[1]} r="5" fill="#7061ed" />
          {f.press && (
            <circle
              cx={f.cursor[0]}
              cy={f.cursor[1]}
              r="25"
              fill="none"
              stroke="#7061ed"
              strokeWidth="2"
              opacity=".5"
            />
          )}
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
          width={296 * (animate ? elapsed / duration : 1)}
          height="4"
          fill="#09ae82"
        />
      </g>
    </g>
  )
}
