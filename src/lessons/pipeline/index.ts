import type { Chapter } from '../types'

export const basics: Chapter = {
  id: 'basics',
  lessons: [
    { id: 'how-a-commit-travels', minutes: 3, visual: { kind: 'pipeline', allowBreak: false, initialFailAt: null } },
    { id: 'broken-stage-stops-line', minutes: 3, visual: { kind: 'pipeline', allowBreak: true, initialFailAt: 'test' } },
  ],
}
