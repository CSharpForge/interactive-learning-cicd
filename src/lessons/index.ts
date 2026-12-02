import type { Chapter, Lesson } from '../story/types'
import { brokenStage, commitTravels, stagingFirst } from './basics'
import { blueGreen, canary, rollingDeploy } from './release'
import { cacheIt, parallelTests, qualityGates } from './speed'
import { featureFlags, rollback, sandbox } from './control'

export const TOPIC = 'cicd'

export const chapters: Chapter[] = [
  { id: 'basics', lessons: [commitTravels, brokenStage, stagingFirst] },
  { id: 'speed', lessons: [parallelTests, cacheIt, qualityGates] },
  { id: 'release', lessons: [rollingDeploy, blueGreen, canary] },
  { id: 'control', lessons: [rollback, featureFlags, sandbox] },
]

export interface NumberedLesson extends Lesson {
  number: number
  chapterId: string
}

/** All lessons in reading order, numbered from 1. */
export const lessons: NumberedLesson[] = chapters
  .flatMap((c) => c.lessons.map((l) => ({ ...l, chapterId: c.id })))
  .map((l, i) => ({ ...l, number: i + 1 }))
