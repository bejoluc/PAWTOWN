import { clues, locations, type Spot, type SpotId, type LocationId } from './locations'
import { World, npcIds, type Point, type NpcId } from './world'
import { clear, distance } from './world/navigation'

export type Interaction = SpotId | NpcId
export type WalkEvent = Interaction | 'transition' | 'schedule' | 'won'
const phaseSeconds = 60

// The session owns one active navigation map. Off-screen residents have a
// schedule entry, but do not patrol, participate in collisions or take input.
export class Walk {
  room = locations.plaza
  world = new World(this.room.map)
  phase = 0
  private elapsed = 0
  private visiting: NpcId | null = null
  private target: Spot | null = null
  private escort: NpcId | null = null
  private lastHost: NpcId | undefined
  found: number | null = null

  locationOf(id: NpcId): LocationId {
    if (
      this.room.host === id ||
      this.lastHost === id ||
      (id === 'kenzo' && this.phase === 2) ||
      (id === 'biscuit' && this.phase === 1)
    ) {
      if (id === 'kenzo') return 'observatory'
      if (id === 'biscuit') return 'cafe'
    }
    return 'plaza'
  }

  activity(id: NpcId) {
    if (this.visiting === id) return 'Czeka na Ciebie'
    const place = this.locationOf(id)
    if (place === 'observatory') return 'Ustawia teleskop'
    if (place === 'cafe') return 'Dogląda wypieków'
    if (id === 'mochi') return ['Szuka tropów', 'Odpoczywa przy płotku', 'Pilnuje piłki'][this.phase]
    return id === 'kenzo'
      ? ['Wita na placu', 'Szuka okularu', 'Obserwuje niebo'][this.phase]
      : 'Spaceruje przy kawiarni'
  }

  private schedule() {
    for (const id of npcIds) {
      const route = this.room.map.stops[id]
      if (this.locationOf(id) !== this.room.id) this.world.schedule(id, [])
      else if (this.phase > 0 && id === 'mochi') {
        this.world.schedule(id, this.phase === 1 ? [route[2], route[0], route[3]] : [route[1], route[0]])
      } else this.world.schedule(id, route)
    }
  }

  get bone(): Spot | undefined {
    if (this.room.id !== 'plaza' || this.found === null) return
    const point = clues[this.found]
    if (!point || distance(point, this.world.player) > 140) return
    return { id: 'bone', marker: point, approach: { x: point.x + 24, y: point.y } }
  }

  get nearby(): Interaction | null {
    const player = this.world.player
    const available = (s: Spot) =>
      distance(player, s.approach) < 95 && clear(this.room.map, player, s.approach)
    const bone = this.bone
    if (bone && available(bone)) return 'bone'
    const spot = this.room.spots.find(available)
    return spot?.id ?? this.world.nearby
  }

  stop() {
    this.world.stop()
    this.visiting = null
    this.escort = null
    this.target = null
  }

  goTo(point: Point) {
    this.stop()
    this.world.goTo(point)
  }

  visit(id: NpcId) {
    this.stop()
    const destination = this.locationOf(id)
    if (destination === this.room.id) {
      this.visiting = id
      this.world.approach(id)
    } else {
      const next = this.room.id === 'plaza' ? destination : 'plaza'
      const door = this.room.spots.find((s) => s.to === next)
      if (!door) return
      this.interact(door.id)
      this.escort = id
    }
  }

  interact(id: Interaction) {
    if (id === 'kenzo' || id === 'mochi' || id === 'biscuit') return this.visit(id)
    const spot = id === 'bone' ? this.bone : this.room.spots.find((s) => s.id === id)
    if (!spot) return
    this.goTo(spot.approach)
    this.target = spot
  }

  startHunt() {
    if (this.room.id !== 'plaza') return
    this.found = 0
    this.goTo({ x: 436, y: 675 })
  }

  cancelHunt() {
    this.found = null
    this.stop()
  }

  private changeRoom(to: LocationId) {
    const from = this.room
    const escort = this.escort
    this.stop()
    this.room = locations[to]
    this.lastHost = from.host
    const outside = to === 'plaza' ? this.room.spots.find((s) => s.to === from.id) : undefined
    const spawn = outside ? { x: outside.approach.x, y: outside.approach.y + 37 } : this.room.map.spawn
    this.world = new World({ ...this.room.map, spawn })
    this.schedule()
    if (escort) this.visit(escort)
  }

  update(dt: number, vector: Point): WalkEvent | null {
    if (!Number.isFinite(dt) || dt <= 0) return null
    if (vector.x || vector.y) this.stop()
    this.elapsed += Math.min(0.1, dt)
    let changed = false
    if (this.elapsed >= phaseSeconds && !this.visiting && !this.target) {
      this.elapsed %= phaseSeconds
      this.phase = (this.phase + 1) % 3
      this.lastHost = undefined
      this.schedule()
      changed = true
    }
    const arrived = this.world.update(dt, vector)
    if (arrived) {
      this.visiting = null
      return arrived
    }
    const spot = this.target
    if (spot) {
      const here = this.world.player
      if (distance(here, spot.approach) < 48 && clear(this.room.map, here, spot.approach)) {
        if (spot.to) {
          this.changeRoom(spot.to)
          return 'transition'
        }
        this.stop()
        if (spot.id === 'bone') {
          if (this.found === null) return null
          this.found++
          if (this.found === clues.length) {
            this.found = null
            return 'won'
          }
        }
        return spot.id
      }
      if (!this.world.destination) this.stop()
    }
    if (this.visiting && !this.world.destination) this.stop()
    return changed ? 'schedule' : null
  }
}
