import { describe, expect, it } from 'vitest'
import { buildSteps, totalSeconds } from './pipelineSteps'

const keys = (failAt: Parameters<typeof buildSteps>[0]) => buildSteps(failAt).map((s) => s.key)

describe('buildSteps', () => {
  it('tells the happy path in 8 steps', () => {
    expect(keys(null)).toEqual(['push', 'trigger', 'run.build', 'pass.build', 'run.test', 'pass.test', 'run.deploy', 'pass.deploy'])
  })

  it('ends with everything passed and the commit live', () => {
    const last = buildSteps(null).at(-1)!
    expect(last.statuses).toEqual({ dev: 'ok', repo: 'ok', build: 'ok', test: 'ok', deploy: 'ok' })
    expect(last.failed).toBeNull()
    expect(totalSeconds(last)).toBe(150)
  })

  it('halts at a failing test and skips the deploy', () => {
    expect(keys('test')).toEqual(['push', 'trigger', 'run.build', 'pass.build', 'run.test', 'fail.test', 'skip'])
    const last = buildSteps('test').at(-1)!
    expect(last.statuses.test).toBe('fail')
    expect(last.statuses.deploy).toBe('skipped')
    expect(last.seconds.deploy).toBeNull()
    expect(last.failed).toBe('test')
  })

  it('has nothing to skip when the last stage fails', () => {
    expect(keys('deploy').at(-1)).toBe('fail.deploy')
  })

  it('stops right after a failing build and skips test and deploy', () => {
    const last = buildSteps('build').at(-1)!
    expect(last.statuses).toMatchObject({ build: 'fail', test: 'skipped', deploy: 'skipped' })
  })

  it('keeps the commit marker on the node being worked on', () => {
    expect(buildSteps(null).map((s) => s.at)).toEqual(['dev', 'repo', 'build', 'build', 'test', 'test', 'deploy', 'deploy'])
  })
})
