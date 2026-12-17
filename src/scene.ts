import Phaser from 'phaser'
import { breedIds, type Breed } from './breeds'
import { npcInfo } from './dialogue'
import { landmarks } from './plaza'
import { listen } from './input'
import { npcIds, type Actor, type World, type NpcId } from './world'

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
  const places = npcIds.map((id) => ({
    ...landmarks[id],
    tag: labels.querySelector<HTMLElement>('[data-place="' + id + '"]')!,
  }))
  const input = listen(world, () => controls.paused)
  let active = true
  class Village extends Phaser.Scene {
    private landscape!: Phaser.GameObjects.Container
    private dogs: Array<{
      actor: Actor
      sprite: Phaser.GameObjects.Image
      shadow: Phaser.GameObjects.Ellipse
      tag: HTMLElement
    }> = []
    private water!: Phaser.GameObjects.Graphics
    private target!: Phaser.GameObjects.Arc
    private timeInTown = 0
    private last: NpcId | null = null
    private lastScale = 0
    private failed = false

    preload() {
      this.load.on('loaderror', () => {
        this.failed = true
        if (active) events.failed()
      })
      this.load.image('plaza', '/plaza.webp')
      for (const id of breedIds) this.load.image(id, '/dogs/' + id + '.webp')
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
      const dog = (actor: Actor, breed: Breed, id: string) => {
        const tag = labels.querySelector<HTMLElement>('[data-dog="' + id + '"]')!
        const sprite = this.add.image(actor.x, actor.y, breed).setOrigin(0.5, 0.96)
        const shadow = this.add.ellipse(actor.x, actor.y, 78, 21, 0x552909, 0.28)
        this.landscape.add([shadow, sprite])
        this.dogs.push({ actor, tag, sprite, shadow })
      }
      dog(world.player, controls.breed, 'player')
      for (const id of npcIds) dog(world.npcs[id], npcInfo[id].breed, id)
      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (controls.paused || pointer.rightButtonDown()) return
        const { x, y, scaleX } = this.landscape
        world.goTo({ x: (pointer.x - x) / scaleX, y: (pointer.y - y) / scaleX })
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
      if (scale !== this.lastScale) {
        labels.style.setProperty('--hit', Math.round(100 * scale) + 'px')
        this.lastScale = scale
      }
      const left = Phaser.Math.Clamp(width / 2 - world.player.x * scale, width - 1536 * scale, 0)
      const top = Phaser.Math.Clamp(height * 0.55 - world.player.y * scale, height - 1024 * scale, 0)
      this.landscape.setPosition(left, top).setScale(scale)
      for (const { x, y, tag } of places) {
        const px = left + x * scale
        const py = top + y * scale
        tag.style.transform =
          'translate3d(' + Math.round(px - 22) + 'px,' + Math.round(py - 22) + 'px,0)'
        tag.style.visibility = px < 0 || px > width || py < 0 || py > height ? 'hidden' : 'visible'
      }
      const t = controls.reduced ? 0 : this.timeInTown / 1000
      const goal = world.destination
      this.target.setVisible(!!goal)
      if (goal) this.target.setPosition(goal.x, goal.y).setScale(1 + 0.12 * Math.sin(6 * t))
      this.dogs.forEach(({ actor, sprite, shadow, tag }, i) => {
        const { x, y, moving, facing } = actor
        if (i === 0 && sprite.texture.key !== controls.breed) sprite.setTexture(controls.breed)
        const stride = moving ? Math.sin(15 * t) : 0
        const lift = controls.reduced ? 0 : moving ? Math.abs(stride) * 8 : Math.sin(2.8 * t + i) * 1.5
        const size = i === 0 ? 109 : 102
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
        const offset =
          i === 0 &&
          this.last &&
          Math.abs(world.npcs[this.last].x - x) < 125 &&
          Math.abs(world.npcs[this.last].y - y) < 36
            ? 33
            : 0
        tag.style.transform =
          'translate3d(' +
          Math.round(px) +
          'px,' +
          Math.round(py + 6 + offset) +
          'px,0) translateX(-50%)'
        tag.style.visibility =
          px < -15 || px > width + 15 || py < -5 || py > height + 90 ? 'hidden' : 'visible'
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
    input.dispose()
    game.destroy(true)
  }
}
