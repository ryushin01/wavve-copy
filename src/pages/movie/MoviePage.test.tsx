import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Genre, Movie } from '../../entities/movie'
import { formatRuntime, pickRelated } from './movie-detail'
import { MoviePage } from './MoviePage'

// 조회 함수를 가짜로 바꿔 둠. 기본은 실제 목 데이터를 그대로 돌려주고, 시험마다 덮어써 빈 목록·실패를 만듦
const { getMoviesMock, getMovieMock } = vi.hoisted(() => ({
  getMoviesMock: vi.fn(),
  getMovieMock: vi.fn(),
}))
vi.mock('../../entities/movie/api', () => ({
  getMovies: getMoviesMock,
  getMovie: getMovieMock,
}))

const actualApi = await vi.importActual<typeof import('../../entities/movie/api')>(
  '../../entities/movie/api',
)

beforeEach(() => {
  getMoviesMock.mockImplementation(actualApi.getMovies)
  getMovieMock.mockImplementation(actualApi.getMovie)
})

afterEach(() => {
  getMoviesMock.mockReset()
  getMovieMock.mockReset()
})

function renderMovie(id: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MoviePage id={id} />
    </QueryClientProvider>,
  )
}

// 시험용 영화(필드는 스키마를 따르는 최소 값)
const movie = (id: string, genres: Genre[]): Movie => ({
  id,
  title: id,
  synopsis: '시험용 줄거리입니다. 열 글자 이상.',
  genres,
  year: 2024,
  rating: '15',
  runtime: 100,
  posterUrl: 'mock/posters/drama.svg',
  bannerUrl: 'mock/banners/drama.svg',
  videoUrl: 'mock/videos/sample.mp4',
  featured: false,
})

describe('상영 시간 바꾸기', () => {
  it.each([
    [52, '52분'],
    [112, '1시간 52분'],
    [120, '2시간'],
  ])('%i분은 "%s"', (minutes, text) => {
    expect(formatRuntime(minutes)).toBe(text)
  })
})

describe('같은 장르 고르기', () => {
  it('자기 자신을 빼고, 겹치는 장르 수가 많은 순(같으면 원래 순서)으로 최대 6편', () => {
    const base = movie('base', ['드라마', '스릴러'])
    const movies = [
      base,
      movie('a', ['드라마']),
      movie('b', ['액션']),
      movie('c', ['드라마', '스릴러']),
      movie('d', ['스릴러']),
      movie('e', ['드라마']),
      movie('f', ['드라마']),
      movie('g', ['드라마']),
      movie('h', ['드라마']),
    ]
    expect(pickRelated(base, movies).map((m) => m.id)).toEqual([
      'c',
      'a',
      'd',
      'e',
      'f',
      'g',
    ])
  })
})

describe('영화 상세 화면(AC1)', () => {
  it('제목·줄거리·정보 줄(연도·관람 등급·상영 시간·장르)과 배경 그림이 보인다', async () => {
    const { container } = renderMovie('night-harbor')

    expect(
      await screen.findByRole('heading', { level: 1, name: '밤의 항구' }),
    ).toBeInTheDocument()
    const actual = await actualApi.getMovie('night-harbor')
    expect(screen.getByText(actual?.synopsis ?? '')).toBeInTheDocument()
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'P' &&
          element.textContent === '2024 · 15세 이상 관람가 · 1시간 58분 · 드라마, 스릴러',
      ),
    ).toBeInTheDocument()
    const banner = container.querySelector('.movie-hero-image')
    expect(banner).toHaveAttribute('alt', '')
    expect(banner?.getAttribute('src')).toMatch(/mock\/banners\/[a-z-]+\.svg$/)
  })
})

describe('재생과 같은 장르의 다른 영화(AC2)', () => {
  it('"재생" 링크는 /watch/<id>로 간다', async () => {
    renderMovie('night-harbor')

    expect(await screen.findByRole('link', { name: '재생' })).toHaveAttribute(
      'href',
      '/watch/night-harbor',
    )
  })

  it('같은 장르 영역에 장르가 겹치는 다른 영화 1~6편이 있고 자기 자신은 없다', async () => {
    renderMovie('night-harbor')

    const region = await screen.findByRole('region', {
      name: '같은 장르의 다른 영화',
    })
    const links = await within(region).findAllByRole('link')
    expect(links.length).toBeGreaterThanOrEqual(1)
    expect(links.length).toBeLessThanOrEqual(6)
    expect(links.map((link) => link.getAttribute('href'))).not.toContain(
      '/movie/night-harbor',
    )
    const movies = await actualApi.getMovies()
    for (const link of links) {
      const found = movies.find((m) => `/movie/${m.id}` === link.getAttribute('href'))
      expect(
        found?.genres.some((genre) => genre === '드라마' || genre === '스릴러'),
      ).toBe(true)
    }
  })

  it('같은 장르의 다른 영화가 없으면 안내 글자가 보인다', async () => {
    const only = movie('only-one', ['SF'])
    getMoviesMock.mockResolvedValue([only, movie('other', ['액션'])])
    getMovieMock.mockResolvedValue(only)
    renderMovie('only-one')

    expect(
      await screen.findByText('같은 장르의 다른 영화가 없습니다.'),
    ).toBeInTheDocument()
  })

  it('목록을 못 읽어도 위쪽 영화 정보는 보이고 같은 장르 영역에 실패 안내가 보인다', async () => {
    getMoviesMock.mockRejectedValue(new Error('실패'))
    getMovieMock.mockResolvedValue(movie('alone', ['SF']))
    renderMovie('alone')

    expect(
      await screen.findByText('같은 장르 영화를 불러오지 못했습니다.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'alone' })).toBeInTheDocument()
  })
})

describe('없는 영화(AC3)', () => {
  it('"작품을 찾을 수 없습니다"와 홈 링크가 보인다', async () => {
    renderMovie('없는-영화')

    expect(
      await screen.findByRole('heading', { level: 1, name: '작품을 찾을 수 없습니다' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '홈으로 가기' })).toHaveAttribute('href', '/')
  })
})
