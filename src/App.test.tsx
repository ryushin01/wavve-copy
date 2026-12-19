import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('기본 화면 틀', () => {
  it('본문 바로가기·첫 화면 제목·바닥글 안내를 보여 준다', () => {
    render(<App />)

    expect(screen.getByRole('link', { name: '본문 바로가기' })).toHaveAttribute(
      'href',
      '#main',
    )
    expect(
      screen.getByRole('heading', { level: 1, name: '영화 전문 OTT' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent('학습용 데모')
  })
})
