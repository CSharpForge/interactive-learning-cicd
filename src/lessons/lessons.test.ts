import { describe, expect, it } from 'vitest'
import i18n from '../i18n'
import type { Lesson, Params, Step } from '../story/types'
import { chapters, lessons } from './index'
import { assign } from './speed'
import { BOOKS, READING, SOURCES, WITHOUT_BOOK } from './sources'

function combos(l: Lesson): Params[] {
  let out: Params[] = [{ ...l.defaults }]
  for (const c of l.controls) {
    const values: (string | number | boolean)[] =
      c.kind === 'select' ? c.options : c.kind === 'toggle' ? [true, false] : [c.min, Math.round((c.min + c.max) / 2 / c.step) * c.step, c.max]
    out = out.flatMap((p) => values.map((v) => ({ ...p, [c.id]: v })))
  }
  return out
}

const has = (key: string) => i18n.exists(key, { lng: 'en' })

describe('lesson registry', () => {
  it('has unique ids, sequential numbers and 16 lessons in 5 chapters', () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
    expect(lessons.map((l) => l.number)).toEqual(lessons.map((_, i) => i + 1))
    expect(lessons).toHaveLength(16)
    expect(chapters).toHaveLength(5)
  })

  it('has English text for every chapter and lesson header', () => {
    for (const c of chapters) {
      expect(has(`chapters.${c.id}.title`), c.id).toBe(true)
      expect(has(`chapters.${c.id}.blurb`), c.id).toBe(true)
    }
    for (const l of lessons) {
      for (const f of ['title', 'body', 'notice']) expect(has(`lessons.${l.id}.${f}`), `${l.id}.${f}`).toBe(true)
      for (const c of l.controls) {
        expect(has(`lessons.${l.id}.controls.${c.id}.label`), `${l.id} control ${c.id}`).toBe(true)
        if (c.kind === 'select') for (const o of c.options) expect(has(`lessons.${l.id}.controls.${c.id}.options.${o}`), `${l.id} option ${o}`).toBe(true)
      }
    }
  })
})

describe.each(lessons.map((l) => [l.id, l] as const))('story: %s', (_id, lesson) => {
  const base = lesson.textBase ?? `lessons.${lesson.id}.steps`

  it('plays under every control combination with complete text', () => {
    for (const p of combos(lesson)) {
      const steps: Step[] = lesson.story(p)
      const where = JSON.stringify(p)
      expect(steps.length, where).toBeGreaterThanOrEqual(2)
      expect(new Set(steps.map((s) => s.key)).size, `unique keys ${where}`).toBe(steps.length)
      for (const s of steps) {
        for (const f of ['short', 'title', 'body', 'changed']) expect(has(`${base}.${s.text ?? s.key}.${f}`), `${where} ${s.key}.${f}`).toBe(true)
        expect(has(`tags.${s.tag}`), s.tag).toBe(true)
        for (const mt of s.metrics) {
          expect(has(`metrics.${mt.id}`), `metric ${mt.id}`).toBe(true)
          expect(has(`units.${mt.unit}`), `unit ${mt.unit}`).toBe(true)
        }
        if (s.scene.kind === 'route') {
          expect(s.scene.at).toBeLessThan(s.scene.nodes.length)
          for (const n of s.scene.nodes) {
            expect(has(n.labelKey ?? `nodes.${n.id}`), `node ${n.id}`).toBe(true)
            if (n.chip) expect(has(n.chip.key), n.chip.key).toBe(true)
          }
        } else {
          const all = [s.scene.lb, ...s.scene.servers]
          expect(s.scene.servers.length).toBeLessThanOrEqual(4)
          for (const n of all) {
            expect(has(n.labelKey ?? `nodes.${n.id}`), `node ${n.id}`).toBe(true)
            if (n.chip) expect(has(n.chip.key), n.chip.key).toBe(true)
          }
        }
        for (const v of Object.values(s.params ?? {})) if (typeof v === 'string' && v.startsWith('t:')) expect(has(v.slice(2)), v).toBe(true)
      }
    }
  })
})

describe('parallel runner assignment', () => {
  it('keeps total work constant and never beats the longest suite', () => {
    for (let n = 1; n <= 5; n++) {
      const { loads, counts } = assign(n)
      expect(loads.reduce((a, b) => a + b, 0)).toBe(140)
      expect(counts.reduce((a, b) => a + b, 0)).toBe(8)
      expect(Math.max(...loads)).toBeGreaterThanOrEqual(30)
    }
    expect(Math.max(...assign(1).loads)).toBe(140)
  })
})

describe('story outcomes', () => {
  const story = (id: string, p: Params) => lessons.find((l) => l.id === id)!.story(p)

  it('a test failure stops the pipeline and skips the deploy', () => {
    const last = story('broken-stage-stops-line', { failAt: 'test' }).at(-1)!
    expect(last.scene.kind === 'route' && last.scene.nodes.find((n) => n.id === 'deploy')!.status).toBe('skipped')
  })

  it('a lower coverage bar lets the commit through the gate', () => {
    expect(story('quality-gates', { bar: 60 }).map((s) => s.key)).toContain('live')
    expect(story('quality-gates', { bar: 85 }).map((s) => s.key)).not.toContain('live')
  })

  it('the sandbox ships the bug unless a matching check is on', () => {
    const off = { lint: false, test: false, scan: false, staging: false, bug: 'security' }
    expect(story('sandbox', off).at(-1)!.key).toBe('escaped')
    expect(story('sandbox', { ...off, scan: true }).at(-1)!.key).toBe('blocked')
    expect(story('sandbox', { ...off, bug: 'none' }).at(-1)!.key).toBe('live')
  })

  it('rolling updates with batches of 2 take fewer steps than batches of 1', () => {
    expect(story('rolling-deploy', { batch: '2', bug: false }).length).toBeLessThan(story('rolling-deploy', { batch: '1', bug: false }).length)
  })
})

describe('lesson depth', () => {
  it.each(lessons.map((l) => [l.id] as const))('%s has notes, a quiz and official sources', (id) => {
    for (const lng of ['en', 'ar']) {
      const deeper = i18n.getResource(lng, 'translation', `lessons.${id}.deeper`) as Record<string, { title: string; body: string }>
      expect(Object.keys(deeper ?? {}).length, `${lng} deeper`).toBeGreaterThanOrEqual(2)
      const quiz = i18n.getResource(lng, 'translation', `lessons.${id}.quiz`) as Record<string, string>
      for (const f of ['q', 'a', 'b', 'c', 'answer', 'why']) expect(quiz?.[f]?.trim(), `${lng} quiz.${f}`).toBeTruthy()
      expect(['a', 'b', 'c']).toContain(quiz.answer)
    }
    const en = i18n.getResource('en', 'translation', `lessons.${id}.quiz`) as Record<string, string>
    const ar = i18n.getResource('ar', 'translation', `lessons.${id}.quiz`) as Record<string, string>
    expect(ar.answer, 'same answer in every language').toBe(en.answer)
    // Every lesson is based on at least one book chapter that exists, with a note saying what the book adds,
    // unless it is listed in WITHOUT_BOOK (no book on the list covers it), when its official page must be there.
    const reading = READING[id] ?? []
    const sources = SOURCES[id] ?? []
    if (WITHOUT_BOOK[id]) {
      expect(reading.length, 'listed as without a book').toBe(0)
      expect(sources.length, 'official page').toBe(1)
    } else {
      expect(reading.length, 'book chapters').toBeGreaterThanOrEqual(1)
      for (const lng of ['en', 'ar']) {
        const note = i18n.getResource(lng, 'translation', `lessons.${id}.deeper.book`) as { title: string; body: string } | undefined
        expect(note?.body?.trim(), `${lng} book note`).toBeTruthy()
      }
    }
    for (const r of reading) {
      const book: { chapters: Record<number, string> } = BOOKS[r.book]
      expect(book.chapters[r.chapter], `${r.book} chapter ${r.chapter}`).toBeTruthy()
      if (r.url) expect(r.url).toMatch(/^https:\/\//)
    }
    // At most one official page to check it online.
    expect(sources.length).toBeLessThanOrEqual(1)
    for (const s of sources) expect(s.url).toMatch(/^https:\/\//)
  })
})

describe('new lesson outcomes', () => {
  const story = (id: string, p: Params) => lessons.find((l) => l.id === id)!.story(p)

  it('promoting the same artifact keeps builds at one and production healthy', () => {
    const last = story('build-once', { rebuild: false }).at(-1)!
    expect(last.key).toBe('same')
    expect(last.metrics.find((x) => x.id === 'builds')!.n).toBe(1)
    expect(story('build-once', { rebuild: true }).at(-1)!.metrics.find((x) => x.id === 'builds')!.n).toBe(2)
  })

  it('only quarantining a flaky test avoids both reruns and shipped bugs', () => {
    const end = (policy: string) => story('flaky-tests', { policy }).at(-1)!.metrics
    expect(end('quarantine').find((x) => x.id === 'reruns')!.n).toBe(0)
    expect(end('rerun').find((x) => x.id === 'shipped')!.n).toBe(1)
    expect(end('retry').find((x) => x.id === 'shipped')!.n).toBe(0)
  })

  it('expand and contract never breaks the old app, a one-step rename does', () => {
    const errors = (style: string) => Math.max(...story('db-migrations', { style }).map((s) => s.metrics.find((x) => x.id === 'errors')!.n ?? 0))
    expect(errors('expand')).toBe(0)
    expect(errors('onestep')).toBeGreaterThan(0)
  })

  it('a key committed in code is flagged, a stored key is never leaked', () => {
    expect(story('secrets', { where: 'code' }).some((s) => s.metrics.find((x) => x.id === 'leaks')!.n === 1)).toBe(true)
    expect(story('secrets', { where: 'store' }).every((s) => s.metrics.find((x) => x.id === 'leaks')!.n === 0)).toBe(true)
  })
})
