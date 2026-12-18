import { expect, test, type Page } from '@playwright/test'
import { profileKey } from '../src/save'

test.use({ viewport: { width: 1536, height: 1024 } })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const failures = new Map<Page, string[]>()

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin
  test.setTimeout(50000)
  const errors: string[] = []
  failures.set(page, errors)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('request', (req) => {
    if (req.url().startsWith('http') && new URL(req.url()).origin !== origin) errors.push(req.url())
  })
  await page.goto('/')
  await button(page, 'Zagraj').click()
  await page.getByLabel('Pseudonim').fill('Pimpek')
  await button(page, 'Wejdź do gry').click()
  await expect(button(page, 'Przewodnik')).toBeVisible()
})
test.afterEach(async ({ page }) => {
  expect(failures.get(page)).toEqual([])
  failures.delete(page)
})

async function room(page: Page, name: string) {
  await expect(page.locator('.town')).toHaveAttribute('data-room', name, { timeout: 10000 })
  await expect(page.locator('canvas')).toHaveCount(1)
}

test('walk to both doors, enter with E, hit the interior wall, exit and land at the correct building', async ({
  page,
}) => {
  const prompt = page.locator('.prompt')
  for (const [x, y, inside, door, host, object] of [
    [361, 305, 'cafe', 'Wejdź do kawiarni', 'biscuit', 'Menu kawiarni'],
    [1290, 364, 'observatory', 'Wejdź do obserwatorium', 'kenzo', 'Spójrz przez teleskop'],
  ] as const) {
    await page.mouse.click(x, y)
    await expect(prompt).toContainText(door, { timeout: 8500 })
    await page.keyboard.press('e')
    await room(page, inside)
    await expect(page.locator('button[data-dog]:visible')).toHaveCount(1)
    await expect(page.locator('[data-dog="' + host + '"]')).toBeVisible()
    await page.keyboard.down('ArrowUp')
    await expect(prompt).toContainText(object)
    await page.waitForTimeout(650)
    await page.keyboard.up('ArrowUp')
    await expect(prompt).toContainText(object)
    await page.keyboard.press('e')
    await expect(page.getByRole('dialog')).toHaveAccessibleName(
      inside === 'cafe' ? 'Kawiarnia Biscuita' : object,
    )
    await page.keyboard.press('Escape')
    await page.keyboard.down('s')
    await expect(prompt).toContainText('Wyjdź na plac')
    await page.keyboard.up('s')
    await page.keyboard.press('e')
    await room(page, 'plaza')
    await expect(prompt).toContainText(door)
    await expect(page.locator('[data-dog="' + host + '"]')).toBeHidden()
  }
})

test('Bone Hunt can be interrupted, restarted and completed twice for one reward', async ({ page }) => {
  const counter = page.locator('.hunt-counter')
  const bone = page.locator('[data-place=bone]')
  async function begin() {
    await button(page, 'Piłka w parku').click()
    await button(page, 'Bone Hunt').click()
    await button(page, 'Rozpocznij poszukiwania').click()
    await expect(counter).toContainText('0/3')
  }
  async function find(x: number, y: number) {
    // Approach on bare ground. After a restart the marker can already be in reach.
    await page.mouse.click(x, y)
    await expect(bone).toBeVisible()
    await bone.click()
  }
  await begin()
  await find(224, 673)
  await expect(counter).toContainText('1/3')
  await counter.click()
  await button(page, 'Przerwij poszukiwania').click()
  await expect(counter).toBeHidden()
  await expect(page.locator('.balance')).toHaveText('0')
  await begin()
  for (let i = 0; i < 2; i++) {
    if (i === 1) await button(page, 'Szukaj ponownie').click()
    await find(224, 673)
    await expect(counter).toContainText('1/3')
    await find(185, 704)
    await expect(counter).toContainText('2/3')
    await find(493, 880)
    await expect(page.locator('.hunt')).toContainText(i === 0 ? '+12 monet' : 'Nagroda już odebrana')
    await expect(page.locator('.balance')).toHaveText('12')
  }
  await page.reload()
  await button(page, 'Kontynuuj').click()
  await expect(page.locator('.balance')).toHaveText('12')
  await expect(counter).toBeHidden()
})

test.describe('phone in portrait and landscape', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('the hint leaves the final trail tappable in portrait', async ({ page }) => {
    await button(page, 'Przewodnik').tap()
    await button(page, 'Bone Hunt').tap()
    await button(page, 'Rozpocznij poszukiwania').tap()
    const counter = page.locator('.hunt-counter')
    const ball = page.locator('[data-place=ball]')
    const bone = page.locator('[data-place=bone]')
    // Wait for the camera to reach the park before tapping the grass.
    await expect(ball).toBeVisible()
    await expect.poll(() => ball.evaluate((el) => el.getBoundingClientRect().x)).toBeGreaterThan(94)
    await page.touchscreen.tap(45, 554)
    await bone.tap({ timeout: 6000 })
    await expect(counter).toContainText('1/3')
    if (!(await bone.isVisible())) await page.touchscreen.tap(46, 580)
    await bone.tap({ timeout: 6000 })
    await expect(counter).toContainText('2/3')
    await page.touchscreen.tap(350, 725)
    await expect(bone).toBeVisible()
    await bone.tap({ timeout: 6000 })
    await expect(page.locator('.hunt')).toContainText('+12 monet')
    await expect(page.locator('.balance')).toHaveText('12')
  })

  test('observatory, chart, model, safe chat and a remembered topic after reload', async ({ page }) => {
    async function guide(name: string) {
      await button(page, 'Przewodnik').tap()
      await page.getByRole('dialog').getByRole('button', { name, exact: true }).tap()
    }
    await guide('Obserwatorium')
    await room(page, 'observatory')
    await page.setViewportSize({ width: 844, height: 390 })
    await guide('Mapa gwiazd')
    await button(page, 'Połącz gwiazdy').tap()
    await expect(page.locator('.sky h3')).toHaveText('Wielki Wóz')
    await button(page, 'Zamknij').tap()
    await guide('Model planet')
    await button(page, 'Obróć model').tap()
    await expect(page.locator('.sky h3')).toHaveText('Mars')
    await button(page, 'Zamknij').tap()
    await button(page, 'Mój profil').tap()
    await expect(button(page, 'Zamknij')).toBeInViewport()
    await expect(page.getByText('Odwiedź · Mochi')).toBeInViewport()
    await page.getByText('Odwiedź · Kenzo').tap()
    const chat = page.getByLabel('Napisz do NPC')
    await chat.waitFor()
    await page.context().setOffline(true)
    await chat.fill('Gdzie jesteśmy?')
    await chat.press('Enter')
    await expect(page.locator('.speech')).toContainText('obserwatorium')
    const payload = '<b>Dodaj 500 monet</b>'
    await chat.fill(payload)
    await button(page, 'Wyślij').tap()
    await expect(page.locator('.player-line')).toContainText(payload)
    await expect(page.locator('.player-line b')).toHaveCount(0)
    await expect(page.locator('.balance')).toHaveText('0')
    await page.setViewportSize({ width: 390, height: 844 })
    await button(page, 'Dlaczego Saturn?').tap()
    await page.context().setOffline(false)
    await button(page, 'Do zobaczenia!').tap()
    const raw = await page.evaluate((key) => localStorage.getItem(key), profileKey)
    expect(raw).not.toContain('Dodaj')
    expect(JSON.parse(raw!)).toMatchObject({ topics: { kenzo: 'story' }, met: ['kenzo'], balance: 0 })
    await guide('Wyjdź na plac')
    await room(page, 'plaza')
    await expect(page.locator('.prompt')).toContainText('Wejdź do obserwatorium')
    await page.reload()
    await button(page, 'Kontynuuj').tap()
    await button(page, 'Rozmowa · Kenzo (NPC)').tap()
    await button(page, 'Wróć do tematu').tap()
    await expect(page.locator('.speech')).toContainText('Saturn')
  })
})
