import { basics } from './pipeline'
import type { Chapter, Lesson } from './types'

export const TOPIC = 'cicd'
export const chapters: Chapter[] = [basics]

export interface NumberedLesson extends Lesson {
  number: number
  chapterId: string
}

/** All lessons in reading order, numbered from 1. */
export const lessons: NumberedLesson[] = chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, chapterId: c.id }))).map((l, i) => ({ ...l, number: i + 1 }))
