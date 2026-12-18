import { describe, expect, it } from 'vitest'
import type { Breed } from '../breeds'
import {
  ASTRO_ROUND_SIZE,
  astroQuestions,
  drawAstroRound,
  finishAstroQuiz,
  personalityQuestions,
  recommendBreed,
} from './index'

describe('personality recommendation', () => {
  const examples: Record<Breed, number[]> = {
    golden: [0, 0, 1, 0, 3, 0, 0, 2, 0, 3, 0, 0],
    shiba: [0, 1, 0, 3, 2, 0, 0, 0, 0, 0, 0, 1],
    border: [2, 0, 0, 0, 0, 2, 3, 0, 0, 1, 0, 2],
    husky: [1, 0, 0, 2, 0, 0, 0, 3, 0, 2, 1, 0],
    dachshund: [0, 3, 0, 1, 0, 0, 2, 0, 0, 0, 2, 0],
    pug: [3, 0, 0, 0, 0, 1, 0, 1, 3, 0, 3, 0],
    shepherd: [0, 2, 3, 0, 1, 0, 0, 0, 1, 0, 0, 3],
    corgi: [0, 0, 2, 0, 0, 3, 1, 0, 2, 0, 0, 0],
  }
  it.each(Object.entries(examples))('can recommend %s', (breed, answers) => {
    expect(recommendBreed(answers)).toBe(breed)
  })

  it('uses the latest vote to break a tie', () => {
    expect(recommendBreed(personalityQuestions.map(() => 0))).toBe('golden')
    expect(recommendBreed(personalityQuestions.map(() => 1))).toBe('shiba')
  })

  it('rejects partial, extra and invalid answers', () => {
    expect(() => recommendBreed([])).toThrow(RangeError)
    expect(() => recommendBreed([...examples.golden, 2])).toThrow(RangeError)
    for (const invalid of [-1, 4, NaN, 0.5]) {
      expect(() => recommendBreed([invalid, ...examples.golden.slice(1)])).toThrow(RangeError)
    }
  })
})

describe('AstroQuiz', () => {
  const round = drawAstroRound([], () => 0)
  const correct = [1, 0, 2, 1, 2, 0]
  const wrong = [0, 1, 0, 0, 0, 1]

  it('keeps the answer key aligned with the verified facts', () => {
    expect(new Set(astroQuestions.map((q) => q.prompt)).size).toBe(astroQuestions.length)
    for (const q of astroQuestions) expect(new Set(q.options).size).toBe(3)
    expect(astroQuestions.map((q) => q.options[q.correct])).toEqual([
      'Mars',
      'Jowisz',
      'Saturn',
      'Uran',
      'Wenus',
      'Tytan',
      'Merkury',
      'Gwiazdą',
      'Neptun',
      'Księżyc',
      'Droga Mleczna',
      'Osiem',
      'Burzą',
      'Wenus',
      'Marsa i Jowisza',
      'Merkury i Wenus',
      'Ganimedes',
      'Marsa',
      'Hel',
      '165 lat',
      'Io',
      'Ceres',
      'Charon',
      'Tryton',
    ])
  })

  it('draws two questions per level, excluding the previous round on replay', () => {
    const bank = [...astroQuestions]
    let previous = round
    for (const seed of [0, 0.5, 0.999, 0]) {
      const current = drawAstroRound(previous, () => seed)
      expect(current).toHaveLength(ASTRO_ROUND_SIZE)
      expect(current.map((q) => q.difficulty)).toEqual([
        'Łatwe',
        'Łatwe',
        'Średnie',
        'Średnie',
        'Trudne',
        'Trudne',
      ])
      expect(new Set([...current, ...previous]).size).toBe(12)
      expect(
        finishAstroQuiz(
          current,
          current.map((q) => q.correct),
          false,
        ).score,
      ).toBe(6)
      previous = current
    }
    expect(astroQuestions).toEqual(bank)
    expect(drawAstroRound([], () => 0.999)).not.toEqual(round)
  })

  it('pays exactly once across a failure, a pass and replays', () => {
    const fail = finishAstroQuiz(round, [1, 0, 2, 0, 0, 1], false)
    expect(fail).toEqual({ score: 3, rewarded: false, coinsEarned: 0 })
    const pass = finishAstroQuiz(round, [1, 0, 2, 1, 0, 1], fail.rewarded)
    expect(pass).toEqual({ score: 4, rewarded: true, coinsEarned: 20 })
    const retry = finishAstroQuiz(round, wrong, pass.rewarded)
    expect(retry).toEqual({ score: 0, rewarded: true, coinsEarned: 0 })
    const perfect = finishAstroQuiz(round, correct, retry.rewarded)
    expect(perfect).toEqual({ score: 6, rewarded: true, coinsEarned: 0 })
  })

  it('rejects attempts to score incomplete or malformed runs', () => {
    expect(() => drawAstroRound(astroQuestions)).toThrow(RangeError)
    expect(() => finishAstroQuiz(round, correct, null as unknown as boolean)).toThrow(TypeError)
    expect(() => finishAstroQuiz(round, correct.slice(1), false)).toThrow(RangeError)
    expect(() => finishAstroQuiz(round, [...correct, 1], false)).toThrow(RangeError)
    expect(() => finishAstroQuiz([round[1], ...round.slice(1)], correct, false)).toThrow(RangeError)
    expect(() => finishAstroQuiz([...round].reverse(), correct, false)).toThrow(RangeError)
    expect(() => finishAstroQuiz(astroQuestions, correct, false)).toThrow(RangeError)
    for (const invalid of [-1, 3, NaN, 0.5]) {
      expect(() => finishAstroQuiz(round, [invalid, ...correct.slice(1)], false)).toThrow(RangeError)
    }
  })
})
