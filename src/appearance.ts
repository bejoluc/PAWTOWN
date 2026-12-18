import { npcInfo } from './dialogue'
import type { NpcId } from './world'

interface Sprite {
  key: string
  url: string
  size: number
}

// Character art is independent of the player's breed catalog.
const custom: Partial<Record<NpcId, Sprite>> = {
  kenzo: { key: 'npc-kenzo', url: '/npcs/kenzo.webp', size: 114 },
}

export function npcSprite(id: NpcId): Sprite {
  const key = npcInfo[id].breed
  return custom[id] ?? { key, url: '/dogs/' + key + '.webp', size: 102 }
}
