import { expect, it } from 'vitest'
import { buy, consume, finishHunt, finishQuiz, productIds, products } from './economy'
import { createProfile, parseProfile } from './save'

const start = () => createProfile('Łatka', 'corgi')

it('keeps the catalog unique and affordable after either activity', () => {
  expect(new Set(productIds).size).toBe(productIds.length)
  expect(productIds.map((id) => products[id].price)).toEqual([5, 6, 8])
  for (const id of productIds) {
    for (const profile of [finishQuiz(start(), 4), finishHunt(start())]) {
      const next = buy(profile, id)
      expect(next.balance).toBe(profile.balance - products[id].price)
      expect(next.inventory[id]).toBe(1)
      expect(next.lastOrder).toBe(id)
      expect(profile.inventory[id]).toBe(0)
    }
  }
})

it('rejects unknown and inherited keys, non-string ids and unavailable items', () => {
  const profile = finishHunt(start())
  for (const bad of ['missing', '__proto__', 'constructor', ['cookie'], undefined, 0, null]) {
    expect(buy(profile, bad)).toBe(profile)
    expect(consume(profile, bad)).toBe(profile)
  }
  expect(consume(profile, 'treat')).toBe(profile)
  const poor = buy(profile, 'treat')
  expect(poor.balance).toBe(4)
  expect(buy(poor, 'cookie')).toBe(poor)
  expect(poor.lastOrder).toBe('treat')
})

it('uses exactly one item without refunding or forgetting the order', () => {
  const after = buy(buy(finishHunt(start()), 'coffee'), 'coffee')
  expect(after.inventory.coffee).toBe(2)
  const once = consume(after, 'coffee')
  expect(once.inventory.coffee).toBe(1)
  const empty = consume(once, 'coffee')
  expect(empty).toMatchObject({ balance: 0, lastOrder: 'coffee', inventory: { coffee: 0 } })
  expect(consume(empty, 'coffee')).toBe(empty)
  expect(parseProfile(JSON.stringify(empty))).toEqual(empty)
})

it('rejects scores outside a single round and distinguishes a zero score from no round', () => {
  const profile = start()
  for (const score of [-1, 0.5, 7, 24, NaN, Infinity]) expect(finishQuiz(profile, score)).toBe(profile)
  const zero = finishQuiz(profile, 0)
  expect(zero.best).toBe(0)
  const fail = finishQuiz(zero, 3)
  expect(finishQuiz(fail, 1)).toBe(fail)
  expect(fail.balance).toBe(0)
  expect(finishQuiz(fail, 4).balance).toBe(20)
})

it('pays each activity once across spending, reload, improved scores and repeat completions', () => {
  const pass = finishQuiz(start(), 4)
  expect(finishQuiz(pass, 4)).toBe(pass)
  const both = finishHunt(pass)
  expect(both.balance).toBe(32)
  expect(finishHunt(both)).toBe(both)
  expect(finishQuiz(finishHunt(start()), 4)).toEqual(both)
  let spent = both
  for (const id of ['coffee', 'coffee', 'cookie', 'cookie', 'cookie', 'cookie']) spent = buy(spent, id)
  expect(spent.balance).toBe(0)
  const loaded = parseProfile(JSON.stringify(spent))!
  const better = finishQuiz(loaded, 6)
  expect(better.best).toBe(6)
  expect(finishHunt(better)).toBe(better)
  expect(better.balance).toBe(0)
  expect(better.rewards).toEqual({ astro: true, bones: true })
  expect(buy(better, 'cookie')).toBe(better)
})
