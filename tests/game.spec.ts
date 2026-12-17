import { test, expect, type Page } from '@playwright/test'
import { profileKey, preferencesKey } from '../src/save'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const player = (page: Page) => page.locator('[data-dog="player"]')
const position = (page: Page) => player(page).evaluate((el) => el.getBoundingClientRect().x)
const saved = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), profileKey)
const failures = new Map<Page, string[]>()

test.beforeEach(async ({ page }) => {
  const messages: string[] = []
  failures.set(page, messages)
  page.on('pageerror', (error) => messages.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') messages.push(message.text())
  })
  await page.goto('/')
})

test.afterEach(async ({ page }) => {
  expect(failures.get(page)).toEqual([])
  failures.delete(page)
})

async function enter(page: Page) {
  await button(page, 'Zagraj').click()
  await page.getByLabel('Pseudonim').fill('Łatka')
  await button(page, 'Wejdź do gry').click()
  await expect(button(page, 'Poznaj Kenza')).toBeVisible()
}

async function playRound(page: Page) {
  await button(page, 'Zagraj w AstroQuiz').click()
  for (const answer of ['Mars', 'Jowisz', 'Saturn', 'Uran', 'Wenus', 'Tytan']) {
    await button(page, answer).click()
    await expect(page.getByRole('status')).toContainText('Zgadza się')
    await button(page, answer === 'Tytan' ? 'Zobacz wynik' : 'Dalej').click()
  }
  await expect(page.getByText('Wynik 6 / 6')).toBeVisible()
}

test('choose a breed after a quiz, validate name, move and meet the guide', async ({ page }) => {
  await button(page, 'Jak grać?').click()
  await page.keyboard.press('Escape')
  await button(page, 'Zagraj').click()
  await expect(page.locator('.breeds button')).toHaveCount(8)
  await page.getByText('Jaki z ciebie pies? Zrób quiz').click()
  for (let n = 0; n < 12; n++) {
    await expect(page.locator('.progress')).toContainText('Pytanie ' + (n + 1) + ' z 12')
    await page.locator('.options button').first().click()
  }
  await expect(page.getByRole('status')).toContainText('Pasuje do ciebie')
  await button(page, 'Jamnik').click()
  await page.getByLabel('Pseudonim').fill('<script>')
  await button(page, 'Wejdź do gry').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Pseudonim').fill('Plamka')
  await button(page, 'Wejdź do gry').click()
  await expect(button(page, 'Poznaj Kenza')).toBeVisible()
  expect((await saved(page)).breed).toBe('dachshund')
  const x = await position(page)
  await page.keyboard.down('a')
  await expect.poll(() => position(page)).toBeLessThan(x - 30)
  await page.keyboard.up('a')
  await page.keyboard.down('ArrowRight')
  await expect.poll(() => position(page)).toBeGreaterThan(x)
  await page.keyboard.up('ArrowRight')
  await button(page, 'Poznaj Kenza').click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Kenzo · NPC')
  await button(page, 'Dlaczego Saturn?').click()
  await expect(page.locator('.speech')).toContainText('pierścienie')
  await page.keyboard.press('Escape')
  expect((await saved(page)).met).toEqual(['kenzo'])
  await page.keyboard.press('e')
  await expect(page.locator('.speech')).toContainText('O, jesteś!')
})

test('win once, reload and repeat without doubling coins, edit and erase', async ({ page }) => {
  await enter(page)
  await button(page, 'Rozmowa · Kenzo (NPC)').click()
  await playRound(page)
  await expect(page.getByText('+20 monet')).toBeVisible()
  await page.reload()
  await button(page, 'Kontynuuj').click()
  await expect(page.locator('.balance')).toHaveText('20')
  await button(page, 'Rozmowa · Kenzo (NPC)').click()
  await playRound(page)
  await expect(page.getByText('Nagroda już odebrana')).toBeVisible()
  await button(page, 'Wróć na plac').click()
  await expect(page.locator('.balance')).toHaveText('20')
  await button(page, 'Mój profil').click()
  await button(page, 'Zmień postać').click()
  await button(page, 'Husky').click()
  await button(page, 'Zapisz').click()
  expect(await saved(page)).toEqual({ name: 'Łatka', breed: 'husky', best: 6, met: ['kenzo'] })
  await button(page, 'Ustawienia').click()
  await button(page, 'Usuń lokalny profil').click()
  await button(page, 'Anuluj').click()
  expect(await saved(page)).not.toBeNull()
  await button(page, 'Usuń lokalny profil').click()
  await button(page, 'Usuń profil').click()
  await expect(button(page, 'Zagraj')).toBeVisible()
  expect(await saved(page)).toBeNull()
})

test('settings persist and damaged profile is preserved', async ({ page }) => {
  await page.evaluate(
    ([key, settings]) => {
      localStorage.setItem(key, '{broken')
      localStorage.setItem(settings, '{broken')
    },
    [profileKey, preferencesKey],
  )
  await page.reload()
  await expect(page.getByRole('status')).toContainText('Uszkodzony')
  await button(page, 'Wyłącz dźwięk').click()
  await button(page, 'Ustawienia').click()
  await page.getByLabel('Ogranicz animacje').check()
  await page.keyboard.press('Escape')
  await enter(page)
  await page.reload()
  await expect(button(page, 'Włącz dźwięk')).toBeVisible()
  await expect(page.locator('main')).toHaveClass('reduced')
  expect(await page.evaluate((key) => localStorage.getItem(key), profileKey)).toBe('{broken')
})

test('walk to other residents and return to the town after visiting the menu', async ({ page }) => {
  await enter(page)
  for (const name of ['Biscuit', 'Mochi']) {
    await button(page, 'Mój profil').click()
    await page.getByText('Odwiedź · ' + name).click()
    await expect(page.getByRole('dialog')).toHaveAccessibleName(name + ' · NPC', { timeout: 8000 })
    await button(page, 'Do zobaczenia!').click()
  }
  await button(page, 'Ustawienia').click()
  await button(page, 'Ekran startowy').click()
  await button(page, 'Kontynuuj').click()
  await expect(button(page, 'Poznaj Kenza')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(1)
  expect((await saved(page)).met).toEqual(['biscuit', 'mochi'])
})

test('inspect the cafe clue and approach its owner', async ({ page }) => {
  await enter(page)
  await button(page, 'Kawiarnia Biscuita').click()
  await expect(page.getByRole('dialog')).toContainText('cynamonem')
  await button(page, 'Odwiedź · Biscuit').click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Biscuit · NPC')
})

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('tap to walk, visit Kenzo and turn the phone', async ({ page }) => {
    await button(page, 'Zagraj').tap()
    await button(page, 'Mops').tap()
    await page.getByLabel('Pseudonim').fill('Bąbel')
    await button(page, 'Wejdź do gry').tap()
    await expect(player(page)).toBeVisible()
    const y = await player(page).evaluate((el) => el.getBoundingClientRect().y)
    await page.touchscreen.tap(188, 310)
    await expect
      .poll(() => player(page).evaluate((el) => el.getBoundingClientRect().y))
      .toBeLessThan(y - 40)
    await button(page, 'Poznaj Kenza').tap()
    await expect(page.getByRole('dialog')).toHaveAccessibleName('Kenzo · NPC')
    await page.setViewportSize({ width: 844, height: 390 })
    await button(page, 'Do zobaczenia!').tap()
    await expect.poll(() => page.locator('canvas').evaluate((el) => el.clientWidth)).toBe(844)
    await expect(player(page)).toBeInViewport()
  })
})
