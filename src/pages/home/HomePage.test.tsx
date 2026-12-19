import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Movie } from '../../entities/movie'
import { HomePage } from './HomePage'

// 목 데이터 조회 함수를 가짜로 바꿔 읽는 중·빈 목록·오류를 만듦
const { getMoviesMock } = vi.hoisted(() => ({ getMoviesMock: vi.fn() }))
vi.mock('../../entities/movie/api', () => ({
  getMovies: getMoviesMock,
  getMovie: vi.fn(),
}))

function renderHome() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <HomePage />
    </QueryClientProvider>,
  )
}

afterEach(() => {
  getMoviesMock.mockReset()
})

describe('홈 영화 목록 상태(AC3)', () => {
  it('읽는 중에는 안내 칸에 "불러오는 중"이 보이고 장르 줄은 없다', () => {
    getMoviesMock.mockReturnValue(new Promise<Movie[]>(() => {}))
    renderHome()

    expect(screen.getByRole('status')).toHaveTextContent(
      '영화 목록을 불러오는 중입니다.',
    )
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })

  it('영화가 0편이면 "보여 드릴 영화가 없습니다."가 보이고 장르 줄은 없다', async () => {
    getMoviesMock.mockResolvedValue([])
    renderHome()

    expect(await screen.findByText('보여 드릴 영화가 없습니다.')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('보여 드릴 영화가 없습니다.')
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })

  it('읽지 못하면 "불러오지 못했습니다."가 보이고 장르 줄은 없다', async () => {
    getMoviesMock.mockRejectedValue(new Error('실패'))
    renderHome()

    expect(await screen.findByText('영화 목록을 불러오지 못했습니다.')).toBeVisible()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })
})
