import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import '../i18n'
import { App } from './App'

describe('App', () => {
  beforeEach(() => {
    window.scrollTo = () => {}
    window.localStorage.clear()
    window.location.hash = ''
  })
  afterEach(cleanup)

  it('shows lesson 1 by default', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 2, name: 'How a commit travels' })).toBeTruthy()
  })

  it('shows the requested lesson from the hash', () => {
    window.location.hash = '#/cicd/2'
    render(<App />)
    expect(screen.getByRole('heading', { level: 2, name: 'A broken stage stops the line' })).toBeTruthy()
  })

  it('handles an unknown lesson', () => {
    window.location.hash = '#/cicd/99'
    render(<App />)
    expect(screen.getByText(/doesn't exist/)).toBeTruthy()
  })
})
