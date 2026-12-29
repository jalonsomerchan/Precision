import { test, expect, type Page } from '@playwright/test'
import { games } from '../src/game'
test('30 pruebas completas con controles y resultados', async ({ page }) => {
  test.setTimeout(110000)
  page.setDefaultTimeout(4000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/')
  await page.locator('.modes button').last().click()
  for (const { name, id } of games) {
    await test.step(name, async () => {
      await page.locator('.row').filter({ hasText: name }).first().click()
      await expect(page.locator('h1')).toHaveText(name)
      await complete(page, id)
      await page.getByText('Elegir otra prueba').click()
    })
  }
  expect(errors).toEqual([])
  await page.reload()
  await page.getByLabel('Estadísticas').click()
  await expect(page.locator('.metrics b').nth(1)).toHaveText('30')
})
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1366, 768],
  [844, 390],
]) {
  test('sin desbordamiento ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.locator('.hero').waitFor()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
    await page.locator('.hero').tap()
    const box = (await page.locator('.board').boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(height)
    const name = await page.locator('h1').innerText()
    await page.reload()
    await page.locator('.resume').tap()
    await expect(page.locator('h1')).toHaveText(name)
  })
}
test('arranque sin conexión', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.cats button')).toHaveCount(4)
})

async function complete(page: Page, id: number) {
  const board = page.locator('.board')
  await expect(board.locator('[data-tutorial]')).toHaveAttribute(
    'data-tutorial',
    String(id),
  )
  await expect(page.locator('.tutorial-instruction small')).not.toBeEmpty()
  const r = (await board.boundingBox())!
  await page.getByText('Empezar', { exact: true }).tap()
  await expect(board).toHaveCSS('touch-action', 'none')
  await expect(board.locator('[data-tutorial]')).toHaveCount(0)
  const rect = (await board.boundingBox())!
  expect(rect.width).toBe(r.width)
  const { x, y, width: w } = rect
  if (id === 20) await page.locator('input').fill('24')
  else if (id === 21 || id === 22) await page.locator('input').first().tap()
  else if ([3, 11, 14, 15, 16, 23, 27, 29].includes(id)) {
    if (id === 23 || id === 16)
      await page.waitForTimeout(id === 16 ? 3050 : 1200)
    for (let i = 0; i < (id === 15 ? 5 : id === 16 ? 4 : 1); i++)
      await page.touchscreen.tap(x + w / 2, y + w / 2)
  } else {
    if (id === 13) await page.waitForTimeout(2900)
    await page.mouse.move(x + 20, y + 65)
    await page.mouse.down()
    await page.mouse.move(x + w - 20, y + w - 65, { steps: 5 })
    await page.mouse.up()
  }
  if ([4, 9, 17, 18, 19, 20, 21, 22, 24, 25, 26, 30].includes(id))
    await page.getByText('Comprobar', { exact: true }).click()
  await expect(page.locator('.meter')).toBeVisible()
}

test('desafío difícil, resumen y récord persistente', async ({ page }) => {
  test.setTimeout(80000)
  await page.goto('/')
  await page.locator('.modes button').first().click()
  await page.getByText('Difícil', { exact: true }).click()
  await page.getByText('Jugar desafío').click()
  const seen = new Set()
  for (let i = 0; i < 10; i++) {
    const title = await page.locator('.session h1').innerText()
    seen.add(title)
    await complete(page, games.find((g) => g.name === title)!.id)
    await page
      .getByText(i === 9 ? 'Ver resumen' : 'Siguiente', { exact: true })
      .click()
  }
  expect(seen.size).toBe(10)
  await expect(page.locator('.summary')).toHaveCount(10)
  const total = (await page.locator('.summary b').allTextContents()).reduce(
    (a, b) => a + parseInt(b),
    0,
  )
  await expect(page.locator('.session h2')).toHaveText(
    total + ' / 1.000 puntos',
  )
  await page.reload()
  await page.getByLabel('Estadísticas').click()
  await expect(page.locator('.metrics b').nth(2)).toHaveText(total + ' / 1000')
})
test('arrastre táctil sin desplazamiento y división perfecta', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.locator('.cats button').first().tap()
  await page.locator('.row').first().tap()
  await page.getByText('Empezar', { exact: true }).tap()
  const active = page.locator('.session .status')
  await expect(active).toBeVisible()
  const shape = page.locator('.board [data-shape]')
  const first = await shape.getAttribute('data-shape')
  const figure = await shape.boundingBox()
  const client = await context.newCDPSession(page)
  const x = figure!.x + figure!.width / 2
  const y = figure!.y
  const before = await page.evaluate(() => window.scrollY)
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y: y - 5 }],
  })
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x, y: y + figure!.height + 5 }],
  })
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await client.detach()
  await expect(page.locator('.meter')).toHaveText('100%')
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
  const repeat = page.getByRole('button', { name: 'Repetir', exact: true })
  await repeat.tap()
  await expect(repeat).toHaveCount(0)
  await expect(active).toBeVisible()
  await expect(page.getByText('Empezar', { exact: true })).toHaveCount(0)
  await expect(shape).toBeVisible()
  await expect(shape).not.toHaveAttribute('data-shape', first!)
  const second = await shape.getAttribute('data-shape')
  // Finish another round and activate the repeat button by touch.
  // Start inside the SVG's hit area: the board's rounded corners are clipped.
  const nextFigure = (await shape.boundingBox())!
  const middleY = nextFigure.y + nextFigure.height / 2
  await page.mouse.move(nextFigure.x - 5, middleY)
  await page.mouse.down()
  await page.mouse.move(nextFigure.x + nextFigure.width + 5, middleY, {
    steps: 5,
  })
  await page.mouse.up()
  await expect(page.locator('.meter')).toBeVisible()
  await repeat.tap()
  await expect(repeat).toHaveCount(0)
  await expect(active).toBeVisible()
  await expect(shape).toBeVisible()
  await expect(shape).not.toHaveAttribute('data-shape', second!)
})
test('la repetición de cuenta atrás inicia un reloj nuevo', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('.cats button').nth(1).tap()
  await page.locator('.row').first().tap()
  await page.getByText('Empezar', { exact: true }).tap()
  await page.locator('.board').tap()
  await page.getByText('Repetir', { exact: true }).tap()
  await expect(page.locator('.board text')).toHaveText(/^[3-7]\.\d{1}$/)
  await page.locator('.board').tap()
  await expect(page.locator('.meter')).toBeVisible()
})

test('tutorial animado no inicia ni puntúa la prueba y respeta animaciones desactivadas', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('.cats button').first().tap()
  await page.locator('.row').first().tap()
  const tutorial = page.locator('[data-tutorial="1"]')
  await expect(tutorial).toBeVisible()
  const first = await tutorial.innerHTML()
  await expect.poll(() => tutorial.innerHTML()).not.toBe(first)
  await page.locator('.board').tap()
  await expect(page.getByText('Empezar', { exact: true })).toBeVisible()
  await expect(page.locator('.meter')).toHaveCount(0)
  await page.getByLabel('Salir').tap()
  await page.getByLabel('Ajustes').tap()
  await page.getByRole('switch', { name: 'Animaciones' }).tap()
  await page.getByLabel('Volver').tap()
  await page.locator('.resume').tap()
  await expect(tutorial).toBeVisible()
  const staticFrame = await tutorial.innerHTML()
  await page.waitForTimeout(300)
  expect(await tutorial.innerHTML()).toBe(staticFrame)
  await page.getByLabel('Reproducir ejemplo').tap()
  await expect(tutorial.locator('[data-gesture="press"]')).toBeVisible()
  await page.getByLabel('Pausar ejemplo').tap()
  const paused = await tutorial.innerHTML()
  await page.waitForTimeout(200)
  expect(await tutorial.innerHTML()).toBe(paused)
  await page.getByLabel('Repetir ejemplo').tap()
  await expect(tutorial.locator('[data-gesture="hover"]')).toBeVisible()
  await expect(page.locator('.meter')).toHaveCount(0)
  await page.getByText('Empezar', { exact: true }).tap()
  await expect(tutorial).toHaveCount(0)
})
