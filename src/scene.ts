import Phaser from 'phaser'
import { breedIds, type Breed } from './breeds'
import { npcSprite } from './appearance'
import { arrangeLabels, type Label } from './labels'
import { landmarks, landmarkIds } from './plaza'
import { listen } from './input'
import { npcIds, type Actor, type World, type NpcId, type Rect } from './world'

export interface Controls {
  world: World
  paused: boolean
  reduced: boolean
  breed: Breed
}

interface Callbacks {
  ready: () => void
  failed: () => void
  arrive: (id: NpcId) => void
  proximity: (id: NpcId | null) => void
}

export function runScene(
  host: HTMLDivElement,
  labels: HTMLElement,
  controls: Controls,
  events: Callbacks,
) {
  const { world } = controls
  const places = landmarkIds.map((id) => ({
    ...landmarks[id],
    tag: labels.querySelector<HTMLElement>('[data-place="' + id + '"]')!,
  }))
  const input = listen(world, () => controls.paused)
  let needsLayout = true
  const observer = new ResizeObserver(() => {
    needsLayout = true
  })
  observer.observe(labels)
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
    private last: NpcId | null = null
    private hud: DOMRect[] = []
    private prompt: Element | null = null
    private failed = false

    preload() {
      this.load.on('loaderror', () => {
        this.failed = true
        if (active) events.failed()
      })
      this.load.image('plaza', '/plaza.webp')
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
      this.landscape.add(this.add.image(0, 0, 'plaza').setOrigin(0, 0))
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
      dog(world.player, controls.breed, 'player', 109)
      for (const id of npcIds) {
        const { key, size } = npcSprite(id)
        dog(world.npcs[id], key, id, size)
      }
      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (controls.paused || pointer.rightButtonDown()) return
        const { x, y, scaleX } = this.landscape
        const point = { x: (pointer.x - x) / scaleX, y: (pointer.y - y) / scaleX }
        // A label can move above its dog. Use map coordinates for tapping the sprite itself.
        const dog = this.dogs.find(
          ({ id, actor, size }) =>
            id !== 'player' &&
            Math.abs(actor.x - point.x) < size * 0.45 &&
            point.y >= actor.y - size &&
            point.y <= actor.y,
        )
        if (dog && dog.id !== 'player') world.approach(dog.id)
        else world.goTo(point)
      })
      events.ready()
    }
    update(_time: number, delta: number) {
      if (!active || !this.landscape) return
      if (controls.paused) input.reset()
      else {
        this.timeInTown += Math.min(delta, 100)
        const next = world.update(delta / 1000, input.vector())
        if (next) events.arrive(next)
        const near = world.nearby
        if (this.last !== near) {
          this.last = near
          events.proximity(near)
        }
      }
      const { width, height } = this.scale
      const scale = Math.max(width / 1536, height / 1024, Math.min(0.82, height / 575))
      const left = Phaser.Math.Clamp(width / 2 - world.player.x * scale, width - 1536 * scale, 0)
      const top = Phaser.Math.Clamp(height * 0.55 - world.player.y * scale, height - 1024 * scale, 0)
      this.landscape.setPosition(left, top).setScale(scale)
      const placeBounds: Rect[] = []
      for (const { x, y, tag } of places) {
        const px = left + x * scale
        const py = top + y * scale
        const show = px >= 0 && px <= width && py >= 0 && py <= height
        tag.style.visibility = show ? 'visible' : 'hidden'
        if (!show) continue
        const bounds = { x: Math.round(px - 22), y: Math.round(py - 22), width: 44, height: 44 }
        placeBounds.push(bounds)
        tag.style.transform = 'translate3d(' + bounds.x + 'px,' + bounds.y + 'px,0)'
      }
      const t = controls.reduced ? 0 : this.timeInTown / 1000
      const goal = world.destination
      this.target.setVisible(!!goal)
      if (goal) this.target.setPosition(goal.x, goal.y).setScale(1 + 0.12 * Math.sin(6 * t))
      const prompt = host.parentElement?.querySelector('.prompt') ?? null
      if (needsLayout || prompt !== this.prompt) {
        this.prompt = prompt
        this.hud = Array.from(host.closest('main')!.querySelectorAll('.stats,.tools,.prompt'), (el) =>
          el.getBoundingClientRect(),
        )
        for (const dog of this.dogs) {
          dog.tagWidth = dog.tag.offsetWidth
          dog.tagHeight = dog.tag.offsetHeight
        }
        needsLayout = false
      }
      const visible: Array<Label & { tag: HTMLElement }> = []
      this.dogs.forEach(({ actor, sprite, shadow, tag, size, tagWidth, tagHeight }, i) => {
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
      const arranged = arrangeLabels(visible, width, height, [...this.hud, ...placeBounds])
      arranged.forEach(({ x, y }, i) => {
        visible[i].tag.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      })
      this.landscape.sort('depth')
      this.ambient(t)
    }

    private ambient(t: number) {
      const g = this.water.clear()
      if (!t) return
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
    input.dispose()
    game.destroy(true)
  }
}
