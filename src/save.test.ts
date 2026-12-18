import { afterEach, expect, it, vi } from 'vitest'
import { buy, finishHunt, finishQuiz } from './economy'
import { parseProfile, coins, validName, createProfile, persist, profileKey, readSave } from './save'

const valid = { name: 'Łatka 1', breed: 'corgi', met: ['kenzo'], best: 4 }
const parse = (data: unknown) => parseProfile(JSON.stringify(data))
const won = () => finishQuiz(createProfile('Łatka', 'corgi'), 4)

afterEach(() => {
  vi.unstubAllGlobals()
})

it.each([null, 0, 3, 4, 6])('migrates a v0.1.x profile with record %s only once', (best) => {
  const old = { ...valid, best }
  const migrated = parse({ ...old, coins: 9000 })!
  const passed = (best ?? 0) >= 4
  expect(migrated).toEqual({
    ...old,
    version: 2,
    rewards: { astro: passed, bones: false },
    balance: passed ? 20 : 0,
    inventory: { cookie: 0, coffee: 0, treat: 0 },
    lastOrder: null,
    topics: {},
  })
  expect(coins(migrated)).toBe(passed ? 20 : 0)
  expect(parse(migrated)).toEqual(migrated)
  expect(finishQuiz(migrated, 6).balance).toBe(20)
})

it('keeps the record and one approved topic per NPC after using both rewards', () => {
  const profile = {
    ...buy(finishHunt(won()), 'cookie'),
    met: ['mochi', 'biscuit', 'kenzo'],
    topics: { mochi: 'place', biscuit: 'tip', kenzo: 'interests' },
  }
  expect(parse({ ...profile, chat: 'raw text' })).toEqual(profile)
  expect(coins(parse(profile)!)).toBe(27)
})

it('rejects broken saves, unexpected identifiers and scores', () => {
  expect(parseProfile('{')).toBeNull()
  expect(parse(null)).toBeNull()
  for (const extra of [
    { breed: '__proto__' },
    { name: 42 },
    { met: ['loki'] },
    { met: ['kenzo', 'kenzo'] },
    { best: 7 },
    { best: -1 },
    { best: 2.5 },
    { best: '6' },
  ]) {
    expect(parse({ ...valid, ...extra })).toBeNull()
  }
})

it('never treats a damaged newer profile as a legacy score to mint coins', () => {
  expect(parse({ ...valid, balance: 0 })).toBeNull()
  expect(parse({ ...valid, version: 2 })).toBeNull()
  for (const version of [undefined, null, 3, '2']) expect(parse({ ...won(), version })).toBeNull()
})

it('rejects inconsistent rewards, impossible stock, malformed memory and invalid balances', () => {
  const profile = won()
  for (const extra of [
    { balance: -1 },
    { balance: 1.5 },
    { balance: '20' },
    { balance: 21 },
    { rewards: { astro: false, bones: false } },
    { rewards: { astro: true, bones: 1 } },
    { best: 3 },
    { inventory: { cookie: 0 } },
    { inventory: { ...profile.inventory, unknown: 0 } },
    { inventory: { ...profile.inventory, coffee: -1 } },
    { inventory: { ...profile.inventory, treat: 0.5 } },
    { inventory: { ...profile.inventory, cookie: 1 } },
    { lastOrder: 'constructor' },
    { lastOrder: 'cookie' },
    { topics: null },
    { topics: [] },
    { topics: { kenzo: 'raw text' } },
    { topics: { ghost: 'tip' } },
  ]) {
    expect(parse({ ...profile, ...extra })).toBeNull()
  }
})

it('keeps legacy data untouched on read, then saves a validated snapshot under the same key', () => {
  const raw = JSON.stringify(valid)
  const setItem = vi.fn()
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (key === profileKey ? raw : null),
    setItem,
  })
  const { profile } = readSave()
  expect(setItem).not.toHaveBeenCalled()
  const order = buy(profile!, 'cookie')
  expect(persist(profileKey, order)).toBe(true)
  expect(setItem).toHaveBeenCalledWith(profileKey, JSON.stringify(order))
  expect(persist(profileKey, { ...order, balance: -1 })).toBe(false)
  expect(setItem).toHaveBeenCalledTimes(1)
})

it('preserves the damaged save warning even when reading preferences fails', () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
  vi.stubGlobal('localStorage', {
    getItem(key: string) {
      if (key === profileKey) return '{'
      throw new Error('Storage unavailable')
    },
  })
  expect(readSave()).toMatchObject({ profile: null, offline: true, invalid: true })
})

it('rejects empty names, markup, bidi controls and overly long names', () => {
  for (const bad of ['', '<img>', 'a\u202eb', 'Ł'.repeat(15), ' two', ' '])
    expect(validName(bad)).toBe(false)
})
