import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PauseIcon, PlayIcon, ResetIcon } from './Icon'
import { IsoScene } from './IsoScene'
import { buildSteps, STAGES, totalSeconds, type NodeStatus, type Stage, type StepTag } from './pipelineSteps'

const STEP_MS = 2600
const TAG_CHIP: Record<StepTag, string> = { trigger: 'lilac', build: 'sky', test: 'peach', deploy: 'mint', problem: 'peach' }

interface Props {
  lessonId: string
  number: number
  total: number
  chapterNumber: number
  chapterId: string
  minutes: number
  allowBreak: boolean
  initialFailAt: Stage | null
  next: { href: string; id: string } | null
  complete: (n: number) => void
}

export function PipelineLesson(p: Props) {
  const { t } = useTranslation()
  const [failAt, setFailAt] = useState<Stage | null>(p.initialFailAt)
  const steps = useMemo(() => buildSteps(failAt), [failAt])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const last = steps.length - 1
  const i = Math.min(index, last)
  const step = steps[i]
  const atEnd = i >= last
  const running = playing && !atEnd

  const go = useCallback((n: number) => setIndex(Math.max(0, Math.min(n, last))), [last])

  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(() => go(i + 1), STEP_MS)
    return () => window.clearTimeout(id)
  }, [running, i, go])

  const { complete, number } = p
  useEffect(() => {
    if (atEnd) complete(number)
  }, [atEnd, complete, number])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('select, input, textarea') || e.altKey || e.ctrlKey || e.metaKey) return
      const rtl = document.documentElement.dir === 'rtl'
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) go(i + 1)
      if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) go(i - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, i])

  const total = totalSeconds(step)
  const params = {
    seconds: step.stage ? (step.seconds[step.stage] ?? 0) : 0,
    total,
    stage: step.failed ? t(`nodes.${step.failed}`) : '',
  }
  const text = (field: string) => t(`steps.${step.key}.${field}`, params)
  const nextStepTitle = !atEnd ? t(`steps.${steps[i + 1].key}.title`, { ...params, seconds: 0, stage: '' }) : ''

  const metricState = (s: Stage): NodeStatus => step.statuses[s]
  const sec = (n: number | null) => (n === null ? t('metrics.none') : t('metrics.seconds', { n }))

  const onPickFail = (value: string) => {
    setFailAt(value === '' ? null : (value as Stage))
    setIndex(0)
    setPlaying(false)
  }

  return (
    <article>
      <header className="lesson-head">
        <p className="eyebrow">{t('nav.chapterLabel', { n: String(p.chapterNumber).padStart(2, '0'), title: t(`chapters.${p.chapterId}.title`) })} / {t('nav.lessonOf', { n: p.number, total: p.total })}</p>
        <h2 className="lesson-title">{t(`lessons.${p.lessonId}.title`)}</h2>
        <div className="chips">
          <span className="chip chip--butter">{t('lesson.minutes', { n: p.minutes })}</span>
          <span className="chip chip--mint">{t('lesson.level')}</span>
          <span className="chip chip--lilac">{t('lesson.steps', { n: steps.length })}</span>
        </div>
        <p className="lesson-sub">{t(`lessons.${p.lessonId}.body`)}</p>
      </header>

      <div className="lesson-grid">
        <div className="col-scene">
          <section className="card scene-card">
            <div className="metrics">
              {STAGES.map((s) => (
                <div className="metric" key={s} data-state={metricState(s)}>
                  <span className="metric__label">{t(`metrics.${s}`)}</span>
                  <span className="metric__value">{sec(step.seconds[s])}</span>
                </div>
              ))}
              <div className="metric" data-state={step.failed ? 'fail' : 'idle'}>
                <span className="metric__label">{t('metrics.total')}</span>
                <span className="metric__value">{total > 0 ? sec(total) : t('metrics.none')}</span>
              </div>
            </div>

            <IsoScene step={step} commit="a1b2c3" />

            <div className="scene-controls">
              <div className="legend" aria-hidden="true">
                {(['running', 'ok', 'fail', 'skipped'] as const).map((k) => (
                  <span key={k}>
                    <i style={{ background: { running: 'var(--run)', ok: 'var(--ok)', fail: 'var(--bad)', skipped: 'var(--paper)' }[k] }} />
                    {t(`legend.${k}`)}
                  </span>
                ))}
              </div>
              <button className="btn btn--icon" onClick={() => { setIndex(0); setPlaying(false) }} aria-label={t('controls.reset')} title={t('controls.reset')} disabled={i === 0}>
                <ResetIcon />
              </button>
              <button className="btn btn--icon" onClick={() => setPlaying((v) => !v)} aria-label={running ? t('controls.pause') : t('controls.play')} title={running ? t('controls.pause') : t('controls.play')} disabled={atEnd}>
                {running ? <PauseIcon /> : <PlayIcon />}
              </button>
            </div>

            {p.allowBreak && (
              <div className="fail-picker">
                <label htmlFor="fail-at">{t('controls.failLabel')}</label>
                <select id="fail-at" value={failAt ?? ''} onChange={(e) => onPickFail(e.target.value)}>
                  <option value="">{t('controls.failNone')}</option>
                  {STAGES.map((s) => (
                    <option key={s} value={s}>{t(`nodes.${s}`)}</option>
                  ))}
                </select>
              </div>
            )}
          </section>
        </div>

        <div className="col-text">
          <section className="card stepper-card">
            <div className="stepper-head">
              <span>{t('stepper.heading')}</span>
              <span>{t('stepper.position', { n: i + 1, total: steps.length })}</span>
            </div>
            <ol className="stepper">
              {steps.map((s, n) => (
                <li key={s.key} className={[n < i ? 'done' : '', n === i ? 'current' : '', s.key.startsWith('fail') ? 'fail' : ''].join(' ')}>
                  <button
                    onClick={() => go(n)}
                    aria-current={n === i ? 'step' : undefined}
                    aria-label={t('stepper.stepLabel', { n: n + 1, title: t(`steps.${s.key}.short`) })}
                  >
                    {n + 1}
                  </button>
                  {n === i && <span className="stepper__short">{t(`steps.${s.key}.short`)}</span>}
                </li>
              ))}
            </ol>
          </section>

          <section className="card step-card" key={`${failAt}-${step.key}`} aria-live="polite">
            <div className="step-top">
              <span className="eyebrow">{t('stepper.position', { n: i + 1, total: steps.length })}</span>
              <span className={`chip chip--${TAG_CHIP[step.tag]}`}>{t(`tags.${step.tag}`)}</span>
            </div>
            <h3 className="step-title">{text('title')}</h3>
            <p className="step-body">{text('body')}</p>
            <div className="changed">
              <span className="eyebrow">{t('stepper.whatChanged')}</span>
              <ul><li>{text('changed')}</li></ul>
            </div>
          </section>

          <aside className="notice">
            <p className="eyebrow">{t('lesson.notice')}</p>
            <p>{t(`lessons.${p.lessonId}.notice`)}</p>
          </aside>
        </div>
      </div>

      <div className="bar">
        <div className="bar__inner">
          <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>← {t('controls.back')}</button>
          {!atEnd && (
            <button className="btn btn--cta" onClick={() => go(i + 1)}>
              <span>{t('controls.next', { title: nextStepTitle })}</span><span aria-hidden="true">→</span>
            </button>
          )}
          {atEnd && p.next && (
            <a className="btn btn--cta" href={p.next.href}>
              <span>{t('controls.nextLesson', { title: t(`lessons.${p.next.id}.title`) })}</span><span aria-hidden="true">→</span>
            </a>
          )}
          {atEnd && !p.next && <span className="btn btn--cta" aria-disabled="true">{t('controls.finished')}</span>}
        </div>
      </div>
    </article>
  )
}
