import type { Chip, FleetServer, Hue, Metric, RouteState, Status, Unit } from '../story/types'

export const m = (id: string, n: number | null, unit: Unit, state: Status = 'idle'): Metric => ({ id, n, unit, state })
export const sum = (xs: (number | null | undefined)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0)

const STYLE: Record<string, { icon: string; hue: Hue }> = {
  dev: { icon: 'laptop', hue: 'violet' },
  repo: { icon: 'repo', hue: 'butter' },
  cache: { icon: 'cache', hue: 'peach' },
  lint: { icon: 'lint', hue: 'mint' },
  build: { icon: 'build', hue: 'sky' },
  test: { icon: 'test', hue: 'peach' },
  gate: { icon: 'gate', hue: 'violet' },
  scan: { icon: 'gate', hue: 'butter' },
  staging: { icon: 'staging', hue: 'sky' },
  deploy: { icon: 'deploy', hue: 'mint' },
  db: { icon: 'cache', hue: 'butter' },
}

/** A route scene: node ids in order, a status per node, and where the commit marker sits. */
export function route(ids: string[], st: Record<string, Status>, at: string, chips: Record<string, Chip | undefined> = {}): RouteState {
  return {
    kind: 'route',
    commit: 'a1b2c3',
    at: Math.max(0, ids.indexOf(at)),
    nodes: ids.map((id) => ({ id, ...STYLE[id], status: st[id] ?? 'idle', chip: chips[id] })),
  }
}

export const chip = (key: string, params?: Chip['params']): Chip => ({ key, params })

export type ServerSpec = Omit<FleetServer, 'icon'> & { icon?: string }
