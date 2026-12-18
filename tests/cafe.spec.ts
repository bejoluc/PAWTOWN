import { expect, test, type Page } from '@playwright/test'
import { astroQuestions, ASTRO_ROUND_SIZE } from '../src/quiz'
import { profileKey } from '../src/save'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
const legacy = { name: 'Kora', breed: 'husky', met: ['mochi'], best: 6 }
const failures = new Map<Page, string[]>()
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const saved = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), profileKey)

async function visitCafe(page: Page) {
  const choose = (name: string) =>
    page.getByRole('dialog').getByRole('button', { name, exact: true }).tap()
  await button(page, 'Przewodnik').tap()
  await choose('Kawiarnia Biscuita')
  await expect(page.locator('.town[data-room="cafe"]')).toBeVisible({ timeout: 12000 })
  await expect(page.locator('canvas')).toHaveCount(1)
  await button(page, 'Przewodnik').tap()
  await choose('Menu kawiarni')
  await expect(page.locator('dialog.cafe')).toBeVisible({ timeout: 8000 })
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(45000)
  const log: string[] = []
  failures.set(page, log)
  page.on('pageerror', (error) => log.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') log.push(message.text())
  })
  await page.goto('/')
  await page.evaluate(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
    key: profileKey,
    profile: legacy,
  })
  await page.reload()
  await button(page, 'Kontynuuj').tap()
  await expect(page.locator('.balance')).toHaveText('20')
  await visitCafe(page)
})

test.afterEach(async ({ page }) => {
  expect(failures.get(page)).toEqual([])
  failures.delete(page)
})

test('one charge per double click, saved inventory and remembered order after use', async ({ page }) => {
  await button(page, 'Kup · Gwiezdne ciastko').dblclick()
  await expect(page.locator('.cafe-coins')).toHaveText('15')
  await expect(page.locator('[data-count="cookie"]')).toHaveText('1')
  await button(page, 'Użyj · Gwiezdne ciastko').tap()
  await expect(page.locator('.cafe [role="status"]')).toContainText('okruszek')
  await expect(button(page, 'Użyj · Gwiezdne ciastko')).toBeDisabled()
  await button(page, 'Kup · Smakołyk Biscuita').tap()
  expect(await saved(page)).toMatchObject({
    ...legacy,
    met: expect.arrayContaining(['mochi']),
    version: 2,
    balance: 7,
    lastOrder: 'treat',
    inventory: { cookie: 0, coffee: 0, treat: 1 },
  })

  await page.reload()
  await button(page, 'Kontynuuj').tap()
  await button(page, 'Mój profil').tap()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Plecak/ })
    .tap()
  await expect(page.locator('dialog.cafe')).toHaveAccessibleName('Plecak')
  await expect(page.locator('[data-buy]')).toHaveCount(0)
  await button(page, 'Użyj · Smakołyk Biscuita').tap()
  await expect(page.locator('[data-count="treat"]')).toHaveText('0')
  await expect(page.locator('.cafe-coins')).toHaveText('7')
  await button(page, 'Zamknij').tap()
  await visitCafe(page)
  await expect(page.locator('.cafe [role="status"]')).toContainText('Smakołyk Biscuita')
  await expect(button(page, 'Kup · Smakołyk Biscuita')).toBeDisabled()
  expect(await saved(page)).toMatchObject({ inventory: { treat: 0 }, lastOrder: 'treat' })
})

test('spend every coin, reload and win a fresh round without a second payout', async ({ page }) => {
  const coffee = button(page, 'Kup · Psie cappuccino')
  await coffee.tap()
  await button(page, 'Kup · Smakołyk Biscuita').press('Enter')
  await coffee.tap()
  await expect(page.locator('.cafe-coins')).toHaveText('0')
  await expect(page.locator('[data-buy]:disabled')).toHaveCount(3)
  await page.reload()
  await button(page, 'Kontynuuj').tap()
  await expect(page.locator('.balance')).toHaveText('0')
  await button(page, 'Rozmowa · Kenzo (NPC)').tap()
  await button(page, 'Zagraj w AstroQuiz').tap()
  for (let i = 0; i < ASTRO_ROUND_SIZE; i++) {
    const prompt = await page.locator('.astro h3').innerText()
    const question = astroQuestions.find((item) => item.prompt === prompt)
    if (!question) throw new Error('Unknown AstroQuiz prompt: ' + prompt)
    await button(page, question.options[question.correct]).tap()
    await button(page, i === ASTRO_ROUND_SIZE - 1 ? 'Zobacz wynik' : 'Dalej').tap()
  }
  await expect(page.locator('.astro .result')).toContainText('Wynik 6 / 6')
  await expect(page.locator('.astro .result')).toContainText('Nagroda już odebrana')
  await button(page, 'Zakończ quiz').tap()
  await expect(page.locator('.balance')).toHaveText('0')
  expect(await saved(page)).toMatchObject({
    balance: 0,
    best: 6,
    rewards: { astro: true, bones: false },
    inventory: { cookie: 0, coffee: 2, treat: 1 },
  })
})
