import type { Point, WorldMap } from './map'
import { clear, distance } from './navigation'

// Foot points are closer along the depth axis of the painted perspective.
const width = 94
const depth = 70

export function tooClose(a: Point, b: Point) {
  return ((a.x - b.x) / width) ** 2 + ((a.y - b.y) / depth) ** 2 < 1
}

/**
 * Project a resident onto the edge of the other dog's space. Use relative
 * motion to step sideways in a head-on encounter instead of pushing the
 * resident along in front of the player. A narrow passage may temporarily
 * reduce the spacing, but never blocks the player or invalidates a route.
 */
export function sidestep(
  map: WorldMap,
  resident: Point,
  other: Point,
  relativeStep: Point,
  next: Point | undefined,
  dt: number,
): Point | undefined {
  const dx = (resident.x - other.x) / width
  const dy = (resident.y - other.y) / depth
  const vx = relativeStep.x / width
  const vy = relativeStep.y / depth
  const angle = Math.atan2(dy, dx)
  const cross = dx * vy - dy * vx
  const turn = Math.min(0.35, Math.hypot(vx, vy)) * (cross < 0 ? -1 : 1)
  // Only an exactly head-on encounter has two equally good sides. Reversing
  // direction each time we reach an edge would push us down narrow corridors.
  for (const offset of Math.abs(cross) < 1e-8 && turn ? [turn, -turn] : [turn]) {
    const target = {
      x: other.x + width * Math.cos(angle + offset),
      y: other.y + depth * Math.sin(angle + offset),
    }
    const length = distance(resident, target)
    if (length < 0.001) return
    // Ease out of deeper overlaps (e.g. after a tight squeeze).
    const ratio = Math.min(1, (380 * dt) / length)
    const point = {
      x: resident.x + (target.x - resident.x) * ratio,
      y: resident.y + (target.y - resident.y) * ratio,
    }
    if (clear(map, resident, point) && (!next || clear(map, point, next))) return point
  }
}
