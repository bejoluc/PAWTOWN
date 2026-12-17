import { expect, it } from 'vitest'
import { parseProfile, coins, validName } from './save'
const valid = { name: 'Łatka 1', breed: 'corgi', met: ['kenzo'], best: 4 }
it('round trips a Polish nickname and rebuilds the award from the high score', () => {
  const parsed = parseProfile(JSON.stringify({ ...valid, coins: 9000 }))!
  expect(parsed).toEqual(valid)
  expect(coins(parsed)).toBe(20)
  expect(coins({ ...parsed, best: null })).toBe(0)
})
it('rejects broken saves, unexpected identifiers and scores', () => {
  expect(parseProfile('{')).toBeNull()
  for (const extra of [
    { breed: '__proto__' },
    { name: 42 },
    { met: ['loki'] },
    { met: ['kenzo', 'kenzo'] },
    { best: 99 },
    { best: -1 },
    { best: 2.5 },
    { best: '6' },
  ]) {
    expect(parseProfile(JSON.stringify({ ...valid, ...extra }))).toBeNull()
  }
})
it('rejects empty names, markup, bidi controls and overly long names', () => {
  for (const bad of ['', '<img>', 'a\u202eb', 'Ł'.repeat(15), ' two', ' '])
    expect(validName(bad)).toBe(false)
})
