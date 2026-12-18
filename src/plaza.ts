import type { NpcId, WorldMap } from './world'

const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height })
const oval = (x: number, y: number, rx: number, ry: number) => ({ x, y, rx, ry })

export const landmarks = {
  kenzo: {
    x: 1322,
    y: 213,
    title: 'Obserwatorium',
    body: 'Na drzwiach wisi kartka od Kenza. „Wieczorem oglądamy Saturna. Jeśli mnie nie ma, to szukam okularu. Jeśli mam go na szyi, dajcie znać”.',
  },
  biscuit: {
    x: 346,
    y: 219,
    title: 'Kawiarnia Biscuita',
    body: 'Przez otwarte okno pachnie cynamonem. W witrynie leży sześć ciastek w kształcie gwiazd. Na miejscu siódmego zostały tylko okruszki.',
  },
  mochi: {
    x: 352,
    y: 797,
    title: 'Piłka w parku',
    body: 'Na piłce widać podpis Mochiego i drobny dopisek. „Mogę ci ją pożyczyć. Tylko proszę, nie każ mi po nią biegać”.',
  },
}

// Only residents with a point of interest need a marker on the map.
export type LandmarkId = keyof typeof landmarks
export const landmarkIds = Object.keys(landmarks) as LandmarkId[] satisfies NpcId[]

// Footprint geometry in illustration pixels. World applies clearance for each actor.
export const plaza: WorldMap = {
  bounds: box(74, 135, 1388, 791),
  spawn: { x: 725, y: 565 },
  stops: {
    kenzo: [
      { x: 894, y: 463 },
      { x: 1040, y: 415 },
      { x: 1240, y: 395 },
      { x: 985, y: 520 },
    ],
    biscuit: [
      { x: 437, y: 427 },
      { x: 349, y: 337 },
      { x: 284, y: 458 },
      { x: 520, y: 505 },
    ],
    mochi: [
      { x: 463, y: 728 },
      { x: 363, y: 862 },
      { x: 410, y: 608 },
      { x: 625, y: 677 },
    ],
  },
  obstacles: [
    // Cafe and north garden
    box(0, 0, 427, 254),
    box(0, 246, 316, 68),
    oval(199, 319, 111, 25),
    box(410, 0, 707, 139),
    oval(560, 148, 100, 63),
    box(692, 115, 128, 65),
    oval(931, 144, 97, 65),
    box(0, 315, 94, 172),
    oval(108, 459, 57, 24),
    // Observatory, lanterns and side hedges
    box(1160, 0, 376, 290),
    oval(1155, 257, 73, 53),
    box(1184, 250, 42, 79),
    box(1321, 273, 215, 79),
    box(1439, 325, 97, 190),
    oval(1433, 476, 62, 28),
    oval(137, 465, 17, 18),
    oval(1407, 477, 18, 24),
    // Park, fence, hurdle and ball
    oval(40, 684, 99, 120),
    box(116, 640, 91, 21),
    box(184, 629, 118, 22),
    box(154, 783, 57, 27),
    box(197, 767, 57, 23),
    box(251, 741, 43, 33),
    oval(352, 802, 15, 12),
    box(0, 803, 87, 189),
    box(82, 844, 49, 126),
    box(115, 874, 77, 112),
    box(180, 902, 170, 120),
    box(345, 884, 56, 25),
    // South garden and pond
    oval(484, 935, 22, 32),
    oval(669, 937, 101, 95),
    oval(901, 948, 74, 60),
    oval(1047, 939, 20, 37),
    oval(1351, 791, 251, 130),
    oval(1427, 693, 138, 68),
    oval(1131, 809, 59, 61),
    box(1443, 577, 93, 461),
  ],
}
