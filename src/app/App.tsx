import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { chapters, lessons, TOPIC } from '../lessons'
import { PipelineLesson } from '../visuals/PipelineLesson'
import { useProgress } from './progress'
import { lessonHref, useHashRoute } from './router'
import { useTheme } from './theme'

function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <polygon points="16,4 28,11 16,18 4,11" fill="var(--tag-mint)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="4,11 16,18 16,29 4,22" fill="var(--tag-lilac)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="28,11 16,18 16,29 28,22" fill="var(--tag-peach)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function App() {
  const { t } = useTranslation()
  const route = useHashRoute()
  const { progress, visit, complete } = useProgress()
  const { theme, toggle } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  const lesson = route.lesson === null ? lessons[Math.min(progress.last, lessons.length) - 1] : lessons[route.lesson - 1]

  useEffect(() => {
    if (lesson) visit(lesson.number)
    window.scrollTo(0, 0)
  }, [lesson, visit])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const next = lesson ? lessons[lesson.number] : undefined
  const chapterNumber = lesson ? chapters.findIndex((c) => c.id === lesson.chapterId) + 1 : 0

  return (
    <>
      <header className="topbar">
        <button className="btn" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-controls="lesson-drawer">
          ☰ <span>{t('nav.lessons')}</span>
        </button>
        <h1 className="brand">
          <Logo /> {t('app.title')} <small>{t('app.badge')}</small>
        </h1>
        <button className="btn btn--icon" onClick={toggle} aria-label={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}>
          <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
        </button>
      </header>

      <div className="drawer-backdrop" data-open={menuOpen} onClick={() => setMenuOpen(false)} />
      <nav id="lesson-drawer" className="drawer" data-open={menuOpen} inert={!menuOpen} aria-label={t('nav.lessons')}>
        <div className="drawer__head">
          <span>{t('nav.lessons')}</span>
          <button className="btn btn--icon" onClick={() => setMenuOpen(false)} aria-label={t('nav.close')}>✕</button>
        </div>
        {chapters.map((c, ci) => (
          <div className="chapter" key={c.id}>
            <h3 className="eyebrow">{t('nav.chapterLabel', { n: String(ci + 1).padStart(2, '0'), title: t(`chapters.${c.id}.title`) })}</h3>
            <ul className="lesson-list">
              {lessons.filter((l) => l.chapterId === c.id).map((l) => (
                <li key={l.id}>
                  <a className="lesson-link" href={lessonHref(TOPIC, l.number)} onClick={() => setMenuOpen(false)} aria-current={lesson?.id === l.id ? 'page' : undefined}>
                    <span className="lesson-link__num">{l.number}</span>
                    <span>{t(`lessons.${l.id}.title`)}</span>
                    {progress.completed.includes(l.number) && <span className="lesson-link__done" role="img" aria-label={t('nav.done')}>✓</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <main className="page">
        {lesson ? (
          <PipelineLesson
            key={lesson.id}
            lessonId={lesson.id}
            number={lesson.number}
            total={lessons.length}
            chapterNumber={chapterNumber}
            chapterId={lesson.chapterId}
            minutes={lesson.minutes}
            allowBreak={lesson.visual.allowBreak}
            initialFailAt={lesson.visual.initialFailAt}
            next={next ? { href: lessonHref(TOPIC, next.number), id: next.id } : null}
            complete={complete}
          />
        ) : (
          <p>
            {t('lesson.notFound')} <a href={lessonHref(TOPIC, 1)}>{t('lesson.goFirst')}</a>
          </p>
        )}
      </main>
    </>
  )
}
