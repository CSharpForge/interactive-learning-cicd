import type { FleetServer, Lesson, Params, Status, Step } from '../story/types'
import { chip, m, route, sum } from './helpers'

/* ---------- 4: run tests in parallel ---------- */

const SUITES = [30, 25, 20, 20, 15, 15, 10, 5]
const MACHINE = sum(SUITES)

/** Longest-suite-first assignment to the least busy runner. */
export function assign(runners: number): { loads: number[]; counts: number[] } {
  const loads = Array<number>(runners).fill(0)
  const counts = Array<number>(runners).fill(0)
  for (const s of SUITES) {
    const i = loads.indexOf(Math.min(...loads))
    loads[i] += s
    counts[i] += 1
  }
  return { loads, counts }
}

function parallelStory(p: Params): Step[] {
  const n = Number(p.runners)
  const { loads, counts } = assign(n)
  const wall = Math.max(...loads)
  const next = Math.max(...assign(n + 1).loads)
  const speedup = Math.round((MACHINE / wall) * 10) / 10
  const steps: Step[] = []

  const push = (key: string, phase: 'queue' | 'split' | 'run' | 'early' | 'last') => {
    const servers: FleetServer[] = loads.map((load, i) => {
      let status: Status = 'idle'
      if (phase === 'run') status = 'running'
      if (phase === 'early') status = load < wall ? 'ok' : 'running'
      if (phase === 'last') status = 'ok'
      return {
        id: `r${i + 1}`,
        hue: 'sky',
        status,
        stack: phase === 'queue' ? 0 : Math.min(counts[i], 6),
        traffic: phase === 'queue' ? 0 : 1,
        chip: phase === 'queue' ? chip('chips.idle') : chip('chips.suitesTime', { n: counts[i], s: load }),
      }
    })
    const done = phase === 'last'
    steps.push({
      key,
      tag: 'test',
      scene: { kind: 'fleet', lb: { id: 'queue', icon: 'build', hue: 'butter', status: done ? 'ok' : 'running', chip: chip('chips.suites', { n: SUITES.length }) }, servers },
      metrics: [
        m('suites', SUITES.length, 'count', phase === 'queue' ? 'running' : 'ok'),
        m('wall', done ? wall : null, 's', done ? 'ok' : 'idle'),
        m('machine', done ? MACHINE : null, 's', done ? 'ok' : 'idle'),
        m('speedup', done && key === 'result' ? speedup : null, 'x', done && key === 'result' ? 'ok' : 'idle'),
      ],
      params: { suites: SUITES.length, n, wall, total: MACHINE, speedup, next, longest: SUITES[0], count: counts[0] },
    })
  }

  push('queue', 'queue')
  push('split', 'split')
  push('run', 'run')
  if (n > 1 && Math.min(...loads) < wall) push('early', 'early')
  push('last', 'last')
  push('result', 'last')
  push('limit', 'last')
  return steps
}

export const parallelTests: Lesson = {
  id: 'parallel-tests',
  minutes: 3,
  controls: [{ id: 'runners', kind: 'slider', min: 1, max: 4, step: 1, unit: 'count' }],
  defaults: { runners: 2 },
  story: parallelStory,
}

/* ---------- 5: cache the slow parts ---------- */

const COLD = 40, WARM = 8, DEPLOY = 20

function cacheStory(p: Params): Step[] {
  const on = p.cacheOn === true
  const ids = ['dev', 'repo', 'cache', 'build', 'deploy']
  const st: Record<string, Status> = {}
  const steps: Step[] = []
  let run1: number | null = null
  let run2: number | null = null
  let hits = 0
  const run2Time = on ? WARM + DEPLOY : COLD + DEPLOY

  const push = (key: string, at: string, tag: Step['tag'], chips = {}) => {
    const saved = run1 !== null && run2 !== null ? run1 - run2 : null
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, chips),
      metrics: [
        m('run1', run1, 's', run1 !== null ? 'ok' : 'idle'),
        m('run2', run2, 's', run2 !== null ? 'ok' : 'idle'),
        m('saved', saved, 's', saved !== null && saved > 0 ? 'ok' : 'idle'),
        m('hitrate', run2 !== null ? (hits / 2) * 100 : null, 'pct', run2 !== null && hits > 0 ? 'ok' : 'idle'),
      ],
      params: { cold: COLD, warm: WARM, run1: COLD + DEPLOY, run2: run2Time, saved: COLD + DEPLOY - run2Time, perDay: Math.round(((COLD + DEPLOY - run2Time) * 30) / 60), commits: 30 },
    })
  }

  st.dev = 'running'
  push('first', 'dev', 'trigger', { cache: chip('chips.empty') })
  st.dev = 'ok'; st.repo = 'ok'; st.cache = 'running'; st.build = 'running'
  push('cold', 'build', 'build', { cache: chip('chips.miss') })
  st.cache = on ? 'ok' : 'idle'; st.build = 'ok'; st.deploy = 'ok'; run1 = COLD + DEPLOY
  push('save', 'cache', 'result', { cache: chip(on ? 'chips.saved' : 'chips.off') })
  st.dev = 'running'; st.repo = 'idle'; st.build = 'idle'; st.deploy = 'idle'; st.cache = on ? 'ok' : 'idle'
  push('second', 'dev', 'trigger', { cache: chip(on ? 'chips.saved' : 'chips.off') })
  st.dev = 'ok'; st.repo = 'ok'; st.cache = on ? 'ok' : 'skipped'
  if (on) hits = 1
  push('lookup', 'cache', 'build', { cache: chip(on ? 'chips.hit' : 'chips.skipped') })
  st.build = 'running'
  push('warm', 'build', 'build', { cache: chip(on ? 'chips.hit' : 'chips.skipped') })
  st.build = 'ok'; st.deploy = 'ok'; run2 = run2Time
  push('done', 'deploy', 'deploy', { cache: chip(on ? 'chips.hit' : 'chips.skipped') })
  push('repeat', 'deploy', 'idea', { cache: chip(on ? 'chips.hit' : 'chips.skipped') })
  return steps
}

export const cacheIt: Lesson = {
  id: 'cache-the-slow-parts',
  minutes: 3,
  controls: [{ id: 'cacheOn', kind: 'toggle' }],
  defaults: { cacheOn: true },
  story: cacheStory,
}

/* ---------- 6: quality gates ---------- */

const COVERAGE = 72

function gatesStory(p: Params): Step[] {
  const bar = Number(p.bar)
  const pass = COVERAGE >= bar
  const ids = ['dev', 'repo', 'lint', 'test', 'gate', 'deploy']
  const st: Record<string, Status> = {}
  const sec: Record<string, number | null> = { lint: null, test: null, deploy: null }
  let cov: number | null = null
  let covState: Status = 'idle'
  const steps: Step[] = []
  const push = (key: string, at: string, tag: Step['tag'], chips = {}) =>
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, chips),
      metrics: [m('lint', sec.lint, 's', st.lint ?? 'idle'), m('test', sec.test, 's', st.test ?? 'idle'), m('coverage', cov, 'pct', covState), m('deploy', sec.deploy, 's', st.deploy ?? 'idle')],
      params: { bar, coverage: COVERAGE, gap: Math.abs(bar - COVERAGE) },
    })

  st.dev = 'running'
  push('push', 'dev', 'trigger')
  st.dev = 'ok'; st.repo = 'ok'; st.lint = 'running'
  push('lint', 'lint', 'build')
  sec.lint = 10; st.lint = 'ok'; st.test = 'running'
  push('tests', 'test', 'test')
  sec.test = 90; st.test = 'ok'; st.gate = 'running'; cov = COVERAGE; covState = 'running'
  push('coverage', 'gate', 'test', { gate: chip('chips.coverage', { n: COVERAGE, bar }) })
  if (!pass) {
    st.gate = 'fail'; covState = 'fail'; st.deploy = 'skipped'
    push('fail', 'gate', 'problem', { gate: chip('chips.coverage', { n: COVERAGE, bar }) })
    push('skip', 'gate', 'problem')
    return steps
  }
  st.gate = 'ok'; covState = 'ok'; st.deploy = 'running'
  push('pass', 'gate', 'result', { gate: chip('chips.coverage', { n: COVERAGE, bar }) })
  sec.deploy = 20; st.deploy = 'ok'
  push('live', 'deploy', 'deploy')
  return steps
}

export const qualityGates: Lesson = {
  id: 'quality-gates',
  minutes: 3,
  controls: [{ id: 'bar', kind: 'slider', min: 50, max: 90, step: 5, unit: 'pct' }],
  defaults: { bar: 80 },
  story: gatesStory,
}
