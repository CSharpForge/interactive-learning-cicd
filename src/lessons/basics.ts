import type { Lesson, Params, Status, Step } from '../story/types'
import { chip, m, route, sum } from './helpers'

/* ---------- 1 + 2: a pipeline run, optionally with one broken stage ---------- */

const STAGES = ['build', 'test', 'deploy'] as const
const SECONDS: Record<string, number> = { build: 40, test: 90, deploy: 20 }

export function pipelineStory(failAt: string): Step[] {
  const ids = ['dev', 'repo', 'build', 'test', 'deploy']
  const st: Record<string, Status> = {}
  const sec: Record<string, number | null> = { build: null, test: null, deploy: null }
  let failed: string | null = null
  const steps: Step[] = []

  const push = (key: string, at: string, tag: Step['tag'], stage?: string) => {
    const total = sum(Object.values(sec))
    steps.push({
      key,
      tag,
      scene: route(ids, st, at),
      metrics: [...STAGES.map((s) => m(s, sec[s], 's', st[s] ?? 'idle')), m('total', total > 0 ? total : null, 's', failed ? 'fail' : 'idle')],
      params: { seconds: stage ? (sec[stage] ?? 0) : 0, total, stage: failed ? `t:nodes.${failed}` : '' },
    })
  }

  st.dev = 'running'
  push('push', 'dev', 'trigger')
  st.dev = 'ok'
  st.repo = 'running'
  push('trigger', 'repo', 'trigger')
  st.repo = 'ok'

  for (const [i, stage] of STAGES.entries()) {
    st[stage] = 'running'
    push(`run.${stage}`, stage, stage, stage)
    sec[stage] = SECONDS[stage]
    if (failAt === stage) {
      st[stage] = 'fail'
      failed = stage
      push(`fail.${stage}`, stage, 'problem', stage)
      const later = STAGES.slice(i + 1)
      if (later.length > 0) {
        for (const s of later) st[s] = 'skipped'
        push('skip', stage, 'problem', stage)
      }
      return steps
    }
    st[stage] = 'ok'
    push(`pass.${stage}`, stage, stage, stage)
  }
  return steps
}

/* ---------- 3: staging before production ---------- */

function stagingStory(p: Params): Step[] {
  const bug = p.bug === true
  const ids = ['dev', 'repo', 'build', 'test', 'staging', 'deploy']
  const st: Record<string, Status> = {}
  const sec: Record<string, number | null> = { build: null, test: null, staging: null, deploy: null }
  const steps: Step[] = []
  const push = (key: string, at: string, tag: Step['tag'], chips = {}) =>
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, chips),
      metrics: ['build', 'test', 'staging', 'deploy'].map((s) => m(s, sec[s], 's', st[s] ?? 'idle')),
      params: { total: sum(Object.values(sec)) },
    })

  st.dev = 'running'
  push('push', 'dev', 'trigger')
  st.dev = 'ok'; st.repo = 'ok'; st.build = 'running'
  push('build', 'build', 'build')
  sec.build = 40; st.build = 'ok'; st.test = 'running'
  push('tests', 'test', 'test')
  sec.test = 90; st.test = 'ok'; st.staging = 'running'
  push('staging', 'staging', 'deploy', { staging: chip('chips.copyOfProd') })
  if (bug) {
    sec.staging = 30; st.staging = 'fail'
    push('bug', 'staging', 'problem', { staging: chip('chips.bugFound') })
    st.deploy = 'skipped'
    push('skip', 'staging', 'problem')
    return steps
  }
  sec.staging = 30; st.staging = 'ok'; st.deploy = 'running'
  push('good', 'staging', 'deploy', { staging: chip('chips.looksGood') })
  sec.deploy = 20; st.deploy = 'ok'
  push('live', 'deploy', 'deploy')
  return steps
}

export const commitTravels: Lesson = {
  id: 'how-a-commit-travels',
  minutes: 3,
  textBase: 'steps',
  controls: [],
  defaults: { failAt: 'none' },
  story: (p) => pipelineStory(String(p.failAt)),
}

export const brokenStage: Lesson = {
  id: 'broken-stage-stops-line',
  minutes: 3,
  textBase: 'steps',
  controls: [{ id: 'failAt', kind: 'select', options: ['none', 'build', 'test', 'deploy'] }],
  defaults: { failAt: 'test' },
  story: (p) => pipelineStory(String(p.failAt)),
}

export const stagingFirst: Lesson = {
  id: 'staging-first',
  minutes: 3,
  controls: [{ id: 'bug', kind: 'toggle' }],
  defaults: { bug: true },
  story: stagingStory,
}
