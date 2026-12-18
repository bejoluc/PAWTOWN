import { ASTRO_PASS_SCORE, ASTRO_REWARD, ASTRO_ROUND_SIZE } from './quiz'
import type { Profile } from './save'

export const BONE_REWARD = 12
export const productIds = ['cookie', 'coffee', 'treat'] as const
export type ProductId = (typeof productIds)[number]

export const products = {
  cookie: { name: 'Gwiezdne ciastko', price: 5 },
  coffee: { name: 'Psie cappuccino', price: 6 },
  treat: { name: 'Smakołyk Biscuita', price: 8 },
} as const satisfies Record<ProductId, { name: string; price: number }>

export function isProductId(id: unknown): id is ProductId {
  return productIds.some((key) => key === id)
}

export function validScore(score: unknown): score is number {
  return typeof score === 'number' && Number.isInteger(score) && score >= 0 && score <= ASTRO_ROUND_SIZE
}

// Each operation returns a complete new snapshot, or the original if rejected.
export function buy(profile: Profile, id: unknown): Profile {
  if (!isProductId(id)) return profile
  const { price } = products[id]
  if (profile.balance < price) return profile
  return {
    ...profile,
    balance: profile.balance - price,
    inventory: { ...profile.inventory, [id]: profile.inventory[id] + 1 },
    lastOrder: id,
  }
}

export function consume(profile: Profile, id: unknown): Profile {
  if (!isProductId(id) || profile.inventory[id] < 1) return profile
  return {
    ...profile,
    inventory: { ...profile.inventory, [id]: profile.inventory[id] - 1 },
  }
}

export function finishQuiz(profile: Profile, score: number): Profile {
  if (!validScore(score) || (profile.best !== null && score <= profile.best)) return profile
  if (profile.rewards.astro || score < ASTRO_PASS_SCORE) return { ...profile, best: score }
  return {
    ...profile,
    best: score,
    rewards: { ...profile.rewards, astro: true },
    balance: profile.balance + ASTRO_REWARD,
  }
}

export function finishHunt(profile: Profile): Profile {
  if (profile.rewards.bones) return profile
  return {
    ...profile,
    rewards: { ...profile.rewards, bones: true },
    balance: profile.balance + BONE_REWARD,
  }
}
