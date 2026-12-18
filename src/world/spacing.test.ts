import { describe, expect, it } from 'vitest'
import { World, type WorldMap } from './index'
import { clear, distance, route } from './navigation'

const idle = { x: 0, y: 0 }
const square: WorldMap = {
  bounds: { x: 0, y: 0, width: 800, height: 500 },
  obstacles: [],
  spawn: { x: 100, y: 250 },
  stops: {
    kenzo: [{ x: 350, y: 250 }],
    mochi: [{ x: 700, y: 470 }],
    biscuit: [{ x: 700, y: 40 }],
  },
}

describe('resident spacing', () => {
  it.each([10, 30, 60, 144])('sidesteps head-on walking without being pushed along at %i FPS', (fps) => {
    const world = new World(square)
    const kenzo = world.npcs.kenzo
    let nearest = Infinity
    let furthest = 0
    for (let frame = 0; frame < 2 * fps; frame++) {
      world.update(1 / fps, { x: 1, y: 0 })
      nearest = Math.min(nearest, distance(world.player, kenzo))
      furthest = Math.max(furthest, Math.abs(kenzo.x - 350))
    }
    expect(world.player.x).toBeCloseTo(570)
    expect(nearest).toBeGreaterThan(60)
    expect(furthest).toBeLessThan(45)
    const end = { ...kenzo, moving: false }
    for (let i = 0; i < fps; i++) world.update(1 / fps, idle)
    expect(kenzo).toEqual(end)
  })

  it('allows walking to an occupied point and then speaking exactly once', () => {
    const world = new World(square)
    world.goTo({ x: 350, y: 250 })
    for (let i = 0; i < 120; i++) world.update(1 / 60, idle)
    expect(world.player).toMatchObject({ x: 350, y: 250 })
    expect(distance(world.player, world.npcs.kenzo)).toBeGreaterThan(65)
    world.approach('kenzo')
    expect(world.update(1 / 60, idle)).toBe('kenzo')
    expect(world.update(1 / 60, idle)).toBeNull()
  })

  it.each([10, 60, 144])('keeps a narrow corridor passable at %i FPS', (fps) => {
    const map = {
      ...square,
      obstacles: [
        { x: 150, y: 0, width: 300, height: 235 },
        { x: 150, y: 265, width: 300, height: 235 },
      ],
    }
    const world = new World(map)
    for (let i = 0; i < 2 * fps; i++) {
      const before = { ...world.npcs.kenzo }
      world.update(1 / fps, { x: 1, y: 0 })
      expect(clear(map, before, world.npcs.kenzo)).toBe(true)
    }
    expect(world.player.x).toBeCloseTo(570)
    expect(world.npcs.kenzo.x).toBeLessThan(450)
  })

  it('uses the free side at an edge of the map', () => {
    const world = new World({
      ...square,
      spawn: { x: 0, y: 10 },
      stops: { ...square.stops, kenzo: [{ x: 0, y: 250 }] },
    })
    for (let i = 0; i < 120; i++) {
      world.update(1 / 60, { x: 0, y: 1 })
      expect(world.isWalkable(world.npcs.kenzo)).toBe(true)
      expect(distance(world.player, world.npcs.kenzo)).toBeGreaterThan(60)
    }
    expect(world.player.y).toBeCloseTo(480)
  })

  it('does not get stuck when the player occupies a turning point on the route', () => {
    const from = { x: 200, y: 250 }
    const to = { x: 530, y: 250 }
    const map = {
      ...square,
      stops: { ...square.stops, kenzo: [from, to] },
      obstacles: [{ x: 330, y: 155, width: 75, height: 245 }],
    }
    const corner = route(map, from, to)[0]
    expect(corner).not.toEqual(to)
    const world = new World({ ...map, spawn: corner })
    let remaining = Infinity
    for (let i = 0; i < 18 * 60; i++) {
      world.update(1 / 60, idle)
      expect(world.isWalkable(world.npcs.kenzo)).toBe(true)
      remaining = Math.min(remaining, distance(world.npcs.kenzo, to))
    }
    expect(remaining).toBe(0)
  })

  it('does not displace a resident behind a wall', () => {
    const world = new World({ ...square, obstacles: [{ x: 305, y: 190, width: 8, height: 120 }] })
    for (let i = 0; i < 60; i++) world.update(1 / 60, { x: 1, y: 0 })
    expect(world.npcs.kenzo).toMatchObject(square.stops.kenzo[0])
  })

  it('can patrol past an idle player and resume after an occupied stop', () => {
    const world = new World({
      ...square,
      spawn: { x: 350, y: 250 },
      stops: {
        ...square.stops,
        kenzo: [
          { x: 190, y: 250 },
          { x: 510, y: 250 },
          { x: 350, y: 250 },
        ],
      },
    })
    let reachedRight = false
    let returnedLeft = false
    let nearest = Infinity
    for (let i = 0; i < 35 * 60; i++) {
      world.update(1 / 60, idle)
      const kenzo = world.npcs.kenzo
      nearest = Math.min(nearest, distance(world.player, kenzo))
      if (kenzo.x > 500) reachedRight = true
      if (reachedRight && kenzo.x < 200) returnedLeft = true
    }
    expect(world.player).toMatchObject({ x: 350, y: 250 })
    expect(nearest).toBeGreaterThan(65)
    expect(returnedLeft).toBe(true)
  })
})
