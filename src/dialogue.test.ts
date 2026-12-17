import { describe, expect, it } from 'vitest'
import { getDialogue, npcInfo, type Topic } from './dialogue'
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
