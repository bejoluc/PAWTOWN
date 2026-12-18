import { test, expect, type Page } from '@playwright/test'
import { astroQuestions } from '../src/quiz'

const npc = (p: Page) => p.locator('[data-dog="kenzo"]')
const nameplate = (p: Page) => p.locator('[data-dog="player"]')
const position = (p: Page) => nameplate(p).evaluate((el) => el.getBoundingClientRect().x)
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const longName = 'W'.repeat(14)
const errors = new Map<Page, string[]>()

test.beforeEach(async ({ page }) => {
  const log: string[] = []
  errors.set(page, log)
  page.on('pageerror', (e) => log.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') log.push(m.text())
  })
  await page.goto('/')
})

test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
  errors.delete(page)
})

async function start(page: Page) {
  await button(page, 'Zagraj').click()
  await button(page, 'Husky').click()
  await page.getByLabel('Pseudonim').fill(longName)
  await button(page, 'Wejdź do gry').click()
  await expect(npc(page)).toBeVisible()
}

async function clearLabels(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll<HTMLElement>('[data-dog]')).filter(
          (el) => getComputedStyle(el).visibility === 'visible',
        )
        const bounds = labels.map((el) => el.getBoundingClientRect())
        for (const [i, t] of bounds.entries()) {
          if (t.x < 0 || t.y < 0 || t.right > innerWidth || t.bottom > innerHeight)
            return 'clipped ' + labels[i].dataset.dog
          for (const other of bounds.slice(0, i)) {
            if (t.x < other.right && t.right > other.x && t.y < other.bottom && t.bottom > other.y)
              return 'overlap'
          }
        }
        return labels.length > 0 ? 'ok' : 'empty'
      }),
    )
    .toBe('ok')
}

test('stop both keyboard motion and pending taps on blur, resume on fresh input', async ({ page }) => {
  await start(page)
  await page.keyboard.down('KeyA')
  await expect.poll(() => position(page)).toBeLessThan(480)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const stopped = await position(page)
  await page.evaluate(() =>
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', repeat: true })),
  )
  await page.waitForTimeout(300)
  expect(await position(page)).toBe(stopped)
  await page.keyboard.up('KeyA')
  await page.mouse.click(1000, 470)
  await expect.poll(() => position(page)).toBeGreaterThan(stopped + 16)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const interrupted = await position(page)
  await page.waitForTimeout(260)
  expect(await position(page)).toBe(interrupted)
  await page.keyboard.down('ArrowLeft')
  await expect.poll(() => position(page)).toBeLessThan(interrupted - 10)
  await page.keyboard.up('ArrowLeft')
})

test('keyboard returns to the opener and advances through AstroQuiz', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(button(page, 'Zagraj')).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(button(page, 'Zamknij')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Jak grać?')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Enter')
  for (let i = 0; i < 10; i++) await page.keyboard.press('Tab')
  await expect(page.getByLabel('Pseudonim')).toBeFocused()
  await page.keyboard.type('Star')
  await page.keyboard.press('Enter')
  await expect(npc(page)).toBeVisible()
  for (let i = 0; i < 16 && !(await npc(page).evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press('Tab')
  await expect(npc(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(button(page, 'Zamknij')).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('.astro h3')).toBeFocused()
  const prompt = await page.locator('.astro h3').innerText()
  const first = astroQuestions.find((q) => q.prompt === prompt)
  if (!first) throw new Error('Unknown AstroQuiz prompt: ' + prompt)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(page.locator('.astro .feedback')).toContainText(first.comment)
  await expect(page.locator('.astro .correct')).toHaveText(first.options[first.correct])
  await page.keyboard.press('Tab')
  await expect(button(page, 'Dalej')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.astro h3')).toBeFocused()
  await expect(page.locator('.astro .progress')).toContainText('2 / 6')
  await expect(page.locator('.astro h3')).not.toHaveText(prompt)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
})

test('preserve 0.1.0 progress and keep the mascot independent of player breed', async ({ page }) => {
  const old = { name: 'Zefir', breed: 'husky', met: ['mochi'], best: 5 }
  await page.evaluate((s) => localStorage.setItem('pawtown.profile.v1', JSON.stringify(s)), old)
  await page.reload()
  await button(page, 'Kontynuuj').click()
  await expect(page.locator('.balance')).toHaveText('20')
  await expect(page.locator('.avatar img')).toHaveAttribute('src', '/dogs/husky.webp')
  await npc(page).click()
  await expect(page.locator('.speech img')).toHaveAttribute('src', '/npcs/kenzo.webp')
  await expect(page.locator('.speech img')).toHaveJSProperty('naturalWidth', 320)
  await button(page, 'Zagraj w AstroQuiz').click()
  await page.locator('.astro .options button').first().click()
  await expect(page.locator('.feedback img')).toHaveAttribute('src', '/npcs/kenzo.webp')
  await page.keyboard.press('Escape')
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('pawtown.profile.v1')!)),
  ).toMatchObject({
    ...old,
    met: ['mochi', 'kenzo'],
    balance: 20,
    rewards: { astro: true, bones: false },
  })
})

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('tap the sprite, rotate during conversation and keep labels on screen', async ({ page }) => {
    await start(page)
    await clearLabels(page)
    await page.touchscreen.tap(333, 332)
    await expect(page.getByRole('dialog')).toHaveAccessibleName('Kenzo · NPC')
    await page.setViewportSize({ width: 568, height: 320 })
    await button(page, 'Do zobaczenia!').tap()
    for (const [width, height] of [
      [568, 320],
      [320, 568],
      [844, 390],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height })
      await expect.poll(() => page.locator('canvas').evaluate((el) => el.clientWidth)).toBe(width)
      await clearLabels(page)
      await expect(nameplate(page)).toHaveText(longName)
    }
    await button(page, 'Mój profil').tap()
    await expect(page.locator('.identity h3')).toHaveText(longName)
  })
})
