import { describe, expect, it } from 'vitest'
import en from '../i18n/locales/en.json'
import { chapters, lessons } from './index'

describe('lesson data', () => {
  it('has unique lesson ids and sequential numbers', () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
    expect(lessons.map((l) => l.number)).toEqual(lessons.map((_, i) => i + 1))
  })

  it('has English text for every chapter and lesson', () => {
    for (const c of chapters) {
      expect(en.chapters[c.id as keyof typeof en.chapters]?.title).toBeTruthy()
    }
    for (const l of lessons) {
      const text = en.lessons[l.id as keyof typeof en.lessons]
      expect(text?.title, l.id).toBeTruthy()
      expect(text?.body, l.id).toBeTruthy()
      expect(text?.notice, l.id).toBeTruthy()
    }
  })
})
