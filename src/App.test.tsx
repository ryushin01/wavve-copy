import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

// 주소를 바꾼 뒤 화면 틀을 그림(시험마다 새 Query 캐시, 실패 재시도 없음)
function renderAt(path: string) {
  window.history.replaceState(null, '', path)
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  )
}

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('화면 틀(AC3)', () => {
  it('본문 바로가기·로고·주 메뉴·바닥글이 있다', () => {
    renderAt('/')

    expect(screen.getByRole('link', { name: '본문 바로가기' })).toHaveAttribute(
      'href',
      '#main',
    )
    expect(screen.getByRole('link', { name: 'wavve-copy' })).toHaveAttribute(
      'href',
      '/',
    )
    const nav = screen.getByRole('navigation', { name: '주 메뉴' })
    expect(within(nav).getByRole('link', { name: '홈' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: '검색' })).toHaveAttribute(
      'href',
      '/search',
    )
    expect(within(nav).getByRole('link', { name: '찜' })).toHaveAttribute(
      'href',
      '/wishlist',
    )
    expect(screen.getByRole('contentinfo')).toHaveTextContent('학습용 데모')
  })
})

describe('화면별 주소·제목(AC2·AC3)', () => {
  it('홈은 조회한 영화 편수를 보여 준다', async () => {
    renderAt('/')

    expect(
      screen.getByRole('heading', { level: 1, name: '영화 전문 OTT' }),
    ).toBeInTheDocument()
    expect(await screen.findByText(/영화 \d+편을 준비했습니다/)).toBeInTheDocument()
    expect(document.title).toBe('wavve-copy — 영화 전문 OTT 데모')
  })

  it('홈 맨 위에 추천 영화 배너가 편수 안내보다 앞에 있고 첫 장면은 "1 / 4"다', async () => {
    renderAt('/')

    const banner = await screen.findByRole('region', { name: '추천 영화' })
    const status = await screen.findByText(/영화 \d+편을 준비했습니다/)
    expect(
      banner.compareDocumentPosition(status) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(within(banner).getByRole('group')).toHaveAccessibleName('1 / 4')
    expect(within(banner).getByRole('link', { name: '밤의 항구' })).toHaveAttribute(
      'href',
      '/movie/night-harbor',
    )
  })

  it.each([
    ['/search', '검색', '검색 — wavve-copy', '검색'],
    ['/wishlist', '찜 목록', '찜 목록 — wavve-copy', '찜'],
    ['/abc', '페이지를 찾을 수 없습니다', '페이지를 찾을 수 없음 — wavve-copy', null],
  ])('%s → h1 "%s", 제목 "%s"', async (path, heading, title, current) => {
    renderAt(path)

    expect(
      await screen.findByRole('heading', { level: 1, name: heading }),
    ).toBeInTheDocument()
    expect(document.title).toBe(title)
    const nav = screen.getByRole('navigation', { name: '주 메뉴' })
    const currentLinks = within(nav)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(currentLinks.map((link) => link.textContent)).toEqual(
      current ? [current] : [],
    )
  })

  it('상세·재생 화면은 영화 제목을 h1과 탭 제목에 쓴다', async () => {
    renderAt('/movie/night-harbor')
    expect(
      await screen.findByRole('heading', { level: 1, name: '밤의 항구' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('밤의 항구 — wavve-copy')
    expect(screen.getByRole('link', { name: '재생' })).toHaveAttribute(
      'href',
      '/watch/night-harbor',
    )
  })

  it('재생 화면은 "<제목> 재생"을 보여 준다', async () => {
    renderAt('/watch/night-harbor')
    expect(
      await screen.findByRole('heading', { level: 1, name: '밤의 항구 재생' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('밤의 항구 재생 — wavve-copy')
  })

  it('없는 영화는 "작품을 찾을 수 없습니다"와 홈 링크를 보여 준다', async () => {
    renderAt('/movie/없는-id')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: '작품을 찾을 수 없습니다',
      }),
    ).toBeInTheDocument()
    expect(document.title).toBe('작품을 찾을 수 없음 — wavve-copy')
    expect(screen.getByRole('link', { name: '홈으로 가기' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})

describe('화면 전환(AC2)', () => {
  it('메뉴를 누르면 페이지를 다시 받지 않고 화면이 바뀌고 본문에 초점이 간다', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await user.click(screen.getByRole('link', { name: '검색' }))

    expect(
      screen.getByRole('heading', { level: 1, name: '검색' }),
    ).toBeInTheDocument()
    expect(window.location.pathname).toBe('/search')
    expect(document.title).toBe('검색 — wavve-copy')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('뒤로 가기를 하면 앞 화면으로 돌아간다', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await user.click(screen.getByRole('link', { name: '찜' }))
    expect(
      screen.getByRole('heading', { level: 1, name: '찜 목록' }),
    ).toBeInTheDocument()

    window.history.back()

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: '영화 전문 OTT' }),
      ).toBeInTheDocument(),
    )
    expect(document.title).toBe('wavve-copy — 영화 전문 OTT 데모')
  })
})
