import { clamp, dist, games, ideal, initial, moving, polar } from './game'
import type { P, V, Answer } from './game'

const explanations = [
  'Arrastra de un lado al otro, atravesando toda la figura. Las áreas deben ser iguales.',
  'En un solo trazo, pasa por los cuatro puntos y cierra el círculo.',
  'Un solo toque: busca el centro de la figura, no el del tablero.',
  'Desliza las dos marcas, una cada vez. Iguala los tres tramos y comprueba.',
  'Desde un punto al otro, sin levantar el dedo ni desviarte.',
  'Une ambos puntos en línea recta, de arriba abajo.',
  'Recorre los cuatro vértices sin levantar el dedo y vuelve al primero.',
  'Empieza en el punto inferior. Copia la longitud de la línea superior y suelta.',
  'Arrastra la punta de la aguja. Cuenta los grados desde arriba, en sentido horario.',
  'Copia el dibujo de la izquierda como si se reflejara en un espejo.',
  'Los números desaparecerán. Continúa contando mentalmente y toca una vez al cero.',
  'Mantén un dedo sobre el tablero y levántalo cuando pase el tiempo indicado.',
  'Observa cuánto dura la luz. Después mantén pulsado exactamente ese intervalo.',
  'Las agujas giran en sentidos opuestos. Toca cuando se superpongan.',
  'Toca cinco veces, dejando el mismo intervalo entre cada toque.',
  'Observa cuatro pulsos y continúa con cuatro toques al mismo ritmo.',
  'Desliza sobre la barra para ocupar la proporción solicitada y comprueba.',
  'Arrastra hacia dentro o fuera del centro del círculo derecho hasta igualarlos.',
  'Arrastra hacia arriba o abajo dentro del vaso hasta alcanzar el nivel solicitado.',
  'Cuenta todos los puntos y escribe el total en la casilla de respuesta.',
  'Mueve la barra inferior hasta igualar el brillo de ambos discos.',
  'Ajusta rojo, verde y azul por separado hasta igualar el color de referencia.',
  'Memoriza la posición del punto. Cuando desaparezca, toca donde estaba.',
  'Mueve las tres bolas, una cada vez, hasta formar un triángulo con lados iguales.',
  'Desliza el disco azul hasta el centro del aro; deja el mismo margen alrededor.',
  'Gira el cuadro arrastrando alrededor de su centro hasta dejarlo horizontal.',
  'La marca azul se mueve. Toca cuando quede justo encima de la verde.',
  'Empieza en el punto verde, sigue la pista sin salirte y termina en el rojo.',
  'Observa el rebote. Toca justo cuando la pelota alcanza su máxima altura.',
  'Arrastra la estrella azul hasta hacer coincidir todos sus bordes con el contorno.',
] as const
export const tutorialExplanation = (id: number) => explanations[id - 1]

export function tutorialExample(v: V): V {
  // A separate, reproducible example never reveals a scored variant.
  const e = games[v.id - 1].generate(98154, v.l)
  if (v.id === 1) return { ...e, shape: 'círculo', c: [160, 160], s: 86 }
  if (v.id === 24) return { ...e, c: [160, 152], s: 87 }
  if (v.id === 20)
    return {
      ...e,
      goal: 7,
      dots: Array.from({ length: 7 }, (_, i) =>
        polar([160, 150], 85, (i * 360) / 7),
      ),
    }
  return [9, 12, 17, 19].includes(v.id) ? { ...e, goal: v.goal } : e
}
const bounded = (x: number) => clamp(x, 1)
const mix = (a: number, b: number, k: number) => a + (b - a) * bounded(k)
const point = (a: P, b: P, k: number): P => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
]
function trace(points: P[], fraction: number): P[] {
  const lengths = points.slice(1).map((b, i) => dist(points[i], b))
  let remaining = lengths.reduce((a, b) => a + b, 0) * bounded(fraction)
  const p = [points[0]]
  for (let i = 0; i < lengths.length; i++) {
    if (remaining < lengths[i]) {
      p.push(point(points[i], points[i + 1], remaining / lengths[i]))
      break
    }
    p.push(points[i + 1])
    remaining -= lengths[i]
  }
  return p
}
const traceIds = [1, 2, 5, 6, 7, 8, 10, 28]
export function tutorialDuration(v: V) {
  switch (v.id) {
    case 11:
      return v.goal + 1650
    case 12:
      return v.goal + 2350
    case 13:
      return 2 * v.goal + 2450
    case 14:
      return v.goal + 1950
    case 16:
      return 8 * v.goal + 1500
    case 27:
      return (Math.acos((160 - v.goal) / 134) * 490) / v.speed + 1950
    case 29:
      return ((Math.PI / 2) * 700) / v.speed + 1950
    default:
      return 5100
  }
}
export type TutorialFrame = {
  b: Answer
  t: number
  cursor?: P
  press: boolean
  done: boolean
  caption: string
  slider?: number
  answer?: string
}
export function tutorialFrame(v: V, elapsed: number): TutorialFrame {
  const { id, goal: g } = v
  const b = initial(v),
    q = ideal(v)
  const x = Math.max(0, Math.min(elapsed, tutorialDuration(v)))
  let t = 0,
    cursor: P | undefined,
    press = false,
    done = false,
    caption = 'Observa el ejemplo',
    slider: number | undefined,
    answer: string | undefined
  const k = bounded((x - 650) / 2500),
    end = x >= 3450
  const dragged = (p: P) => {
    cursor = p
    press = x >= 650 && !end
    done = end
    caption = end
      ? 'Comprueba el resultado'
      : x < 650
        ? 'Observa el ejemplo'
        : 'Arrastra el dedo'
  }
  if (traceIds.includes(id)) {
    const path: P[] =
      id === 1
        ? [
            [160, 58],
            [160, 262],
          ]
        : q.p
    b.p = x < 650 ? [] : trace(path, k)
    cursor = b.p.at(-1) ?? path[0]
    press = x >= 650 && !end
    done = end
    caption = end
      ? '¡Trazo completo!'
      : x < 650
        ? 'Coloca el dedo al inicio'
        : 'Traza sin levantar el dedo'
  } else
    switch (id) {
      case 3:
        cursor = v.c
        press = x > 1250 && x < 1550
        done = x >= 1550
        b.p = done ? [v.c] : []
        caption = done ? 'Centro marcado' : 'Toca una vez en el centro'
        break
      case 4: {
        const first = x < 1950,
          f = bounded((x - 650) / 1300),
          h = bounded((x - 1950) / 1300)
        b.a = [mix(b.a[0], q.a[0], f), mix(b.a[1], q.a[1], h)]
        dragged([b.a[first ? 0 : 1], v.y])
        caption = end
          ? 'Tres partes iguales'
          : first
            ? 'Mueve la primera marca'
            : 'Mueve la segunda marca'
        break
      }
      case 9:
        b.a = [g * k]
        dragged(polar([160, 160], 100, b.a[0]))
        caption = end ? 'Ángulo conseguido' : 'Gira desde las 12 en punto'
        break
      case 11:
        t = Math.min(g, x)
        done = x >= g
        cursor = done ? [160, 160] : undefined
        press = done && x < g + 350
        b.a = [g]
        caption = done
          ? '¡Toca al llegar a cero!'
          : t < g - 2000 - v.l * 400
            ? 'Observa la cuenta'
            : 'Sigue contando mentalmente'
        break
      case 12: {
        const e = x - 650
        press = e >= 0 && e < g
        cursor = [160, 160]
        b.p = press ? [[160, 160]] : []
        b.a = [g]
        done = e >= g
        caption = done
          ? 'Suelta el dedo'
          : press
            ? 'Mantén pulsado'
            : 'Prepara el dedo'
        break
      }
      case 13: {
        const e = x - g - 650
        t = Math.min(x, g + 1)
        press = e >= 0 && e < g
        cursor = e >= 0 ? [160, 160] : undefined
        b.p = press ? [[160, 160]] : []
        b.a = [g]
        done = e >= g
        caption =
          x < g
            ? 'Observa el destello'
            : done
              ? 'Suelta: mismo intervalo'
              : press
                ? 'Repite la duración'
                : 'Ahora repite el intervalo'
        break
      }
      case 14:
        t = Math.min(g, x)
        done = x >= g
        b.a = [g]
        cursor = done ? [160, 160] : undefined
        press = done && x < g + 350
        caption = done ? 'Toca: agujas superpuestas' : 'Espera a que coincidan'
        break
      case 15: {
        const e = x - 650
        b.a = q.a.filter((n) => n <= e)
        done = b.a.length === 5 && e > 2300
        press = e >= 0 && e <= 2200 && e % 500 < 170
        cursor = press ? [v.y, 160] : undefined
        caption = done
          ? 'Cinco toques equidistantes'
          : 'Toca al mismo ritmo · ' + b.a.length + '/5'
        break
      }
      case 16:
        t = Math.min(x, 8 * g)
        b.a = q.a.filter((n) => n <= t)
        done = x >= 8 * g
        press = t >= 4 * g && t < 8 * g && t % g < Math.min(180, g / 2)
        cursor = press ? [160, 160] : undefined
        caption =
          t < 4 * g
            ? 'Observa los cuatro pulsos'
            : done
              ? 'Cuatro toques al mismo ritmo'
              : 'Continúa el ritmo · ' + b.a.length + '/4'
        break
      case 17:
        b.a = [g * k]
        dragged([v.x + (v.w * b.a[0]) / 100, v.y])
        caption = end ? 'Porcentaje alcanzado' : 'Desliza hasta ' + g + ' %'
        break
      case 18:
        b.a = [mix(14, g, k)]
        dragged([236 + b.a[0], 150])
        caption = end ? 'Círculos del mismo tamaño' : 'Ajusta el radio derecho'
        break
      case 19:
        b.a = [g * k]
        dragged([160, 265 - 2.1 * b.a[0]])
        caption = end ? 'Nivel alcanzado' : 'Sube el agua hasta ' + g + ' %'
        break
      case 20:
        answer = x < 2800 ? '' : String(g)
        cursor = x < 2800 ? v.dots[Math.min(6, Math.floor(x / 400))] : undefined
        done = end
        caption =
          x < 2800 ? 'Cuenta cada punto' : 'Escribe ' + g + ' y comprueba'
        break
      case 21:
      case 22: {
        const start = b.a.slice(),
          n = start.length,
          step = 2500 / n
        slider = Math.min(n - 1, Math.max(0, Math.floor((x - 650) / step)))
        b.a = start.map((value, i) =>
          mix(value, q.a[i], (x - 650 - step * i) / step),
        )
        press = x >= 650 && !end
        done = end
        caption = end
          ? 'Los colores coinciden'
          : id === 21
            ? 'Ajusta la barra de brillo'
            : 'Ajusta ' + ['rojo', 'verde', 'azul'][slider]
        break
      }
      case 23:
        t = Math.min(2000, x)
        done = x >= 2000
        b.p = done ? [v.c] : []
        cursor = done ? v.c : undefined
        press = x >= 2000 && x < 2300
        caption =
          x < 1100
            ? 'Memoriza el punto'
            : done
              ? 'Toca donde estaba'
              : 'Recuerda su posición'
        break
      case 24: {
        const step = 2500 / 3,
          i = Math.min(2, Math.max(0, Math.floor((x - 650) / step)))
        b.p = b.p.map((p, j) => point(p, q.p[j], (x - 650 - step * j) / step))
        dragged(b.p[i])
        caption = end
          ? 'Tres distancias iguales'
          : 'Mueve la bola ' + (i + 1) + ' de 3'
        break
      }
      case 25:
      case 30:
        b.p = [point(b.p[0], v.c, k)]
        dragged(b.p[0])
        caption = end ? 'Encaje perfecto' : 'Desliza hasta hacerlos coincidir'
        break
      case 26:
        b.a = [mix(v.tilt, 0, k)]
        dragged(polar([160, 160], 108, 90 + b.a[0]))
        caption = end ? 'Cuadro nivelado' : 'Gira hasta dejarlo horizontal'
        break
      case 27:
      case 29: {
        const target =
          id === 27
            ? (Math.acos((160 - g) / 134) * 490) / v.speed
            : ((Math.PI / 2) * 700) / v.speed
        t = Math.min(target, x)
        done = x >= target
        b.a = [moving(v, t)]
        cursor = done ? (id === 27 ? [g, v.y] : [v.y, 61]) : undefined
        press = done && x < target + 350
        caption = done
          ? '¡Toca ahora!'
          : id === 27
            ? 'Espera a que coincidan'
            : 'Espera a la máxima altura'
        break
      }
    }
  return { b, t, cursor, press, done, caption, slider, answer }
}
