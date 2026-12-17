import { breedIds, type Breed } from './breeds'
import { astroQuestions, ASTRO_PASS_SCORE, ASTRO_REWARD } from './quiz'
import { npcIds, type NpcId } from './world'

export interface Profile {
  name: string
  breed: Breed
  met: NpcId[]
  best: number | null
}

export type Preferences = { sound: boolean; reduced: boolean }
export const profileKey = 'pawtown.profile.v1'
export const preferencesKey = 'pawtown.preferences.v1'

export function validName(name: unknown): name is string {
  return (
    typeof name === 'string' && /^[\p{L}\p{N}][\p{L}\p{N} _-]{0,13}$/u.test(name) && name.trim() === name
  )
}

export function parseProfile(raw: string): Profile | null {
  try {
    const { name, breed, met, best } = JSON.parse(raw)
    if (!validName(name) || !breedIds.includes(breed)) return null
    if (
      !Array.isArray(met) ||
      met.length > npcIds.length ||
      !met.every((id) => npcIds.includes(id)) ||
      new Set(met).size !== met.length
    )
      return null
    if (best !== null && (!Number.isInteger(best) || best < 0 || best > astroQuestions.length))
      return null
    return { name, breed, met, best }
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
  try {
    const raw = localStorage.getItem(profileKey)
    if (raw !== null) profile = parseProfile(raw)
    const prefs = localStorage.getItem(preferencesKey)
    let stored
    try {
      stored = JSON.parse(prefs ?? 'null')
    } catch {
      stored = null
    }
    const preferences: Preferences =
      typeof stored?.reduced === 'boolean' && typeof stored?.sound === 'boolean' ? stored : defaults
    return { profile, preferences, invalid: raw !== null && !profile, offline: false }
  } catch {
    return { profile, preferences: defaults, invalid: false, offline: true }
  }
}

export function persist(key: string, value: Profile | Preferences | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

// A single unlock, not a balance increment. Replays cannot stack coins.
export function coins(profile: Profile) {
  return (profile.best ?? 0) >= ASTRO_PASS_SCORE ? ASTRO_REWARD : 0
}
