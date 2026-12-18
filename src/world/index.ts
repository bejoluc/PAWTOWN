import { npcIds, type NpcId, type Point, type WorldMap } from './map'
import { clear, distance, route } from './navigation'
import { sidestep, tooClose } from './spacing'

export * from './map'

const playerSpeed = 235
const talkRange = 106

export type Actor = Point & { moving: boolean; facing: -1 | 1 }

function actor(spawn: Point): Actor {
  return { x: spawn.x, y: spawn.y, moving: false, facing: 1 }
}

function move(who: Actor, next: Point) {
  if (next.x !== who.x) who.facing = next.x > who.x ? 1 : -1
  who.moving = who.x !== next.x || who.y !== next.y
  who.x = next.x
  who.y = next.y
}

// Each segment has already been checked against the static map by route().
function follow(who: Actor, path: Point[], budget: number) {
  who.moving = false
  while (path.length && budget > 0) {
    const goal = path[0]
    const length = distance(who, goal)
    if (length <= budget) {
      move(who, goal)
      budget -= length
      path.shift()
    } else {
      move(who, {
        x: who.x + (goal.x - who.x) * (budget / length),
        y: who.y + (goal.y - who.y) * (budget / length),
      })
      break
    }
  }
}

function patrol(speed: number, pause: number) {
  return { speed, pause, wait: pause, index: 0, path: [] as Point[] }
}

export class World {
  readonly player: Actor
  readonly npcs: Record<NpcId, Actor>
  private readonly map: WorldMap
  private readonly patrols = {
    kenzo: patrol(52, 4.5),
    biscuit: patrol(65, 2.4),
    mochi: patrol(50, 3.2),
  }
  private routes: WorldMap['stops']
  private path: Point[] = []
  private target: NpcId | null = null

  constructor(map: WorldMap) {
    this.map = map
    this.routes = { ...map.stops }
    this.player = actor(map.spawn)
    this.npcs = {
      kenzo: actor(map.stops.kenzo[0] ?? map.spawn),
      biscuit: actor(map.stops.biscuit[0] ?? map.spawn),
      mochi: actor(map.stops.mochi[0] ?? map.spawn),
    }
  }

  present(id: NpcId) {
    return this.routes[id].length > 0
  }

  schedule(id: NpcId, stops: Point[]) {
    const arriving = !this.present(id)
    this.routes[id] = stops
    const state = this.patrols[id]
    state.path = []
    state.wait = 0
    state.index = stops.length - 1
    if (arriving && stops.length) Object.assign(this.npcs[id], actor(stops[0]))
    if (!stops.length && this.target === id) this.stop()
  }

  get destination(): Point | null {
    return this.path.at(-1) ?? null
  }

  get nearby(): NpcId | null {
    let nearest: NpcId | null = null
    for (const id of npcIds) {
      if (!this.present(id) || !this.canTalk(id)) continue
      if (!nearest || distance(this.player, this.npcs[id]) < distance(this.player, this.npcs[nearest])) {
        nearest = id
      }
    }
    return nearest
  }

  isWalkable(point: Point) {
    return clear(this.map, point, point)
  }

  goTo(point: Point) {
    this.target = null
    this.path = route(this.map, this.player, point)
  }

  approach(id: NpcId) {
    if (!this.present(id)) return
    this.goTo(this.npcs[id])
    this.target = id
  }

  stop() {
    this.target = null
    this.path = []
    this.player.moving = false
  }

  /** Run once per frame. Keyboard input takes precedence over a queued route. */
  update(dtSeconds: number, input: Point): NpcId | null {
    if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) return null
    const dt = Math.min(dtSeconds, 0.1)
    const previousX = this.player.x
    const previousY = this.player.y
    const magnitude = Math.hypot(input.x, input.y)
    if (magnitude > 0 && Number.isFinite(magnitude)) {
      this.stop()
      this.steer(input, (playerSpeed * dt) / magnitude)
    } else if (!this.target || !this.canTalk(this.target)) {
      follow(this.player, this.path, playerSpeed * dt)
    }
    const dx = this.player.x - previousX
    const dy = this.player.y - previousY
    for (const id of npcIds) if (this.present(id)) this.updateResident(id, dt, dx, dy)
    if (this.target && this.canTalk(this.target)) {
      const id = this.target
      this.stop()
      this.player.facing = this.player.x < this.npcs[id].x ? 1 : -1
      this.npcs[id].facing = this.player.facing === 1 ? -1 : 1
      return id
    }
    if (!this.path.length) this.target = null
    return null
  }

  private canTalk(id: NpcId) {
    const npc = this.npcs[id]
    return distance(this.player, npc) <= talkRange && clear(this.map, this.player, npc)
  }

  private steer(input: Point, amount: number) {
    const p = this.player
    const b = this.map.bounds
    const x = Math.max(b.x, Math.min(b.x + b.width, p.x + input.x * amount))
    const y = Math.max(b.y, Math.min(b.y + b.height, p.y + input.y * amount))
    // Slide along surfaces when only one axis is blocked.
    for (const next of [
      { x, y },
      { x, y: p.y },
      { x: p.x, y },
    ]) {
      if ((next.x !== p.x || next.y !== p.y) && clear(this.map, p, next)) {
        move(p, next)
        break
      }
    }
  }

  private updateResident(id: NpcId, dt: number, playerDx: number, playerDy: number) {
    const npc = this.npcs[id]
    const x = npc.x
    const y = npc.y
    this.updatePatrol(id, dt)
    if (this.target === id || !tooClose(npc, this.player) || !clear(this.map, npc, this.player)) return

    const state = this.patrols[id]
    if (state.path.length && tooClose(state.path[0], this.player)) {
      // Round a blocked corner along the original route rather than orbiting it.
      if (state.path.length > 1) return
      // Wait at the edge of an occupied stop, then continue with the patrol.
      state.path = []
      state.wait = state.pause
    }
    const step = { x: npc.x - x - playerDx, y: npc.y - y - playerDy }
    const point = sidestep(this.map, npc, this.player, step, state.path[0], dt)
    if (point) move(npc, point)
  }

  private updatePatrol(id: NpcId, dt: number) {
    const npc = this.npcs[id]
    const state = this.patrols[id]
    const stops = this.routes[id]
    npc.moving = false
    // A selected resident waits for the player instead of walking out of reach.
    if (this.target === id || stops.length < 2) return
    state.wait -= dt
    if (state.wait > 0) return
    if (!state.path.length) {
      state.index = (state.index + 1) % stops.length
      state.path = route(this.map, npc, stops[state.index])
    }
    follow(npc, state.path, state.speed * dt)
    if (!state.path.length) state.wait = state.pause
  }
}
