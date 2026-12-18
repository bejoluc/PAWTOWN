import { it, expect } from 'vitest'
import { arrangeLabels } from './labels'
import type { Rect } from './world'

function separate(a: Rect, b: Rect) {
  return a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y
}
it('keeps long player names separate from NPCs and HUD after landscape rotation', () => {
  const dogs = [
    { x: 252, y: 120, width: 64, height: 60, tagWidth: 150, tagHeight: 29 },
    { x: 302, y: 90, width: 58, height: 60, tagWidth: 98, tagHeight: 30 },
    { x: 64, y: 241, width: 55, height: 57, tagWidth: 97, tagHeight: 30 },
  ]
  const hud = [{ x: 185, y: 248, width: 198, height: 55 }]
  const tags = arrangeLabels(dogs, 568, 320, hud)
  for (const [i, t] of tags.entries()) {
    expect(t.x).toBeGreaterThanOrEqual(7)
    expect(t.y + t.height).toBeLessThanOrEqual(313)
    for (const other of [...dogs, ...tags.slice(0, i), ...hud]) expect(separate(t, other)).toBe(true)
  }
})
it('keeps the cafe button usable when the player stands below Biscuit', () => {
  const cafe = { x: 286, y: 173, width: 44, height: 44 }
  const player = { x: 267, y: 292, width: 86, height: 97, tagWidth: 75, tagHeight: 32 }
  const biscuit = { x: 270, y: 209, width: 80, height: 91, tagWidth: 110, tagHeight: 32 }
  const [name, tag] = arrangeLabels([player, biscuit], 1366, 768, [cafe])
  for (const other of [name, player, biscuit, cafe]) expect(separate(tag, other)).toBe(true)
})
it('fits a clipped name in the viewport at the side of the map', () => {
  const [tag] = arrangeLabels(
    [{ x: -27, y: 90, width: 80, height: 80, tagWidth: 140, tagHeight: 32 }],
    320,
    568,
    [],
  )
  expect(tag.x).toBe(7)
  expect(tag.y).toBe(176)
})
