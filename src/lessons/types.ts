import type { Stage } from '../visuals/pipelineSteps'

/** Lesson content is data. Text lives in i18n under lessons.<id>.{title,body,notice}. */
export interface Lesson {
  id: string
  minutes: number
  visual: { kind: 'pipeline'; allowBreak: boolean; initialFailAt: Stage | null }
}

/** Chapter title lives in i18n under chapters.<id>.title. */
export interface Chapter {
  id: string
  lessons: Lesson[]
}
