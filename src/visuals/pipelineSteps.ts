export type NodeId = 'dev' | 'repo' | 'build' | 'test' | 'deploy'
export type Stage = 'build' | 'test' | 'deploy'
export type NodeStatus = 'idle' | 'running' | 'ok' | 'fail' | 'skipped'
export type StepTag = 'trigger' | 'build' | 'test' | 'deploy' | 'problem'

export const NODES: readonly NodeId[] = ['dev', 'repo', 'build', 'test', 'deploy']
export const STAGES: readonly Stage[] = ['build', 'test', 'deploy']
export const STAGE_SECONDS: Record<Stage, number> = { build: 40, test: 90, deploy: 20 }

export interface PipelineStep {
  /** i18n key under `steps.` (e.g. "run.build", "fail.test", "skip"). */
  key: string
  stage?: Stage
  /** Node the commit marker sits on. */
  at: NodeId
  tag: StepTag
  statuses: Record<NodeId, NodeStatus>
  /** Seconds each stage took, or null when it has not finished. */
  seconds: Record<Stage, number | null>
  failed: Stage | null
}

/** Replays a pipeline run as a list of teaching steps. `failAt` is the stage that breaks. */
export function buildSteps(failAt: Stage | null): PipelineStep[] {
  const steps: PipelineStep[] = []
  const statuses: Record<NodeId, NodeStatus> = { dev: 'idle', repo: 'idle', build: 'idle', test: 'idle', deploy: 'idle' }
  const seconds: Record<Stage, number | null> = { build: null, test: null, deploy: null }
  let failed: Stage | null = null

  const push = (key: string, at: NodeId, tag: StepTag, stage?: Stage) =>
    steps.push({ key, at, tag, stage, statuses: { ...statuses }, seconds: { ...seconds }, failed })

  statuses.dev = 'running'
  push('push', 'dev', 'trigger')
  statuses.dev = 'ok'
  statuses.repo = 'running'
  push('trigger', 'repo', 'trigger')
  statuses.repo = 'ok'

  for (const [i, stage] of STAGES.entries()) {
    statuses[stage] = 'running'
    push(`run.${stage}`, stage, stage, stage)
    seconds[stage] = STAGE_SECONDS[stage]
    if (failAt === stage) {
      statuses[stage] = 'fail'
      failed = stage
      push(`fail.${stage}`, stage, 'problem', stage)
      const later = STAGES.slice(i + 1)
      if (later.length > 0) {
        for (const s of later) statuses[s] = 'skipped'
        push('skip', stage, 'problem', stage)
      }
      return steps
    }
    statuses[stage] = 'ok'
    push(`pass.${stage}`, stage, stage, stage)
  }
  return steps
}

export function totalSeconds(step: PipelineStep): number {
  return STAGES.reduce((sum, s) => sum + (step.seconds[s] ?? 0), 0)
}
