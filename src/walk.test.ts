import { describe, expect, it } from 'vitest'
import { clues, locations } from './locations'
import { Walk, type WalkEvent } from './walk'
import { npcIds, type NpcId, type Point } from './world'
import { clear, distance, route } from './world/navigation'

const idle = { x: 0, y: 0 }

function advance(walk: Walk, steps: number, input = idle) {
  const events: WalkEvent[] = []
  for (let i = 0; i < steps; i++) {
    const event = walk.update(0.1, input)
    if (event) events.push(event)
  }
  return events
}

function nextEvent(walk: Walk) {
  for (let i = 0; i < 100; i++) {
    const event = walk.update(0.1, idle)
    if (event) return event
  }
  throw new Error('No arrival within 10 seconds in ' + walk.room.id)
}

function goTo(walk: Walk, point: Point) {
  walk.goTo(point)
  expect(advance(walk, 50)).toEqual([])
  expect(walk.world.destination).toBeNull()
  expect(distance(walk.world.player, point)).toBeCloseTo(0)
}

function residents(walk: Walk, expected: NpcId[]) {
  expect(npcIds.filter((id) => walk.world.present(id))).toEqual(expected)
  for (const id of npcIds) {
    expect(walk.world.present(id)).toBe(walk.locationOf(id) === walk.room.id)
    if (walk.world.present(id)) expect(walk.world.isWalkable(walk.world.npcs[id])).toBe(true)
  }
}

describe('maps and doors', () => {
  it.each(Object.values(locations))('$id has reachable interactions and patrol stops', (room) => {
    const { map, spots } = room
    expect(new Set(spots.map((spot) => spot.id)).size).toBe(spots.length)
    expect(clear(map, map.spawn, map.spawn)).toBe(true)
    const targets = [...spots.map((spot) => spot.approach), ...Object.values(map.stops).flat()]
    for (const target of targets) {
      const path = route(map, map.spawn, target)
      expect(path.at(-1), JSON.stringify(target)).toEqual(target)
      path.forEach((point, index) => {
        expect(clear(map, path[index - 1] ?? map.spawn, point)).toBe(true)
      })
    }
  })

  it.each([
    ['cafeDoor', 'cafe', 'biscuit'],
    ['skyDoor', 'observatory', 'kenzo'],
  ] as const)('enters via %s, explores %s, and returns to the same door', (door, room, host) => {
    const walk = new Walk()
    const entrance = walk.room.spots.find((spot) => spot.id === door)!
    goTo(walk, entrance.approach)
    expect(walk.nearby).toBe(door)
    walk.interact(door)
    expect(nextEvent(walk)).toBe('transition')
    expect(walk.room.id).toBe(room)
    expect(walk.world.player).toMatchObject(locations[room].map.spawn)
    expect(walk.world.isWalkable(walk.world.player)).toBe(true)
    expect(walk.world.destination).toBeNull()
    residents(walk, [host])
    expect(walk.world.nearby).toBeNull()

    // Both rooms have a central obstacle directly north of their entrance.
    const { player } = walk.world
    expect(advance(walk, 30, { x: 0, y: -1 })).toEqual([])
    expect(player.y).toBeLessThan(walk.room.map.spawn.y - 200)
    expect(player.moving).toBe(false)
    expect(walk.world.isWalkable(player)).toBe(true)
    const blocked = { x: player.x, y: Math.max(walk.room.map.bounds.y + 1, player.y - 24) }
    expect(blocked.y).toBeLessThan(player.y)
    expect(walk.world.isWalkable(blocked)).toBe(false)

    for (const spot of walk.room.spots.filter((s) => !s.to)) {
      walk.interact(spot.id)
      expect(nextEvent(walk)).toBe(spot.id)
      expect(walk.nearby).toBe(spot.id)
      expect(walk.world.destination).toBeNull()
    }
    walk.interact('exit')
    expect(nextEvent(walk)).toBe('transition')
    expect(walk.room.id).toBe('plaza')
    expect(walk.nearby).toBe(door)
    expect(walk.world.isWalkable(walk.world.player)).toBe(true)
    expect(distance(walk.world.player, entrance.approach)).toBeLessThan(95)
    expect(walk.world.present(host)).toBe(false)
    expect(advance(walk, 10)).toEqual([])
  })
})

describe('local clock and automatic visits', () => {
  it('moves each resident to a single scheduled location and cycles back to morning', () => {
    const walk = new Walk()
    residents(walk, ['kenzo', 'biscuit', 'mochi'])
    const morning = walk.activity('mochi')
    expect(advance(walk, 601)).toEqual(['schedule'])
    expect(walk.phase).toBe(1)
    expect(walk.activity('mochi')).not.toBe(morning)
    expect(walk.locationOf('biscuit')).toBe('cafe')
    residents(walk, ['kenzo', 'mochi'])
    expect(advance(walk, 600)).toEqual(['schedule'])
    expect(walk.phase).toBe(2)
    expect(walk.locationOf('kenzo')).toBe('observatory')
    residents(walk, ['biscuit', 'mochi'])
    expect(advance(walk, 600)).toEqual(['schedule'])
    expect(walk.phase).toBe(0)
    residents(walk, ['kenzo', 'biscuit', 'mochi'])
  })

  it('escorts the player across two doors and opens only the requested conversation', () => {
    const walk = new Walk()
    advance(walk, 601)
    walk.visit('biscuit')
    expect(nextEvent(walk)).toBe('transition')
    expect(walk.room.id).toBe('cafe')
    expect(nextEvent(walk)).toBe('biscuit')
    expect(advance(walk, 600)).toEqual(['schedule'])
    residents(walk, ['biscuit'])
    walk.visit('kenzo')
    expect(nextEvent(walk)).toBe('transition')
    expect(walk.room.id).toBe('plaza')
    residents(walk, ['mochi'])
    expect(nextEvent(walk)).toBe('transition')
    expect(walk.room.id).toBe('observatory')
    residents(walk, ['kenzo'])
    expect(nextEvent(walk)).toBe('kenzo')
    expect(walk.world.nearby).toBe('kenzo')
    expect(advance(walk, 10)).toEqual([])
  })

  it('cancels the planned interaction and escort when the player steers', () => {
    const walk = new Walk()
    advance(walk, 601)
    walk.visit('biscuit')
    expect(walk.world.destination).not.toBeNull()
    walk.update(0.1, { x: 1, y: 0 })
    expect(walk.world.destination).toBeNull()
    expect(advance(walk, 80)).toEqual([])
    expect(walk.room.id).toBe('plaza')
    walk.interact('skyDoor')
    expect(nextEvent(walk)).toBe('transition')
    expect(walk.room.id).toBe('observatory')
    expect(advance(walk, 80)).toEqual([])
  })
})

describe('Bone Hunt', () => {
  it('cancels the current dig and ignores requests inside the cafe', () => {
    const walk = new Walk()
    walk.startHunt()
    goTo(walk, clues[0])
    walk.interact('bone')
    walk.cancelHunt()
    expect(advance(walk, 10)).toEqual([])
    expect(walk.found).toBeNull()
    walk.interact('cafeDoor')
    expect(nextEvent(walk)).toBe('transition')
    walk.startHunt()
    walk.interact('bone')
    expect(walk.bone).toBeUndefined()
    expect(walk.found).toBeNull()
    expect(walk.world.destination).toBeNull()
  })

  it('reveals only the next nearby clue, can restart, and emits one win per run', () => {
    const walk = new Walk()
    walk.startHunt()
    expect(walk.bone).toBeUndefined()
    walk.interact('bone')
    expect(walk.found).toBe(0)
    goTo(walk, clues.at(-1)!)
    expect(walk.bone).toBeUndefined()
    goTo(walk, clues[0])
    walk.interact('bone')
    expect(nextEvent(walk)).toBe('bone')
    expect(walk.found).toBe(1)
    walk.cancelHunt()
    expect(walk.found).toBeNull()
    expect(walk.bone).toBeUndefined()
    expect(walk.world.destination).toBeNull()
    walk.startHunt()
    for (const [index, clue] of clues.entries()) {
      expect(walk.found).toBe(index)
      walk.goTo(clue)
      expect(advance(walk, 50)).toEqual([])
      expect(walk.bone?.marker).toEqual(clue)
      expect(walk.world.isWalkable(walk.bone!.approach), clue.hint).toBe(true)
      expect(walk.nearby).toBe('bone')
      walk.interact('bone')
      walk.interact('bone')
      expect(nextEvent(walk)).toBe(index === clues.length - 1 ? 'won' : 'bone')
    }
    expect(walk.found).toBeNull()
    expect(walk.bone).toBeUndefined()
    walk.interact('bone')
    expect(advance(walk, 10)).toEqual([])
  })
})
