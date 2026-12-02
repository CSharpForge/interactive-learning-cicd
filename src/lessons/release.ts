import type { FleetServer, Hue, Lesson, Metric, Params, Status, Step } from '../story/types'
import { chip, m } from './helpers'

const LB = { id: 'lb', icon: 'lb', hue: 'violet' as Hue, status: 'idle' as Status }

/* ---------- 7: rolling deploy ---------- */

interface Srv { ver: 1 | 2; online: boolean }

function rollingStory(p: Params): Step[] {
  const size = Number(p.batch)
  const bug = p.bug === true
  const total = 4
  const state: Srv[] = Array.from({ length: total }, () => ({ ver: 1, online: true }))
  const steps: Step[] = []

  const view = (key: string, text: string, tag: Step['tag'], extra: Record<string, number> = {}) => {
    const online = state.filter((s) => s.online)
    const v2Online = online.filter((s) => s.ver === 2).length
    const errors = bug && online.length > 0 ? Math.round((v2Online / online.length) * 50) : 0
    const updated = state.filter((s) => s.ver === 2).length
    const capacity = Math.round((online.length / total) * 100)
    const servers: FleetServer[] = state.map((s, i) => ({
      id: `srv${i + 1}`,
      hue: s.ver === 1 ? 'sky' : bug ? 'peach' : 'mint',
      status: !s.online ? 'skipped' : s.ver === 2 ? (bug ? 'fail' : 'ok') : 'idle',
      traffic: s.online ? 1 / online.length : 0,
      chip: s.online ? chip('chips.serving', { v: s.ver, pct: Math.round(100 / online.length) }) : chip('chips.draining'),
    }))
    const tiles: Metric[] = [
      m('updated', updated, 'count', updated === 0 ? 'idle' : bug ? 'fail' : 'ok'),
      m('capacity', capacity, 'pct', capacity < 100 ? 'running' : 'ok'),
      m('errors', errors, 'pct', errors > 0 ? 'fail' : 'ok'),
      m('downtime', 0, 's', 'ok'),
    ]
    steps.push({ key, text, tag, scene: { kind: 'fleet', lb: LB, servers }, metrics: tiles, params: { size, updated, errors, capacity, left: total - updated, ...extra } })
  }

  view('start', 'start', 'trigger')
  const batches = total / size
  for (let b = 0; b < batches; b++) {
    const idx = Array.from({ length: size }, (_, k) => b * size + k)
    idx.forEach((i) => (state[i].online = false))
    view(`drain-${b + 1}`, 'drain', 'deploy', { n: b + 1, batches })
    idx.forEach((i) => { state[i].ver = 2; state[i].online = true })
    view(`back-${b + 1}`, 'back', 'deploy', { n: b + 1, batches })
    if (bug && b === 0) {
      view('spot', 'spot', 'problem')
      view('halt', 'halt', 'problem')
      idx.forEach((i) => { state[i].ver = 1 })
      view('revert', 'revert', 'result')
      return steps
    }
  }
  view('done', 'done', 'result')
  return steps
}

export const rollingDeploy: Lesson = {
  id: 'rolling-deploy',
  minutes: 3,
  controls: [
    { id: 'batch', kind: 'select', options: ['1', '2'] },
    { id: 'bug', kind: 'toggle' },
  ],
  defaults: { batch: '1', bug: false },
  story: rollingStory,
}

/* ---------- 8: blue / green ---------- */

function blueGreenStory(p: Params): Step[] {
  const bug = p.bug === true
  const steps: Step[] = []
  const ids = ['blue1', 'blue2', 'green1', 'green2']

  const view = (
    key: string, tag: Step['tag'],
    blue: { status: Status; traffic: number; chip: ReturnType<typeof chip> },
    green: { status: Status; traffic: number; chip: ReturnType<typeof chip> },
    tiles: { green: number; errors: number; undo: number | null },
    lbStatus: Status = 'idle',
  ) => {
    const servers: FleetServer[] = ids.map((id, i) => ({
      id,
      hue: i < 2 ? 'sky' : 'mint',
      status: i < 2 ? blue.status : green.status,
      traffic: i < 2 ? blue.traffic : green.traffic,
      chip: i < 2 ? blue.chip : green.chip,
    }))
    steps.push({
      key, tag,
      scene: { kind: 'fleet', lb: { ...LB, status: lbStatus }, servers },
      metrics: [
        m('onGreen', tiles.green, 'pct', tiles.green > 0 ? (bug ? 'fail' : 'ok') : 'idle'),
        m('errors', tiles.errors, 'pct', tiles.errors > 0 ? 'fail' : 'ok'),
        m('downtime', 0, 's', 'ok'),
        m('undo', tiles.undo, 's', tiles.undo === null ? 'idle' : 'ok'),
      ],
      params: { errors: 30 },
    })
  }

  const liveBlue = { status: 'idle' as Status, traffic: 0.5, chip: chip('chips.serving', { v: 1, pct: 50 }) }
  view('live', 'trigger', liveBlue, { status: 'idle', traffic: 0, chip: chip('chips.idle') }, { green: 0, errors: 0, undo: null })
  view('buildGreen', 'deploy', liveBlue, { status: 'running', traffic: 0, chip: chip('chips.installing') }, { green: 0, errors: 0, undo: null })
  view('testGreen', 'test', liveBlue, { status: 'ok', traffic: 0, chip: chip('chips.testsPass') }, { green: 0, errors: 0, undo: null })
  const standby = { status: 'skipped' as Status, traffic: 0, chip: chip('chips.standby') }
  const greenLive = (status: Status) => ({ status, traffic: 0.5, chip: chip('chips.serving', { v: 2, pct: 50 }) })
  if (bug) {
    view('switch', 'deploy', standby, greenLive('fail'), { green: 100, errors: 30, undo: null }, 'running')
    view('spot', 'problem', standby, greenLive('fail'), { green: 100, errors: 30, undo: null })
    view('rollback', 'result', liveBlue, { status: 'skipped', traffic: 0, chip: chip('chips.fixing') }, { green: 0, errors: 0, undo: 1 }, 'running')
    return steps
  }
  view('switch', 'deploy', standby, greenLive('ok'), { green: 100, errors: 0, undo: null }, 'running')
  view('watch', 'result', standby, greenLive('ok'), { green: 100, errors: 0, undo: null })
  view('keep', 'idea', { ...standby, chip: chip('chips.undoReady') }, greenLive('ok'), { green: 100, errors: 0, undo: 1 })
  return steps
}

export const blueGreen: Lesson = {
  id: 'blue-green',
  minutes: 3,
  controls: [{ id: 'bug', kind: 'toggle' }],
  defaults: { bug: false },
  story: blueGreenStory,
}

/* ---------- 9: canary ---------- */

function canaryStory(p: Params): Step[] {
  const pct = Number(p.canary)
  const bug = p.bug === true
  const steps: Step[] = []
  const ERR = 50 // percent of canary requests that fail when the release is bad

  const view = (key: string, tag: Step['tag'], v2: number, share: number[], opts: { running?: boolean; failing?: boolean; affected: number; errors: number; text?: string }) => {
    const servers: FleetServer[] = share.map((s, i) => ({
      id: `srv${i + 1}`,
      hue: i < v2 ? (opts.failing ? 'peach' : 'mint') : 'sky',
      status: i < v2 ? (opts.running && s === 0 ? 'running' : opts.failing ? 'fail' : 'ok') : 'idle',
      traffic: s,
      chip: i < v2 && opts.running && s === 0 ? chip('chips.installing') : chip('chips.serving', { v: i < v2 ? 2 : 1, pct: Math.round(s * 100) }),
    }))
    const toV2 = Math.round(share.slice(0, v2).reduce((a, b) => a + b, 0) * 100)
    steps.push({
      key, tag, text: opts.text,
      scene: { kind: 'fleet', lb: LB, servers },
      metrics: [
        m('canary', toV2, 'pct', toV2 > 0 ? (opts.failing ? 'fail' : 'ok') : 'idle'),
        m('errors', opts.errors, 'pct', opts.errors > 0 ? 'fail' : 'ok'),
        m('affected', opts.affected, 'pct', opts.affected > 0 ? 'fail' : 'ok'),
        m('onV2', v2, 'count', v2 > 0 ? (opts.failing ? 'fail' : 'ok') : 'idle'),
      ],
      params: { pct, errors: Math.round((pct * ERR) / 100), rate: ERR, rest: Math.round(100 - pct) },
    })
  }

  const rest = (100 - pct) / 3 / 100
  const hurt = Math.round((pct * ERR) / 100)
  view('start', 'trigger', 0, [0.25, 0.25, 0.25, 0.25], { affected: 0, errors: 0 })
  view('deploy', 'deploy', 1, [0, 1 / 3, 1 / 3, 1 / 3], { running: true, affected: 0, errors: 0 })
  view('shift', 'deploy', 1, [pct / 100, rest, rest, rest], { affected: 0, errors: 0 })
  if (bug) {
    view('watch', 'problem', 1, [pct / 100, rest, rest, rest], { failing: true, affected: hurt, errors: hurt, text: 'watchBad' })
    view('abort', 'result', 0, [0.25, 0.25, 0.25, 0.25], { affected: hurt, errors: 0 })
    return steps
  }
  view('watch', 'result', 1, [pct / 100, rest, rest, rest], { affected: 0, errors: 0, text: 'watchOk' })
  view('widen', 'deploy', 2, [0.25, 0.25, 0.25, 0.25], { affected: 0, errors: 0 })
  view('full', 'result', 4, [0.25, 0.25, 0.25, 0.25], { affected: 0, errors: 0 })
  return steps
}

export const canary: Lesson = {
  id: 'canary',
  minutes: 3,
  controls: [
    { id: 'canary', kind: 'slider', min: 5, max: 50, step: 5, unit: 'pct' },
    { id: 'bug', kind: 'toggle' },
  ],
  defaults: { canary: 10, bug: true },
  story: canaryStory,
}
