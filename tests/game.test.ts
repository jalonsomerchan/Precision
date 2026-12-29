import {
  tutorialExample,
  tutorialDuration,
  tutorialFrame,
  tutorialExplanation,
} from '../src/tutorialModel'
import { describe, it, expect } from 'vitest'
import {
  games,
  ideal,
  deck,
  nextPractice,
  moving,
  hands,
  delta,
} from '../src/game'
describe.each(games)('$name', (game) => {
  it('conserva el ideal, el rango y la semilla en todos los niveles', () => {
    for (let l = 0; l <= 2; l++) {
      const v = game.generate(876123, l),
        q = ideal(v)
      expect(game.generate(876123, l)).toEqual(v)
      expect(game.generate(6543812, l).c).not.toEqual(v.c)
      expect(game.score(v, q)).toBe(100)
      const score = game.score(v, {
        a: q.a.map((x, i) => x + 55 * (i * i + 1)),
        p: q.p.map(([x, y], i) => [x + 60 + i * 2, y + 80]),
      })
      expect(score).toBeGreaterThanOrEqual(0)
      expect(score).toBeLessThan(100)
    }
  })
})
it('genera diez pruebas únicas reproducibles', () => {
  const a = deck(20261229, 1)
  expect(a).toEqual(deck(20261229, 1))
  expect(new Set(a.map((v) => v.id)).size).toBe(10)
  expect(deck(20261230, 1)).not.toEqual(a)
})
it('usa tiempo absoluto y no fotogramas', () => {
  const v = games[13].generate(6023, 2),
    [a, b] = hands(v, v.goal)
  expect(delta(a, b)).toBeCloseTo(0)
  const ball = games[28].generate(321, 0)
  expect(moving(ball, (350 * Math.PI) / ball.speed)).toBeCloseTo(61)
  const hold = games[11],
    target = hold.generate(123, 1)
  expect(hold.score(target, { p: [], a: [target.goal - 100] })).toBe(
    hold.score(target, { p: [], a: [target.goal + 100] }),
  )
})
import { bisector, shapes, cutError } from '../src/cuts'
it.each(shapes)(
  'divide %s según el área y rechaza cortes incompletos',
  (shape) => {
    const v = games[0].generate(shapes.indexOf(shape), 1)
    expect(v.shape).toBe(shape)
    expect(cutError(v, ideal(v).p)).toBeCloseTo(0)
    expect(cutError(v, [v.c, [v.c[0], 320]])).toBe(1)
    if (shape !== 'círculo') {
      const guide = bisector(v, [
        [0, 34],
        [300, 200],
      ])
      expect(cutError(v, guide)).toBeCloseTo(0, 6)
    }
  },
)
it('a media altura el triángulo se reparte en 25 % y 75 %', () => {
  const v = games[0].generate(1, 1),
    y = v.c[1] - 0.075 * v.s
  expect(
    cutError(v, [
      [0, y],
      [320, y],
    ]),
  ).toBeCloseTo(0.5)
})

it.each(shapes)('al repetir %s solo ofrece las otras seis figuras', (shape) => {
  const first = games[0].generate(shapes.indexOf(shape), 2)
  const seen = new Set()
  for (const seed of [
    first.seed,
    0xffffffff,
    ...Array.from({ length: 42 }, (_, i) => i),
  ]) {
    const next = nextPractice(first, seed)
    expect(next.shape).not.toBe(shape)
    expect(next.l).toBe(first.l)
    expect(next.seed).not.toBe(first.seed)
    expect(games[0].generate(next.seed, first.l).shape).toBe(next.shape)
    seen.add(next.shape)
  }
  expect(seen).toEqual(new Set(shapes.filter((name) => name !== shape)))
})

describe.each(games)('tutorial de $name', (game) => {
  it('tiene explicación, ejemplo independiente y un resultado completo válido', () => {
    for (let l = 0; l <= 2; l++) {
      const v = game.generate(52234, l),
        example = tutorialExample(v),
        duration = tutorialDuration(example)
      expect(example.seed).not.toBe(v.seed)
      expect(tutorialExplanation(v.id).length).toBeGreaterThan(30)
      expect(duration).toBeGreaterThan(1000)
      for (let i = 0; i <= 24; i++) {
        const frame = tutorialFrame(example, (duration * i) / 24)
        expect(frame.caption.length).toBeGreaterThan(3)
        expect(
          [
            ...frame.b.p.flat(),
            ...frame.b.a,
            ...(frame.cursor ?? []),
            frame.t,
          ].every(Number.isFinite),
        ).toBe(true)
      }
      const result = tutorialFrame(example, duration)
      expect(result.done).toBe(true)
      if (v.id !== 20) expect(game.score(example, result.b)).toBe(100)
      else expect(result.answer).toBe(String(example.goal))
    }
  })
})
