import type { Ellipse, Point, Rect, WorldMap } from './map'

const clearance = 12
const step = 18

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function inBounds(p: Point, r: Rect) {
  return p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height
}

// Project the ellipse center onto the segment after scaling to a unit circle.
function crossesEllipse(a: Point, b: Point, e: Ellipse) {
  const rx = e.rx + clearance
  const ry = e.ry + clearance
  const x = (a.x - e.x) / rx
  const y = (a.y - e.y) / ry
  const dx = (b.x - a.x) / rx
  const dy = (b.y - a.y) / ry
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared ? Math.max(0, Math.min(1, -(x * dx + y * dy) / lengthSquared)) : 0
  return (x + t * dx) ** 2 + (y + t * dy) ** 2 <= 1
}

// Find the interval of the segment that is inside both padded axes.
function crossesRect(a: Point, b: Point, r: Rect) {
  let near = 0
  let far = 1
  for (const axis of ['x', 'y'] as const) {
    const min = r[axis] - clearance
    const max = r[axis] + (axis === 'x' ? r.width : r.height) + clearance
    const delta = b[axis] - a[axis]
    if (delta === 0) {
      if (a[axis] < min || a[axis] > max) return false
    } else {
      const t1 = (min - a[axis]) / delta
      const t2 = (max - a[axis]) / delta
      near = Math.max(near, Math.min(t1, t2))
      far = Math.min(far, Math.max(t1, t2))
      if (near > far) return false
    }
  }
  return true
}

export function clear(map: WorldMap, from: Point, to: Point) {
  if (!inBounds(from, map.bounds) || !inBounds(to, map.bounds)) return false
  // Most grid edges are far from almost every obstacle.
  const left = Math.min(from.x, to.x) - clearance
  const right = Math.max(from.x, to.x) + clearance
  const top = Math.min(from.y, to.y) - clearance
  const bottom = Math.max(from.y, to.y) + clearance
  for (const o of map.obstacles) {
    if ('rx' in o) {
      if (o.x - o.rx > right || o.x + o.rx < left || o.y - o.ry > bottom || o.y + o.ry < top) continue
      if (crossesEllipse(from, to, o)) return false
    } else {
      if (o.x > right || o.x + o.width < left || o.y > bottom || o.y + o.height < top) continue
      if (crossesRect(from, to, o)) return false
    }
  }
  return true
}

type Cell = Point & { previous: Cell | null }

// Omit all intermediate cells visible from the preceding waypoint.
function smooth(map: WorldMap, last: Cell): Point[] {
  const result: Point[] = []
  let anchor = last
  while (anchor.previous) {
    result.push({ x: anchor.x, y: anchor.y })
    let next = anchor.previous
    while (next.previous && clear(map, anchor, next.previous)) next = next.previous
    anchor = next
  }
  return result.reverse()
}

// Search only on a new command. Starting the grid at the actor avoids snapping
// to a nearby cell across a wall. Blocked taps use the closest reachable point.
export function route(map: WorldMap, from: Point, target: Point): Point[] {
  if (!Number.isFinite(target.x) || !Number.isFinite(target.y)) return []
  if (clear(map, from, target)) return [{ x: target.x, y: target.y }]
  const { bounds } = map
  const columns = Math.ceil(bounds.width / step) + 1
  const queue: Cell[] = [{ x: from.x, y: from.y, previous: null }]
  const seen = new Set<number>([0])
  let closest = queue[0]
  let best = distance(from, target)
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i]
    const remaining = distance(current, target)
    if (remaining < best) {
      closest = current
      best = remaining
    }
    if (remaining < step * 2 && clear(map, current, target)) {
      return smooth(map, { ...target, previous: current })
    }
    for (let dy = -step; dy <= step; dy += step) {
      for (let dx = -step; dx <= step; dx += step) {
        const x = current.x + dx
        const y = current.y + dy
        const key = Math.round((y - from.y) / step) * columns + Math.round((x - from.x) / step)
        if (seen.has(key) || !clear(map, current, { x, y })) continue
        seen.add(key)
        queue.push({ x, y, previous: current })
      }
    }
  }
  return smooth(map, closest)
}
