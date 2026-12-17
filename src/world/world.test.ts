import { describe, expect, it } from 'vitest'
import { plaza } from '../plaza'
import { World, npcIds, type Point, type WorldMap } from './index'
import { clear, distance, route } from './navigation'

const idle = { x: 0, y: 0 }
const testMap: WorldMap = {
  bounds: { x: 10, y: 10, width: 400, height: 300 },
  obstacles: [
    { x: 120, y: 10, width: 10, height: 120 },
    { x: 230, y: 175, rx: 30, ry: 45 },
  ],
  spawn: { x: 40, y: 80 },
  stops: {
    kenzo: [{ x: 160, y: 80 }],
    biscuit: [{ x: 380, y: 290 }],
    mochi: [{ x: 30, y: 300 }],
  },
}

function advance(world: World, frames: number, input: Point = idle) {
  const events = []
  for (let i = 0; i < frames; i++) {
    const event = world.update(1 / 60, input)
    if (event) events.push(event)
  }
  return events
}

describe('manual movement', () => {
  it('uses the same speed in all directions regardless of frame time', () => {
    const diagonal = new World(testMap)
    const vertical = new World(testMap)
    advance(diagonal, 18, { x: 1, y: 1 })
    for (let i = 0; i < 9; i++) vertical.update(1 / 30, { x: 0, y: 1 })
    expect(distance(testMap.spawn, diagonal.player)).toBeCloseTo(
      distance(testMap.spawn, vertical.player),
    )
    expect(diagonal.player.moving).toBe(true)
    advance(diagonal, 1)
    expect(diagonal.player.moving).toBe(false)
  })

  it('slides along walls and respects nonzero map bounds', () => {
    const world = new World(testMap)
    advance(world, 60, { x: 1, y: 0 })
    expect(world.player.x).toBeLessThan(108)
    expect(world.player.moving).toBe(false)
    advance(world, 12, { x: 1, y: 1 })
    expect(world.player.y).toBeGreaterThan(100)
    expect(world.player.x).toBeLessThan(108)
    advance(world, 100, { x: -1, y: -1 })
    expect(world.player).toMatchObject({ x: 10, y: 10, facing: -1 })
  })

  it('checks the entire swept segment, including ellipse edges', () => {
    expect(clear(testMap, testMap.spawn, testMap.stops.kenzo[0])).toBe(false)
    expect(clear(testMap, { x: 180, y: 232 }, { x: 300, y: 232 })).toBe(false)
    expect(clear(testMap, { x: 180, y: 233 }, { x: 300, y: 233 })).toBe(true)
  })
})

describe('tap navigation and interactions', () => {
  it('routes around obstacles, finishes exactly and stops at reachable ground for blocked taps', () => {
    const world = new World(testMap)
    const goal = { x: 320, y: 175 }
    world.goTo(goal)
    expect(world.destination).toEqual(goal)
    for (let i = 0; i < 150; i++) {
      world.update(1 / 60, idle)
      expect(world.isWalkable(world.player)).toBe(true)
    }
    expect(world.player).toMatchObject({ ...goal, moving: false })
    world.goTo({ x: 230, y: 175 })
    advance(world, 100)
    expect(world.isWalkable(world.player)).toBe(true)
    expect(world.player.x).toBeLessThan(goal.x)
    expect(world.destination).toBeNull()
  })

  it('will not talk through a wall and emits only one event on arrival', () => {
    const world = new World({ ...testMap, spawn: { x: 95, y: 80 } })
    expect(world.nearby).toBeNull()
    world.approach('kenzo')
    expect(advance(world, 120)).toEqual(['kenzo'])
    expect(world.nearby).toBe('kenzo')
    expect(world.destination).toBeNull()
    world.approach('kenzo')
    expect(advance(world, 1)).toEqual(['kenzo'])
  })

  it('manual input, a new tap, and stopping each cancel an outstanding interaction', () => {
    const world = new World(testMap)
    world.approach('kenzo')
    advance(world, 1, { x: 0, y: 1 })
    expect(world.destination).toBeNull()
    world.approach('kenzo')
    world.goTo(testMap.spawn)
    expect(advance(world, 120)).toEqual([])
    expect(world.player).toMatchObject(testMap.spawn)
    world.approach('kenzo')
    world.stop()
    expect(advance(world, 120)).toEqual([])
    expect(world.player).toMatchObject(testMap.spawn)
  })

  it('rejects invalid coordinates and limits time jumps after tab suspension', () => {
    const world = new World(testMap)
    world.goTo({ x: NaN, y: 1 })
    expect(world.destination).toBeNull()
    world.update(60, { x: 1, y: 0 })
    expect(distance(world.player, testMap.spawn)).toBeLessThan(25)
    world.update(NaN, { x: Infinity, y: 0 })
    expect(world.isWalkable(world.player)).toBe(true)
  })
})

describe('plaza', () => {
  it.each(npcIds)('%s patrols walkable stops, waits for an approaching player and resumes', (id) => {
    const world = new World(plaza)
    expect(world.isWalkable(plaza.spawn)).toBe(true)
    let from = plaza.spawn
    for (const stop of plaza.stops[id]) {
      expect(world.isWalkable(stop), JSON.stringify(stop)).toBe(true)
      const path = route(plaza, from, stop)
      expect(path.at(-1)).toEqual(stop)
      for (const point of path) {
        expect(clear(plaza, from, point)).toBe(true)
        from = point
      }
    }
    const resident = world.npcs[id]
    for (let i = 0; i < 600 && !resident.moving; i++) world.update(1 / 60, idle)
    expect(resident.moving).toBe(true)
    const start = { x: resident.x, y: resident.y }
    world.approach(id)
    let event = null
    for (let i = 0; i < 720 && !event; i++) event = world.update(1 / 60, idle)
    expect(event).toBe(id)
    expect(resident).toMatchObject({ ...start, moving: false })
    advance(world, 60)
    expect(distance(resident, start)).toBeGreaterThan(0)
  })
})
