export type Point = { x: number; y: number }
export type Rect = Point & { width: number; height: number }
export type Ellipse = Point & { rx: number; ry: number }

export const npcIds = ['kenzo', 'biscuit', 'mochi'] as const
export type NpcId = (typeof npcIds)[number]

export type WorldMap = {
  /** Limits for the center of the feet, in map pixels. */
  bounds: Rect
  /** Rectangles use a top-left origin, ellipses a center origin. */
  obstacles: (Rect | Ellipse)[]
  spawn: Point
  /** Each patrol begins at its first stop. */
  stops: Record<NpcId, Point[]>
}
