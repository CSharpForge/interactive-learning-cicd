/** Tiny isometric projection helpers (world x/y on the floor, z up). */
export const UNIT = 40
const ORIGIN = { x: 111, y: 100 }
const COS = 0.866

export interface Pt { x: number; y: number }

export function project(x: number, y: number, z = 0): Pt {
  return {
    x: ORIGIN.x + (x - y) * UNIT * COS,
    y: ORIGIN.y + (x + y) * UNIT * 0.5 - z * UNIT * 0.9,
  }
}

export function poly(points: Pt[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
}
