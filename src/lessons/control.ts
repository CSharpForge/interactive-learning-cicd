import type { FleetServer, Hue, Lesson, Params, Status, Step } from '../story/types'
import { chip, m, route, sum } from './helpers'

const LB = { id: 'lb', icon: 'lb', hue: 'violet' as Hue, status: 'idle' as Status }
const fleet = (servers: FleetServer[]) => ({ kind: 'fleet' as const, lb: LB, servers })

/* ---------- 10: roll back or fix forward ---------- */

function rollbackStory(p: Params): Step[] {
  const back = p.strategy !== 'fixforward'
  const steps: Step[] = []

  const view = (key: string, tag: Step['tag'], o: { v: 1 | 2 | 3; status: Status; errors: number; minutes: number | null; chipKey?: string }) => {
    const hue: Hue = o.v === 1 ? 'sky' : o.v === 2 ? (o.status === 'fail' ? 'peach' : 'mint') : 'butter'
    const servers: FleetServer[] = [1, 2, 3, 4].map((i) => ({
      id: `srv${i}`,
      hue,
      status: o.status,
      traffic: 0.25,
      chip: o.chipKey ? chip(o.chipKey, { v: o.v }) : chip('chips.serving', { v: o.v, pct: 25 }),
    }))
    const bad = o.v === 2 && o.status === 'fail' ? 4 : 0
    steps.push({
      key, tag, scene: fleet(servers),
      metrics: [
        m('errors', o.errors, 'pct', o.errors > 0 ? 'fail' : 'ok'),
        m('bad', bad, 'count', bad > 0 ? 'fail' : 'ok'),
        m('elapsed', o.minutes, 'min', o.minutes === null ? 'idle' : o.errors > 0 ? 'running' : 'ok'),
      ],
      params: { errors: 60 },
    })
  }

  view('stable', 'trigger', { v: 1, status: 'idle', errors: 0, minutes: null })
  view('release', 'deploy', { v: 2, status: 'ok', errors: 0, minutes: null })
  view('errors', 'problem', { v: 2, status: 'fail', errors: 60, minutes: 3 })
  view('decide', 'idea', { v: 2, status: 'fail', errors: 60, minutes: 5 })
  if (back) {
    view('rollback', 'deploy', { v: 1, status: 'running', errors: 60, minutes: 6, chipKey: 'chips.restoring' })
    view('recoveredFast', 'result', { v: 1, status: 'idle', errors: 0, minutes: 7 })
    return steps
  }
  view('fix', 'build', { v: 2, status: 'fail', errors: 60, minutes: 20 })
  view('pipeline', 'deploy', { v: 3, status: 'running', errors: 60, minutes: 30, chipKey: 'chips.installing' })
  view('recoveredSlow', 'result', { v: 3, status: 'ok', errors: 0, minutes: 32 })
  return steps
}

export const rollback: Lesson = {
  id: 'rollback',
  minutes: 3,
  controls: [{ id: 'strategy', kind: 'select', options: ['rollback', 'fixforward'] }],
  defaults: { strategy: 'rollback' },
  story: rollbackStory,
}

/* ---------- 11: feature flags ---------- */

function flagsStory(p: Params): Step[] {
  const rollout = Number(p.rollout)
  const bug = p.bug === true
  const steps: Step[] = []

  const view = (key: string, tag: Step['tag'], o: { on: number; errors: number; undo: number | null; failing?: boolean; text?: string }) => {
    const servers: FleetServer[] = [1, 2, 3, 4].map((i) => ({
      id: `srv${i}`,
      hue: o.failing ? 'peach' : 'mint',
      status: o.failing ? 'fail' : o.on > 0 ? 'ok' : 'idle',
      traffic: 0.25,
      chip: o.on > 0 ? chip('chips.flagOn', { pct: o.on }) : chip('chips.flagOff'),
    }))
    steps.push({
      key, tag, text: o.text, scene: fleet(servers),
      metrics: [
        m('rollout', o.on, 'pct', o.on > 0 ? (o.failing ? 'fail' : 'ok') : 'idle'),
        m('errors', o.errors, 'pct', o.errors > 0 ? 'fail' : 'ok'),
        m('deploys', 1, 'count', 'ok'),
        m('undo', o.undo, 's', o.undo === null ? 'idle' : 'ok'),
      ],
      params: { rollout, errors: Math.round(rollout * 0.4) },
    })
  }

  const err = Math.round(rollout * 0.4)
  view('ship', 'deploy', { on: 0, errors: 0, undo: null })
  view('enable', 'deploy', { on: rollout, errors: 0, undo: null })
  if (bug) {
    view('watch', 'problem', { on: rollout, errors: err, undo: null, failing: true, text: 'watchBad' })
    view('flip', 'result', { on: 0, errors: 0, undo: 1 })
    view('compare', 'idea', { on: 0, errors: 0, undo: 1 })
    return steps
  }
  view('watch', 'result', { on: rollout, errors: 0, undo: null, text: 'watchOk' })
  view('everyone', 'deploy', { on: 100, errors: 0, undo: null })
  view('cleanup', 'idea', { on: 100, errors: 0, undo: null })
  return steps
}

export const featureFlags: Lesson = {
  id: 'feature-flags',
  minutes: 3,
  controls: [
    { id: 'rollout', kind: 'slider', min: 25, max: 100, step: 25, unit: 'pct' },
    { id: 'bug', kind: 'toggle' },
  ],
  defaults: { rollout: 25, bug: true },
  story: flagsStory,
}

/* ---------- 12: build your own pipeline ---------- */

const STAGE_ORDER = ['lint', 'test', 'scan', 'staging'] as const
const SECONDS: Record<string, number> = { lint: 10, test: 90, scan: 30, staging: 30, deploy: 20 }
const CATCHES: Record<string, string> = { style: 'lint', logic: 'test', security: 'scan', data: 'staging' }

function sandboxStory(p: Params): Step[] {
  const enabled = STAGE_ORDER.filter((s) => p[s] === true)
  const bug = String(p.bug)
  const catcher = CATCHES[bug]
  const ids = ['dev', 'repo', ...enabled, 'deploy']
  const st: Record<string, Status> = {}
  const done: string[] = []
  let shipped = 0
  const steps: Step[] = []

  const push = (key: string, text: string, tag: Step['tag'], at: string) => {
    steps.push({
      key, text, tag,
      scene: route(ids, st, at),
      metrics: [
        m('time', sum(done.map((s) => SECONDS[s])) || null, 's', 'ok'),
        m('stages', done.filter((s) => s !== 'deploy').length, 'count', 'ok'),
        m('shipped', shipped, 'count', shipped > 0 ? 'fail' : 'ok'),
      ],
      params: { bug: `t:lessons.sandbox.controls.bug.options.${bug}`, count: enabled.length },
    })
  }

  st.dev = 'running'
  push('push', 'push', 'trigger', 'dev')
  st.dev = 'ok'; st.repo = 'ok'
  for (const s of enabled) {
    done.push(s)
    if (catcher === s) {
      st[s] = 'fail'
      push(`stage-${s}`, `stage.${s}.fail`, 'problem', s)
      st.deploy = 'skipped'
      push('blocked', 'blocked', 'result', s)
      return steps
    }
    st[s] = 'ok'
    push(`stage-${s}`, `stage.${s}.pass`, s === 'staging' ? 'deploy' : 'test', s)
  }
  done.push('deploy')
  if (bug !== 'none') {
    st.deploy = 'fail'; shipped = 1
    push('escaped', 'escaped', 'problem', 'deploy')
  } else {
    st.deploy = 'ok'
    push('live', 'live', 'deploy', 'deploy')
  }
  return steps
}

export const sandbox: Lesson = {
  id: 'sandbox',
  minutes: 4,
  controls: [
    { id: 'lint', kind: 'toggle' },
    { id: 'test', kind: 'toggle' },
    { id: 'scan', kind: 'toggle' },
    { id: 'staging', kind: 'toggle' },
    { id: 'bug', kind: 'select', options: ['none', 'style', 'logic', 'security', 'data'] },
  ],
  defaults: { lint: true, test: true, scan: false, staging: false, bug: 'security' },
  story: sandboxStory,
}
