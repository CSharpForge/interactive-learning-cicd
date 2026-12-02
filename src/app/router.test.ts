import { describe, expect, it } from 'vitest'
import { lessonHref, parseHash } from './router'

describe('router', () => {
  it('parses a lesson number', () => expect(parseHash('#/cicd/2')).toEqual({ lesson: 2 }))
  it('treats an empty hash as no lesson', () => expect(parseHash('')).toEqual({ lesson: null }))
  it('rejects junk', () => {
    expect(parseHash('#/cicd/abc').lesson).toBeNull()
    expect(parseHash('#/cicd/0').lesson).toBeNull()
    expect(parseHash('#/cicd/1.5').lesson).toBeNull()
  })
  it('builds hrefs', () => expect(lessonHref('cicd', 3)).toBe('#/cicd/3'))
})
