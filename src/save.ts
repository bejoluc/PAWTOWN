import { breedIds, type Breed } from './breeds'
import {
  BONE_REWARD,
  finishQuiz,
  isProductId,
  productIds,
  products,
  type ProductId,
  validScore,
} from './economy'
import { ASTRO_PASS_SCORE, ASTRO_REWARD } from './quiz'
import { npcIds, type NpcId } from './world'

export const rememberedTopics = ['story', 'tip', 'place', 'activity', 'interests'] as const
export type RememberedTopic = (typeof rememberedTopics)[number]

export interface Profile {
  version: 2
  name: string
  breed: Breed
  met: NpcId[]
  best: number | null
  balance: number
  rewards: { astro: boolean; bones: boolean }
  inventory: Record<ProductId, number>
  lastOrder: ProductId | null
  topics: Partial<Record<NpcId, RememberedTopic>>
}

export function createProfile(name: string, breed: Breed): Profile {
  return {
    version: 2,
    name,
    breed,
    met: [],
    best: null,
    balance: 0,
    rewards: { astro: false, bones: false },
    inventory: { cookie: 0, coffee: 0, treat: 0 },
    lastOrder: null,
    topics: {},
  }
}

export type Preferences = { sound: boolean; reduced: boolean }
export const profileKey = 'pawtown.profile.v1'
export const preferencesKey = 'pawtown.preferences.v1'

export function validName(name: unknown): name is string {
  return (
    typeof name === 'string' && /^[\p{L}\p{N}][\p{L}\p{N} _-]{0,13}$/u.test(name) && name.trim() === name
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function validInventory(value: unknown): value is Profile['inventory'] {
  return (
    isRecord(value) &&
    Object.keys(value).length === productIds.length &&
    productIds.every((id) => isCount(value[id]))
  )
}

function validTopics(value: unknown): value is Profile['topics'] {
  return (
    isRecord(value) &&
    Object.entries(value).every(
      ([id, topic]) => npcIds.some((npc) => npc === id) && rememberedTopics.some((t) => t === topic),
    )
  )
}

function validateProfile(data: unknown): Profile | null {
  if (!isRecord(data)) return null
  const { name, met, best, balance, rewards, inventory, lastOrder, topics } = data
  const breed = breedIds.find((id) => id === data.breed)
  if (!validName(name) || !breed || (best !== null && !validScore(best))) return null
  if (
    !Array.isArray(met) ||
    met.length > npcIds.length ||
    !met.every((id) => npcIds.includes(id)) ||
    new Set(met).size !== met.length
  )
    return null

  // v0.1.x had no economy fields. Never reissue a reward for a partial v2 save.
  if (!Object.hasOwn(data, 'version')) {
    if (
      ['balance', 'rewards', 'inventory', 'lastOrder', 'topics'].some((key) => Object.hasOwn(data, key))
    )
      return null
    const profile = { ...createProfile(name, breed), met }
    return best === null ? profile : finishQuiz(profile, best)
  }
  const passed = (best ?? 0) >= ASTRO_PASS_SCORE
  if (
    data.version !== 2 ||
    !isCount(balance) ||
    !validInventory(inventory) ||
    !validTopics(topics) ||
    (lastOrder !== null && !isProductId(lastOrder)) ||
    !isRecord(rewards) ||
    typeof rewards.bones !== 'boolean' ||
    typeof rewards.astro !== 'boolean' ||
    rewards.astro !== passed
  )
    return null
  const { astro, bones } = rewards
  const earned = (astro ? ASTRO_REWARD : 0) + (bones ? BONE_REWARD : 0)
  const stockCost = productIds.reduce((sum, id) => sum + inventory[id] * products[id].price, 0)
  const usedOrder = lastOrder && inventory[lastOrder] === 0 ? products[lastOrder].price : 0
  if (balance + stockCost + usedOrder > earned) return null
  return {
    version: 2,
    name,
    breed,
    met,
    best,
    balance,
    rewards: { astro, bones },
    inventory,
    lastOrder,
    topics,
  }
}

export function parseProfile(raw: string): Profile | null {
  try {
    return validateProfile(JSON.parse(raw))
  } catch {
    return null
  }
}

export function readSave() {
  const defaults = {
    sound: true,
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }
  let profile: Profile | null = null
  let invalid = false
  try {
    const raw = localStorage.getItem(profileKey)
    if (raw !== null) profile = parseProfile(raw)
    invalid = raw !== null && !profile
    const prefs = localStorage.getItem(preferencesKey)
    let stored
    try {
      stored = JSON.parse(prefs ?? 'null')
    } catch {
      stored = null
    }
    const preferences: Preferences =
      typeof stored?.reduced === 'boolean' && typeof stored?.sound === 'boolean' ? stored : defaults
    return { profile, preferences, invalid, offline: false }
  } catch {
    return { profile, preferences: defaults, invalid, offline: true }
  }
}

export function persist(key: string, value: Profile | Preferences | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else {
      const clean = key === profileKey ? validateProfile(value) : value
      if (!clean) return false
      localStorage.setItem(key, JSON.stringify(clean))
    }
    return true
  } catch {
    return false
  }
}

export function coins(profile: Profile) {
  return profile.balance
}
