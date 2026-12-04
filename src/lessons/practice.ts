import type { Lesson, Params, Status, Step } from '../story/types'
import { chip, m, route } from './helpers'

/* ---------- 13: build once, deploy everywhere ---------- */

function buildOnceStory(p: Params): Step[] {
  const rebuild = p.rebuild === true
  const ids = ['dev', 'repo', 'build', 'staging', 'deploy']
  const st: Record<string, Status> = {}
  let builds = 0
  let errors = 0
  const steps: Step[] = []
  const push = (key: string, at: string, tag: Step['tag'], chips = {}) =>
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, chips),
      metrics: [m('builds', builds, 'count', builds > 1 ? 'fail' : builds === 1 ? 'ok' : 'idle'), m('staging', st.staging === 'ok' ? 30 : null, 's', st.staging ?? 'idle'), m('errors', errors, 'pct', errors > 0 ? 'fail' : st.deploy === 'ok' ? 'ok' : 'idle')],
    })

  st.dev = 'running'
  push('push', 'dev', 'trigger')
  st.dev = 'ok'; st.repo = 'ok'; st.build = 'running'
  push('build', 'build', 'build')
  builds = 1; st.build = 'ok'; st.staging = 'running'
  push('staging', 'staging', 'test', { build: chip('chips.artifact', { v: 1 }), staging: chip('chips.artifact', { v: 1 }) })
  st.staging = 'ok'
  push('stagingOk', 'staging', 'test', { build: chip('chips.artifact', { v: 1 }), staging: chip('chips.testedOk') })
  if (rebuild) {
    st.deploy = 'running'; st.build = 'running'; builds = 2
    push('rebuild', 'deploy', 'deploy', { deploy: chip('chips.newBuild') })
    st.deploy = 'fail'; st.build = 'ok'; errors = 30
    push('differs', 'deploy', 'problem', { deploy: chip('chips.artifact', { v: 2 }) })
    return steps
  }
  st.deploy = 'running'
  push('promote', 'deploy', 'deploy', { deploy: chip('chips.artifact', { v: 1 }) })
  st.deploy = 'ok'
  push('same', 'deploy', 'result', { deploy: chip('chips.artifact', { v: 1 }) })
  return steps
}

export const buildOnce: Lesson = {
  id: 'build-once',
  minutes: 3,
  controls: [{ id: 'rebuild', kind: 'toggle' }],
  defaults: { rebuild: true },
  story: buildOnceStory,
}

/* ---------- 14: flaky tests ---------- */

function flakyStory(p: Params): Step[] {
  const policy = String(p.policy)
  const ids = ['dev', 'repo', 'build', 'test', 'deploy']
  const st: Record<string, Status> = {}
  let reruns = 0
  let minutes: number | null = null
  let shipped = 0
  const steps: Step[] = []
  const push = (key: string, at: string, tag: Step['tag'], chips = {}) =>
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, chips),
      metrics: [m('time', minutes, 'min', minutes === null ? 'idle' : minutes > 10 ? 'fail' : 'running'), m('reruns', reruns, 'count', reruns > 0 ? 'running' : 'idle'), m('shipped', shipped, 'count', shipped > 0 ? 'fail' : 'idle')],
      params: { minutes: minutes ?? 0 },
    })

  st.dev = 'ok'; st.repo = 'ok'; st.build = 'ok'; st.test = 'running'
  push('run', 'test', 'test')
  st.test = 'fail'; minutes = 2
  push('flake', 'test', 'problem', { test: chip('chips.failedOnce') })
  if (policy === 'quarantine') {
    st.test = 'ok'; st.deploy = 'ok'
    push('quarantine', 'test', 'idea', { test: chip('chips.quarantined') })
    push('green', 'deploy', 'result', { test: chip('chips.quarantined') })
    return steps
  }
  if (policy === 'retry') {
    reruns = 1; st.test = 'running'; minutes = 3
    push('autoRetry', 'test', 'test', { test: chip('chips.retrying', { n: 1 }) })
    st.test = 'ok'; st.deploy = 'ok'
    push('retryPass', 'deploy', 'result', { test: chip('chips.passedOnRetry') })
    return steps
  }
  reruns = 1; st.test = 'running'; minutes = 12
  push('rerun', 'test', 'test', { test: chip('chips.rerunByHand') })
  st.test = 'ok'
  push('rerunPass', 'test', 'idea', { test: chip('chips.passedOnRerun') })
  reruns = 4; shipped = 1; st.test = 'fail'; st.deploy = 'ok'
  push('realBug', 'deploy', 'problem', { test: chip('chips.ignored') })
  return steps
}

export const flakyTests: Lesson = {
  id: 'flaky-tests',
  minutes: 3,
  controls: [{ id: 'policy', kind: 'select', options: ['rerun', 'retry', 'quarantine'] }],
  defaults: { policy: 'rerun' },
  story: flakyStory,
}

/* ---------- 15: change the database without downtime ---------- */

function migrationStory(p: Params): Step[] {
  const safe = p.style === 'expand'
  const ids = ['dev', 'build', 'db', 'deploy']
  const st: Record<string, Status> = {}
  let errors = 0
  let releases = 0
  const steps: Step[] = []
  const push = (key: string, at: string, tag: Step['tag'], chips = {}) =>
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, chips),
      metrics: [m('errors', errors, 'pct', errors > 0 ? 'fail' : 'ok'), m('releases', releases, 'count', releases > 0 ? 'running' : 'idle')],
    })

  st.dev = 'ok'; st.build = 'ok'
  push('plan', 'dev', 'idea')
  if (!safe) {
    releases = 1; st.db = 'ok'
    push('rename', 'db', 'deploy', { db: chip('chips.renamed') })
    errors = 50; st.deploy = 'fail'
    push('oldBreaks', 'deploy', 'problem', { deploy: chip('chips.oldAppBroken') })
    push('rollbackFails', 'db', 'problem', { db: chip('chips.renamed') })
    return steps
  }
  releases = 1; st.db = 'ok'
  push('expand', 'db', 'deploy', { db: chip('chips.bothColumns') })
  releases = 2; st.deploy = 'running'
  push('deployNew', 'deploy', 'deploy', { db: chip('chips.bothColumns') })
  st.deploy = 'ok'
  push('switch', 'deploy', 'test', { db: chip('chips.bothColumns') })
  releases = 3
  push('contract', 'db', 'result', { db: chip('chips.oldColumnDropped') })
  return steps
}

export const dbMigrations: Lesson = {
  id: 'db-migrations',
  minutes: 3,
  controls: [{ id: 'style', kind: 'select', options: ['onestep', 'expand'] }],
  defaults: { style: 'onestep' },
  story: migrationStory,
}

/* ---------- 16: keep secrets out of the pipeline ---------- */

function secretsStory(p: Params): Step[] {
  const inCode = p.where !== 'store'
  const ids = ['dev', 'repo', 'build', 'scan', 'deploy']
  const st: Record<string, Status> = {}
  let leaks = 0
  let exposed: number | null = null
  const steps: Step[] = []
  const push = (key: string, at: string, tag: Step['tag'], chips = {}) =>
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, chips),
      metrics: [m('leaks', leaks, 'count', leaks > 0 ? 'fail' : 'ok'), m('exposed', exposed, 'min', exposed === null ? 'idle' : exposed > 0 ? 'fail' : 'ok')],
    })

  st.dev = 'running'
  if (inCode) {
    push('push', 'dev', 'trigger', { dev: chip('chips.keyInCode') })
    st.dev = 'ok'; st.repo = 'ok'; leaks = 1; exposed = 60
    push('history', 'repo', 'problem', { repo: chip('chips.keyInHistory') })
    st.build = 'ok'; st.scan = 'fail'
    push('scan', 'scan', 'problem', { scan: chip('chips.keyFound') })
    st.scan = 'ok'; leaks = 0; exposed = 0
    push('rotate', 'scan', 'result', { scan: chip('chips.rotated') })
    return steps
  }
  push('push', 'dev', 'trigger')
  st.dev = 'ok'; st.repo = 'ok'; st.build = 'running'
  push('inject', 'build', 'build', { build: chip('chips.injected') })
  st.build = 'ok'; st.scan = 'ok'
  push('redact', 'build', 'idea', { build: chip('chips.redacted') })
  st.deploy = 'ok'
  push('deploy', 'deploy', 'result', { deploy: chip('chips.fromStore') })
  return steps
}

export const secrets: Lesson = {
  id: 'secrets',
  minutes: 3,
  controls: [{ id: 'where', kind: 'select', options: ['code', 'store'] }],
  defaults: { where: 'code' },
  story: secretsStory,
}
