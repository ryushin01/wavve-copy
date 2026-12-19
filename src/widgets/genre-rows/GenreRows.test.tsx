import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Genre, Movie } from '../../entities/movie'
import { GenreRows } from './GenreRows'

// 시험용 영화(필드는 스키마를 따르는 최소 값)
const movie = (id: string, title: string, genres: Genre[]): Movie => ({
  id,
  title,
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

// 코미디·SF·로맨스·애니메이션은 0편 → 줄이 없어야 함
const MOVIES = [
  movie('night-harbor', '밤의 항구', ['드라마', '스릴러']),
  movie('red-line-run', '붉은 선의 질주', ['액션']),
  movie('quiet-house', '고요한 집', ['드라마']),
]

describe('장르별 가로 줄(AC1)', () => {
  it('영화가 있는 장르만 GENRES 순서대로 줄 제목을 보인다', () => {
    render(<GenreRows movies={MOVIES} />)

    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings.map((heading) => heading.textContent)).toEqual([
      '액션',
      '드라마',
      '스릴러',
    ])
  })

  it('줄마다 그 장르 영화 수만큼 제목 이름의 링크가 있고, 여러 장르 영화는 줄마다 나온다', () => {
    render(<GenreRows movies={MOVIES} />)

    const drama = screen.getByRole('region', { name: '드라마' })
    const links = within(drama).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual(['밤의 항구', '고요한 집'])
    expect(
      within(screen.getByRole('region', { name: '스릴러' })).getByRole('link', {
        name: '밤의 항구',
      }),
    ).toBeInTheDocument()
  })

  it('줄마다 장르 이름이 든 이전·다음 버튼이 있다', () => {
    render(<GenreRows movies={MOVIES} />)

    const action = screen.getByRole('region', { name: '액션' })
    expect(
      within(action).getByRole('button', { name: '액션 이전 영화' }),
    ).toHaveAttribute('type', 'button')
    expect(
      within(action).getByRole('button', { name: '액션 다음 영화' }),
    ).toBeInTheDocument()
  })

  it('줄 제목 옆에 편수가 보조 글자로 보인다(정7)', () => {
    render(<GenreRows movies={MOVIES} />)

    const drama = screen.getByRole('region', { name: '드라마' })
    expect(within(drama).getByText('2편')).toBeInTheDocument()
  })

  it('"더보기"를 누르면 줄이 펼쳐져 "접기"가 되고 화살표가 숨고, 다시 누르면 돌아온다(정13)', async () => {
    const user = userEvent.setup()
    render(<GenreRows movies={MOVIES} />)

    const drama = screen.getByRole('region', { name: '드라마' })
    const more = within(drama).getByRole('button', { name: '드라마 더보기' })
    expect(more).toHaveAttribute('aria-expanded', 'false')

    await user.click(more)
    expect(more).toHaveAccessibleName('드라마 접기')
    expect(more).toHaveAttribute('aria-expanded', 'true')
    expect(
      within(drama).queryByRole('button', { name: '드라마 다음 영화' }),
    ).not.toBeInTheDocument()

    await user.click(more)
    expect(more).toHaveAccessibleName('드라마 더보기')
    expect(more).toHaveAttribute('aria-expanded', 'false')
    expect(
      within(drama).getByRole('button', { name: '드라마 다음 영화' }),
    ).toBeInTheDocument()
  })

  it('넘칠 것이 없으면 이전·다음 버튼이 aria-disabled이고 눌러도 오류가 없다', async () => {
    render(<GenreRows movies={MOVIES} />)

    const next = screen.getByRole('button', { name: '드라마 다음 영화' })
    expect(next).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: '드라마 이전 영화' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await userEvent.click(next)
    expect(next).toHaveAttribute('aria-disabled', 'true')
  })
})

describe('포스터 링크(AC2)', () => {
  it('포스터 링크는 상세 주소로 가고 그림은 장식이다', () => {
    render(<GenreRows movies={MOVIES} />)

    const link = within(screen.getByRole('region', { name: '액션' })).getByRole(
      'link',
      { name: '붉은 선의 질주' },
    )
    expect(link).toHaveAttribute('href', '/movie/red-line-run')
    const image = link.querySelector('img')
    expect(image).toHaveAttribute('alt', '')
    expect(image).toHaveAttribute('src', '/mock/posters/drama.svg')
  })
})
