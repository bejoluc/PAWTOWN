import Phaser from 'phaser'
import { breedIds, type Breed } from './breeds'
import { npcSprite } from './appearance'
import { arrangeLabels, placeMarker, type Label } from './labels'
import { locations, spotIds } from './locations'
import type { Walk, Interaction, WalkEvent } from './walk'
import { listen } from './input'
import { npcIds, type Actor, type World, type NpcId, type Rect } from './world'

export interface Controls {
  walk: Walk
  paused: boolean
  reduced: boolean
  breed: Breed
}

interface Callbacks {
  ready: () => void
  failed: () => void
  arrive: (id: WalkEvent) => void
  proximity: (id: Interaction | null) => void
}

export function runScene(
  host: HTMLDivElement,
  labels: HTMLElement,
  controls: Controls,
  events: Callbacks,
) {
  const { walk } = controls
  const places = new Map(
    spotIds.map((id) => [id, labels.querySelector<HTMLElement>('[data-place="' + id + '"]')!]),
  )
  const input = listen(walk, () => controls.paused)
  let needsLayout = true
  const observer = new ResizeObserver(() => {
    needsLayout = true
  })
  observer.observe(labels)
  // React inserts and updates HUD text on proximity and activity changes.
  // Ignore style attributes, which the scene writes on every frame.
  const hudChanges = new MutationObserver(() => {
    needsLayout = true
  })
  hudChanges.observe(host.parentElement!, { childList: true, characterData: true, subtree: true })
  let active = true
  class Village extends Phaser.Scene {
    private landscape!: Phaser.GameObjects.Container
    private dogs: Array<{
      actor: Actor
      sprite: Phaser.GameObjects.Image
      shadow: Phaser.GameObjects.Ellipse
      tag: HTMLElement
      size: number
      id: NpcId | 'player'
      tagWidth: number
      tagHeight: number
    }> = []
    private water!: Phaser.GameObjects.Graphics
    private target!: Phaser.GameObjects.Arc
    private timeInTown = 0
    private last: Interaction | null = null
    private current: World | null = null
    private backdrop!: Phaser.GameObjects.Image
    private hud: DOMRect[] = []
    private failed = false

    preload() {
      this.load.on('loaderror', () => {
        this.failed = true
        if (active) events.failed()
      })
      for (const room of Object.values(locations)) this.load.image(room.id, room.texture)
      const textures = new Map<string, string>(breedIds.map((id) => [id, '/dogs/' + id + '.webp']))
      for (const id of npcIds) {
        const { key, url } = npcSprite(id)
        textures.set(key, url)
      }
      for (const [key, url] of textures) this.load.image(key, url)
    }
    create() {
      if (!active || this.failed) return
      this.landscape = this.add.container()
      this.backdrop = this.add.image(0, 0, walk.room.id).setOrigin(0, 0).setDepth(-200)
      this.landscape.add(this.backdrop)
      this.water = this.add.graphics()
      this.target = this.add
        .circle(0, 0, 17, 0xfff7ab, 0.4)
        .setStrokeStyle(4, 0xffffff)
        .setVisible(false)
      this.landscape.add([this.water, this.target])
      const dog = (actor: Actor, key: string, id: NpcId | 'player', size: number) => {
        const tag = labels.querySelector<HTMLElement>('[data-dog="' + id + '"]')!
        observer.observe(tag)
        const sprite = this.add.image(actor.x, actor.y, key).setOrigin(0.5, 0.96)
        const shadow = this.add.ellipse(actor.x, actor.y, 78, 21, 0x552909, 0.28)
        this.landscape.add([shadow, sprite])
        this.dogs.push({ actor, tag, sprite, shadow, id, size, tagWidth: 0, tagHeight: 0 })
      }
      dog(walk.world.player, controls.breed, 'player', 109)
      for (const id of npcIds) {
        const { key, size } = npcSprite(id)
        dog(walk.world.npcs[id], key, id, size)
      }
      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (controls.paused || pointer.rightButtonDown()) return
        const { x, y, scaleX } = this.landscape
        const point = { x: (pointer.x - x) / scaleX, y: (pointer.y - y) / scaleX }
        // A label can move above its dog. Use map coordinates for tapping the sprite itself.
        const dog = this.dogs.find(
          ({ id, actor, size }) =>
            id !== 'player' &&
            walk.world.present(id) &&
            Math.abs(actor.x - point.x) < size * 0.45 &&
            point.y >= actor.y - size &&
            point.y <= actor.y,
        )
        const object = walk.room.spots.find(
          ({ hitArea: r }) =>
            r &&
            point.x >= r.x &&
            point.x <= r.x + r.width &&
            point.y >= r.y &&
            point.y <= r.y + r.height,
        )
        if (dog && dog.id !== 'player') walk.visit(dog.id)
        else if (object) walk.interact(object.id)
        else walk.goTo(point)
      })
      events.ready()
    }
    update(_time: number, delta: number) {
      if (!active || !this.landscape) return
      if (controls.paused || document.hidden) input.reset()
      else {
        this.timeInTown += Math.min(delta, 100)
        const next = walk.update(delta / 1000, input.vector())
        if (next) events.arrive(next)
        const near = walk.nearby
        if (this.last !== near) {
          this.last = near
          events.proximity(near)
        }
      }
      const { room, world } = walk
      if (this.current !== world) {
        this.current = world
        this.backdrop.setTexture(room.id)
        for (const dog of this.dogs) dog.actor = dog.id === 'player' ? world.player : world.npcs[dog.id]
        for (const tag of places.values()) tag.style.visibility = 'hidden'
        needsLayout = true
      }
      const { width, height } = this.scale
      const indoors = room.id !== 'plaza'
      const scale = Math.max(
        width / room.width,
        height / room.height,
        Math.min(0.82, height / (indoors ? 790 : 575)),
      )
      const left = Phaser.Math.Clamp(width / 2 - world.player.x * scale, width - room.width * scale, 0)
      const focus = indoors ? 0.745 : 0.55
      const top = Phaser.Math.Clamp(
        height * focus - world.player.y * scale,
        height - room.height * scale,
        0,
      )
      this.landscape.setPosition(left, top).setScale(scale)
      const t = controls.reduced ? 0 : this.timeInTown / 1000
      const goal = world.destination
      this.target.setVisible(!!goal)
      if (goal) this.target.setPosition(goal.x, goal.y).setScale(1 + 0.12 * Math.sin(6 * t))
      if (needsLayout) {
        this.hud = Array.from(
          host
            .closest('main')!
            .querySelectorAll('.stats,.tools,.prompt,.guide,.hunt-counter,.welcome-npc'),
          (el) => el.getBoundingClientRect(),
        )
        for (const dog of this.dogs) {
          dog.tagWidth = dog.tag.offsetWidth
          dog.tagHeight = dog.tag.offsetHeight
        }
        needsLayout = false
      }
      const visible: Array<Label & { tag: HTMLElement }> = []
      this.dogs.forEach(({ id, actor, sprite, shadow, tag, size, tagWidth, tagHeight }, i) => {
        const present = id === 'player' || world.present(id)
        sprite.setVisible(present)
        shadow.setVisible(present)
        if (!present) {
          tag.style.visibility = 'hidden'
          return
        }
        const { x, y, moving, facing } = actor
        if (i === 0 && sprite.texture.key !== controls.breed) sprite.setTexture(controls.breed)
        const stride = moving ? Math.sin(15 * t) : 0
        const lift = controls.reduced ? 0 : moving ? Math.abs(stride) * 8 : Math.sin(2.8 * t + i) * 1.5
        sprite
          .setPosition(x, y - lift)
          .setFlipX(facing === 1)
          .setDisplaySize(size, size)
          .setRotation(stride * 0.066)
        shadow.setPosition(x, y).setScale(1 - lift * 0.017)
        sprite.depth = y
        shadow.depth = y - 120
        const px = left + x * scale
        const py = top + y * scale
        const extent = size * scale
        const show = px >= 0 && px <= width && py > 6 && py - height < extent * 0.6
        tag.style.visibility = show ? 'visible' : 'hidden'
        if (show)
          visible.push({
            tag,
            x: px - extent * 0.44,
            y: py - extent,
            width: extent * 0.88,
            height: extent,
            tagWidth,
            tagHeight,
          })
      })
      const occupied: Rect[] = [...this.hud]
      const bone = walk.bone
      if (!bone) places.get('bone')!.style.visibility = 'hidden'
      for (const { id, marker } of bone ? [...room.spots, bone] : room.spots) {
        const tag = places.get(id)!
        const px = left + marker.x * scale
        const py = top + marker.y * scale
        // Keep the way back accessible even when the camera crops the threshold.
        const show = id === 'exit' || (px >= 0 && px <= width && py >= 0 && py <= height)
        tag.style.visibility = show ? 'visible' : 'hidden'
        if (!show) continue
        const bounds = placeMarker(px, py, width, height, occupied, visible)
        occupied.push(bounds)
        tag.style.transform = 'translate3d(' + bounds.x + 'px,' + bounds.y + 'px,0)'
      }
      const arranged = arrangeLabels(visible, width, height, occupied)
      arranged.forEach(({ x, y }, i) => {
        visible[i].tag.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      })
      this.landscape.sort('depth')
      this.ambient(t)
    }

    private ambient(t: number) {
      const g = this.water.clear()
      if (!t || walk.room.id !== 'plaza') return
      // Sunlight on the pond, steam above the cafe and seeds over the lawn.
      for (let i = 0; i < 11; i++) {
        const a = Math.sin(t * 2.7 + i * 19)
        const x = 1190 + i * 22
        const y = 736 + ((i * 71) % 108)
        g.fillStyle(0xffffff, 0.5 + 0.45 * a)
        g.fillEllipse(x, y, 13 + 9 * a, 3)
        if (a > 0.45) g.fillEllipse(x, y, 3, a * 17)
      }
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.35 + i * 0.25) % 1
        g.fillStyle(0xffffff, (1 - k) * 0.67)
        g.fillCircle(253 + Math.sin(k * 7) * 4, 287 - k * 38, 2 + k * 5)
      }
      for (let i = 1; i <= 29; i++) {
        const x = (i * 167 + 17 * t) % 1536
        const y = (i * 317 + Math.sin(t * 1.6 + i) * 22) % 1024
        g.fillStyle(i % 2 ? 0xfffaeb : 0xffe98a, 0.46 + 0.43 * Math.sin(t + i))
        g.fillCircle(x, y, 2 + (i % 3))
      }
    }
  }
  const game = new Phaser.Game({
    parent: host,
    type: Phaser.CANVAS,
    backgroundColor: '#9abd52',
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false },
    scale: { mode: Phaser.Scale.RESIZE, width: host.clientWidth, height: host.clientHeight },
    scene: Village,
  })
  return () => {
    active = false
    observer.disconnect()
    hudChanges.disconnect()
    input.dispose()
    game.destroy(true)
  }
}
