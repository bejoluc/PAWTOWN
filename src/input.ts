import type { World } from './world'

const directions: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
}

export function listen(world: World, blocked: () => boolean) {
  const held = new Set<string>()
  const down = (e: KeyboardEvent) => {
    if (blocked() || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.code === 'KeyE' && !e.repeat && world.nearby) {
      held.clear()
      world.approach(world.nearby)
    }
    if (Object.hasOwn(directions, e.code)) {
      e.preventDefault()
      held.add(e.code)
    }
  }
  const up = (e: KeyboardEvent) => held.delete(e.code)
  const reset = () => held.clear()
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', reset)
  return {
    reset,
    vector() {
      let x = 0,
        y = 0
      for (const code of held) {
        x += directions[code][0]
        y += directions[code][1]
      }
      return { x, y }
    },
    dispose() {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset)
    },
  }
}
