import type { Rect } from './world'

export type Label = Rect & { tagWidth: number; tagHeight: number }

function overlaps(a: Rect, b: Rect) {
  const gap = 4
  return (
    a.x < b.x + b.width + gap &&
    a.x + a.width + gap > b.x &&
    a.y < b.y + b.height + gap &&
    a.y + a.height + gap > b.y
  )
}

function fit(value: number, limit: number) {
  return Math.round(Math.max(7, Math.min(value, limit - 7)))
}

// Keep the tap target next to the object when a dog or a control covers it.
export function placeMarker(
  px: number,
  py: number,
  width: number,
  height: number,
  occupied: Rect[],
  dogs: Rect[],
) {
  const at = (x: number, y: number) => ({
    x: fit(x, width - 44),
    y: fit(y, height - 44),
    width: 44,
    height: 44,
  })
  const anchor = at(px - 22, py - 22)
  let best = anchor
  let score = Infinity
  const avoid = [...occupied, ...dogs]
  function consider(rect: Rect) {
    let penalty = Math.hypot(anchor.x - rect.x, anchor.y - rect.y)
    for (const other of occupied) if (overlaps(rect, other)) penalty += 1000
    for (const body of dogs) if (overlaps(rect, body)) penalty += 125
    if (penalty < score) {
      score = penalty
      best = rect
    }
  }
  consider(anchor)
  if (score === 0) return anchor
  for (const other of avoid) {
    if (!overlaps(anchor, other)) continue
    consider(at(anchor.x, other.y + other.height + 7))
    consider(at(anchor.x, other.y - 51))
    consider(at(other.x + other.width + 7, anchor.y))
    consider(at(other.x - 51, anchor.y))
  }
  return best
}

// Screen pixels. The first dog is the player. Keep nameplates near their dog
// and out of the way of other labels, HUD buttons and visible character art.
export function arrangeLabels(dogs: Label[], width: number, height: number, hud: Rect[]) {
  const occupied: Rect[] = [...hud]
  return dogs.map((dog) => {
    const w = dog.tagWidth
    const h = dog.tagHeight
    const middle = dog.x + (dog.width - w) / 2
    const below = dog.y + dog.height + 6
    const above = dog.y - h - 8
    const side = dog.y + (dog.height - h) / 2
    const shift = Math.min(w * 0.38, dog.width * 0.5)
    const candidates = [
      [middle, below],
      [middle - shift, below],
      [middle + shift, below],
      [middle, above],
      [middle - shift, above],
      [middle + shift, above],
      [dog.x - w - 6, side],
      [dog.x + dog.width + 6, side],
      // A dog at the top edge may only have space just past a corner of the HUD.
      [dog.x + dog.width * 0.75, below],
      [dog.x + dog.width * 0.25 - w, below],
      [middle, below + h + 7],
      [middle, above - h - 7],
    ]
    let best: Rect | undefined
    let min = Infinity
    for (const [x, y] of candidates) {
      const option = { x: fit(x, width - w), y: fit(y, height - h), width: w, height: h }
      let score = 0
      for (const other of occupied) if (overlaps(option, other)) score += 10
      for (const body of dogs) if (overlaps(option, body)) score += 1
      if (score < min) {
        best = option
        min = score
      }
      if (!score) break
    }
    occupied.push(best!)
    return best!
  })
}
