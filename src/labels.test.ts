import { it, expect } from 'vitest'
import { arrangeLabels, placeMarker } from './labels'
import type { Rect } from './world'

function separate(a: Rect, b: Rect) {
  return a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y
}
it('keeps indoor markers within reach beside the guide and the resident', () => {
  const guide = { x: 236, y: 12, width: 170, height: 42 }
  const host = { x: 257, y: 116, width: 75, height: 65 }
  const button = placeMarker(284, 55, 568, 320, [guide], [host])
  expect(separate(button, guide)).toBe(true)
  expect(separate(button, host)).toBe(true)
  expect(button.y).toBeGreaterThan(0)
  expect(placeMarker(150, 520, 568, 320, [], []).y).toBe(269)
})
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

it('leaves the face of a resident visible between the guide and the hunt hint', () => {
  const kenzo = { x: 572, y: -8, width: 68, height: 78, tagWidth: 98, tagHeight: 32 }
  const hud = [
    { x: 333, y: 14, width: 176, height: 42 },
    { x: 683, y: 14, width: 146, height: 44 },
    { x: 244, y: 80, width: 356, height: 36 },
  ]
  const [name] = arrangeLabels([kenzo], 844, 390, hud)
  for (const other of [kenzo, ...hud]) expect(separate(name, other)).toBe(true)
})
