import { landmarks, plaza } from './plaza'
import type { NpcId, Point, Rect, WorldMap } from './world'

export type LocationId = 'plaza' | 'cafe' | 'observatory'
export const titles = {
  cafeDoor: 'Kawiarnia Biscuita',
  skyDoor: 'Obserwatorium',
  ball: 'Piłka w parku',
  exit: 'Wyjdź na plac',
  menu: 'Menu kawiarni',
  table: 'Stolik przy oknie',
  sofa: 'Odpocznij na kanapie',
  telescope: 'Spójrz przez teleskop',
  chart: 'Mapa gwiazd',
  model: 'Model planet',
  bone: 'Wykop kość',
}
export type SpotId = keyof typeof titles
export const spotIds = Object.keys(titles) as SpotId[]
export interface Spot {
  id: SpotId
  marker: Point
  approach: Point
  hitArea?: Rect
  to?: LocationId
}

export interface Location {
  id: LocationId
  name: string
  texture: string
  width: number
  height: number
  map: WorldMap
  spots: Spot[]
  host?: NpcId
}

function spot(id: SpotId, x: number, y: number, ax: number, ay: number, to?: LocationId): Spot {
  return { id, marker: { x, y }, approach: { x: ax, y: ay }, to }
}

const dimensions = { width: 1536, height: 1024 }
const exit = spot('exit', 768, 946, 768, 887, 'plaza')
const roomBounds = { x: 75, y: 342, width: 1386, height: 558 }
const doorway = { x: 768, y: 642 }
const cafe: Location = {
  id: 'cafe',
  name: 'Kawiarnia',
  texture: '/cafe.webp',
  ...dimensions,
  host: 'biscuit',
  map: {
    bounds: roomBounds,
    spawn: doorway,
    obstacles: [
      { x: 368, y: 260, width: 804, height: 88 },
      { x: 0, y: 300, width: 220, height: 385 },
      { x: 1408, y: 315, width: 128, height: 413 },
      { x: 1285, y: 301, width: 243, height: 167 },
      { x: 1360, y: 509, rx: 75, ry: 68 },
      { x: 0, y: 755, width: 150, height: 219 },
      { x: 1430, y: 750, width: 106, height: 240 },
    ],
    stops: {
      kenzo: [],
      mochi: [],
      biscuit: [
        { x: 601, y: 461 },
        { x: 985, y: 437 },
        { x: 1100, y: 632 },
        { x: 445, y: 556 },
      ],
    },
  },
  spots: [
    { ...spot('menu', 759, 276, 759, 414), hitArea: { x: 370, y: 158, width: 790, height: 184 } },
    { ...spot('table', 130, 373, 286, 452), hitArea: { x: 0, y: 300, width: 210, height: 380 } },
    { ...spot('sofa', 1380, 379, 1218, 489), hitArea: { x: 1290, y: 300, width: 245, height: 250 } },
    exit,
  ],
}
const observatory: Location = {
  id: 'observatory',
  name: 'Obserwatorium',
  texture: '/observatory.webp',
  ...dimensions,
  host: 'kenzo',
  map: {
    bounds: roomBounds,
    spawn: doorway,
    obstacles: [
      { x: 0, y: 276, width: 314, height: 251 },
      { x: 0, y: 476, width: 108, height: 233 },
      { x: 771, y: 279, rx: 168, ry: 87 },
      { x: 1250, y: 261, width: 286, height: 163 },
      { x: 1390, y: 596, width: 160, height: 392 },
      { x: 0, y: 774, width: 119, height: 194 },
    ],
    stops: {
      biscuit: [],
      mochi: [],
      kenzo: [
        { x: 925, y: 535 },
        { x: 1057, y: 435 },
        { x: 652, y: 608 },
        { x: 495, y: 445 },
      ],
    },
  },
  spots: [
    { ...spot('telescope', 777, 287, 768, 424), hitArea: { x: 630, y: 55, width: 305, height: 290 } },
    { ...spot('chart', 162, 351, 387, 474), hitArea: { x: 40, y: 270, width: 222, height: 176 } },
    { ...spot('model', 1352, 260, 1231, 477), hitArea: { x: 1255, y: 128, width: 224, height: 225 } },
    exit,
  ],
}

export const locations: Record<LocationId, Location> = {
  plaza: {
    id: 'plaza',
    name: 'Plac PawTown',
    texture: '/plaza.webp',
    ...dimensions,
    map: plaza,
    spots: [
      spot('cafeDoor', landmarks.biscuit.x, landmarks.biscuit.y, 361, 305, 'cafe'),
      spot('skyDoor', landmarks.kenzo.x, landmarks.kenzo.y, 1290, 364, 'observatory'),
      spot('ball', landmarks.mochi.x, landmarks.mochi.y, 396, 792),
    ],
  },
  cafe,
  observatory,
}

export const clues = [
  { x: 280, y: 701, hint: 'Szukaj tuż nad czerwono-białą przeszkodą.' },
  { x: 150, y: 739, hint: 'Zajrzyj pod drzewo na lewo od przeszkody.' },
  { x: 425, y: 850, hint: 'Ostatni trop jest na prawo od piłki, przy końcu płotka.' },
]
export const phaseNames = ['Poranek', 'Popołudnie', 'Wieczór']
