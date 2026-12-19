import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Movie } from '../../entities/movie'
import { HeroBanner } from './HeroBanner'

// 시험용 추천 영화 3편(필드는 스키마를 따르는 최소 값)
const movie = (id: string, title: string): Movie => ({
  id,
  title,
  synopsis: '시험용 줄거리입니다. 열 글자 이상.',
  genres: ['드라마', '스릴러'],
  year: 2024,
  rating: '15',
  runtime: 100,
  posterUrl: 'mock/posters/drama.svg',
  bannerUrl: 'mock/banners/drama.svg',
  videoUrl: 'mock/videos/sample.mp4',
  featured: true,
})

const MOVIES = [
  movie('night-harbor', '밤의 항구'),
  movie('last-signal', '마지막 신호'),
  movie('red-line-run', '붉은 선의 질주'),
]

// 동작 줄이기 설정 흉내: matchMedia가 reduce 질의에 matches를 돌려줌
function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduce && query.includes('reduce'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

const slide = () => screen.getByRole('group')
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  mockReducedMotion(false)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('홈 슬라이드 배너(AC1)', () => {
  it('첫 장면은 "1 / 3"이고 6초마다 다음으로, 마지막 다음은 첫 번째로 넘어간다', () => {
    render(<HeroBanner movies={MOVIES} />)

    expect(screen.getByRole('region', { name: '추천 영화' })).toBeInTheDocument()
    expect(slide()).toHaveAccessibleName('1 / 3')
    advance(5999)
    expect(slide()).toHaveAccessibleName('1 / 3')
    advance(1)
    expect(slide()).toHaveAccessibleName('2 / 3')
    // 장면이 바뀐 뒤 다음 타이머가 걸리므로 6초씩 나눠 흘림
    advance(6000)
    advance(6000)
    expect(slide()).toHaveAccessibleName('1 / 3')
  })

  it('다음·이전 버튼으로 장면이 바뀐다(처음에서 이전은 마지막)', () => {
    render(<HeroBanner movies={MOVIES} />)

    fireEvent.click(screen.getByRole('button', { name: '다음 작품' }))
    expect(slide()).toHaveAccessibleName('2 / 3')
    fireEvent.click(screen.getByRole('button', { name: '이전 작품' }))
    fireEvent.click(screen.getByRole('button', { name: '이전 작품' }))
    expect(slide()).toHaveAccessibleName('3 / 3')
  })

  it('멈춤을 누르면 글자가 바뀌고 넘기지 않으며, 시작을 누르면 다시 넘긴다', () => {
    render(<HeroBanner movies={MOVIES} />)

    fireEvent.click(screen.getByRole('button', { name: '자동 넘김 멈춤' }))
    const start = screen.getByRole('button', { name: '자동 넘김 시작' })
    // 멈춘 뒤 이전·다음을 눌러도 다시 시작하지 않음(정4)
    fireEvent.click(screen.getByRole('button', { name: '다음 작품' }))
    advance(12000)
    expect(slide()).toHaveAccessibleName('2 / 3')

    fireEvent.click(start)
    expect(screen.getByRole('button', { name: '자동 넘김 멈춤' })).toBeInTheDocument()
    advance(6000)
    expect(slide()).toHaveAccessibleName('3 / 3')
  })

  it('배너 안에 초점이 있는 동안은 넘기지 않고, 벗어나면 이어 넘긴다', () => {
    render(<HeroBanner movies={MOVIES} />)

    const next = screen.getByRole('button', { name: '다음 작품' })
    act(() => next.focus())
    advance(12000)
    expect(slide()).toHaveAccessibleName('1 / 3')
    // 잠깐 멈춤은 버튼 글자를 바꾸지 않음(정5)
    expect(screen.getByRole('button', { name: '자동 넘김 멈춤' })).toBeInTheDocument()

    act(() => next.blur())
    advance(6000)
    expect(slide()).toHaveAccessibleName('2 / 3')
  })

  it('자동 넘김 중에는 낭독하지 않고, 멈추면 바뀐 장면을 낭독한다', () => {
    render(<HeroBanner movies={MOVIES} />)

    const live = slide().parentElement
    expect(live).toHaveAttribute('aria-live', 'off')
    fireEvent.click(screen.getByRole('button', { name: '자동 넘김 멈춤' }))
    expect(live).toHaveAttribute('aria-live', 'polite')
  })

  it('추천이 1편이면 넘김 버튼을 그리지 않는다', () => {
    render(<HeroBanner movies={MOVIES.slice(0, 1)} />)

    expect(screen.getByRole('link', { name: '밤의 항구' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('배너 링크(AC2)', () => {
  it('장면 링크 이름은 영화 제목이고 상세 주소를 가리킨다', () => {
    render(<HeroBanner movies={MOVIES} />)

    expect(screen.getByRole('link', { name: '밤의 항구' })).toHaveAttribute(
      'href',
      '/movie/night-harbor',
    )
    fireEvent.click(screen.getByRole('button', { name: '다음 작품' }))
    expect(screen.getByRole('link', { name: '마지막 신호' })).toHaveAttribute(
      'href',
      '/movie/last-signal',
    )
  })
})

describe('동작 줄이기(AC3)', () => {
  it('reduce 설정이면 멈춘 채 시작하고 저절로 넘기지 않는다', () => {
    mockReducedMotion(true)
    render(<HeroBanner movies={MOVIES} />)

    expect(screen.getByRole('button', { name: '자동 넘김 시작' })).toBeInTheDocument()
    advance(12000)
    expect(slide()).toHaveAccessibleName('1 / 3')
  })
})
