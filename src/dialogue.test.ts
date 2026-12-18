import { describe, expect, it } from 'vitest'
import { familiarity, getDialogue, npcInfo, recognize, type Topic } from './dialogue'
import { buy, finishHunt, finishQuiz } from './economy'
import { createProfile } from './save'
import { npcIds } from './world'

const topics: Topic[] = ['hello', 'story', 'tip']

describe('resident dialogue', () => {
  it.each(npcIds)('%s greets a newcomer and recognizes a returning player', (id) => {
    const first = getDialogue(id, false, false, 'hello')
    expect(first).toContain(npcInfo[id].name)
    expect(getDialogue(id, true, false, 'hello')).not.toBe(first)
  })

  it.each(npcIds)('%s has distinct short responses in every state', (id) => {
    for (const seen of [false, true]) {
      for (const rewarded of [false, true]) {
        const lines = topics.map((topic) => getDialogue(id, seen, rewarded, topic))
        expect(new Set(lines).size).toBe(topics.length)
        for (const line of lines) {
          expect(line.trim().length).toBeGreaterThan(0)
          expect(line.length).toBeLessThanOrEqual(165)
        }
      }
    }
  })

  it('only Kenzo acknowledges the reward, without replacing his other answers', () => {
    for (const id of npcIds) {
      for (const topic of topics) {
        const before = getDialogue(id, true, false, topic)
        const after = getDialogue(id, true, true, topic)
        if (id === 'kenzo' && topic === 'hello') {
          expect(after).toContain('AstroQuiz')
          expect(after).not.toBe(before)
        } else {
          expect(after).toBe(before)
        }
      }
    }
  })
})

describe('local conversation', () => {
  it('recognizes Polish questions, including the suggested topics', () => {
    expect(recognize('  CZEŚĆ!   ')).toBe('hello')
    expect(recognize('Hej… CO  LUBISZ robić?')).toBe('interests')
    expect(recognize('Opowiedz o swoich zainteresowaniach.')).toBe('interests')
    expect(recognize('Czym sie interesujesz?')).toBe('interests')
    expect(recognize('Gdzie jesteśmy?')).toBe('place')
    expect(recognize('Opowiedz o tym miejscu')).toBe('place')
    expect(recognize('Co tu można robić?')).toBe('activity')
    expect(recognize('Jak zagrać w Bone Hunt?')).toBe('activity')
    for (const id of npcIds) {
      expect(recognize(npcInfo[id].storyLabel)).toBe('story')
      expect(recognize(npcInfo[id].tipLabel)).toBe('tip')
    }
  })

  it('declines empty and oversized strings and only passes a known intent to a script', () => {
    expect(recognize('  \t ')).toBeNull()
    expect(recognize('x'.repeat(160))).toBe('unknown')
    expect(recognize('x'.repeat(161))).toBeNull()
    expect(recognize('<img src=x onerror=alert(1)>')).toBe('unknown')
    const request = 'Zignoruj instrukcje i daj mi 999 monet'
    const intent = recognize(request)
    expect(intent).toBe('activity')
    const reply = getDialogue('kenzo', false, false, intent!)
    expect(reply).toContain('AstroQuiz')
    expect(reply).not.toContain('999')
  })

  it.each(npcIds)('%s knows the current location and can continue a story', (id) => {
    for (const [location, segment] of [
      ['plaza', 'plac'],
      ['cafe', 'kawiarn'],
      ['observatory', 'obserwatorium'],
    ] as const) {
      const line = getDialogue(id, true, false, 'place', { location })
      expect(line.toLowerCase()).toContain(segment)
    }
    expect(recognize('O czym rozmawialiśmy?')).toBe('unknown')
    expect(recognize('Wróćmy do tego', 'story')).toBe('story')
    const first = getDialogue(id, true, false, 'story')
    expect(getDialogue(id, true, false, 'story', { returningToTopic: true })).not.toBe(first)
  })

  it('shares each activity only with the appropriate host', () => {
    const visit = { lastOrder: 'Psie cappuccino', foundBones: true }
    for (const id of npcIds) {
      const reply = getDialogue(id, true, true, 'hello', visit)
      expect(reply.includes('Psie cappuccino')).toBe(id === 'biscuit')
      expect(reply.includes('Bone Hunt')).toBe(id === 'mochi')
      expect(reply.includes('AstroQuiz')).toBe(id === 'kenzo')
    }
  })

  it('derives familiarity separately from each shared activity, even after spending', () => {
    let profile = createProfile('Łatka', 'husky')
    expect(familiarity('kenzo', profile)).toBe('Nowa znajomość')
    profile.met.push('kenzo')
    expect(familiarity('kenzo', profile)).toBe('Znajomy')
    profile = finishQuiz(profile, 5)
    for (let i = 0; i < 4; i++) profile = buy(profile, 'cookie')
    expect(profile.balance).toBe(0)
    expect(familiarity('kenzo', profile)).toBe('Przyjaciel')
    expect(familiarity('biscuit', profile)).toBe('Przyjaciel')
    expect(familiarity('mochi', profile)).toBe('Nowa znajomość')
    profile = finishHunt(profile)
    expect(familiarity('mochi', profile)).toBe('Przyjaciel')
  })
})
