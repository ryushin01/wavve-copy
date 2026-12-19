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

    const nav = screen.getByRole('navigation', { name: '주 메뉴' })
    await user.click(within(nav).getByRole('link', { name: '검색' }))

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

    const nav = screen.getByRole('navigation', { name: '주 메뉴' })
    await user.click(within(nav).getByRole('link', { name: '찜' }))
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

describe('머리글(이슈 #31 AC1)', () => {
  it('로고 → 주 메뉴 넷(홈·장르별·검색·찜) → 검색·내 찜 목록 아이콘 링크 순서다', () => {
    renderAt('/')

    const header = screen.getByRole('banner')
    expect(within(header).getByRole('link', { name: 'wavve-copy' })).toHaveAttribute('href', '/')
    const nav = within(header).getByRole('navigation', { name: '주 메뉴' })
    const items = within(nav).getAllByRole('link')
    expect(items.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['홈', '/'],
      ['장르별', '/#genres'],
      ['검색', '/search'],
      ['찜', '/wishlist'],
    ])
    // 홈 화면에서는 "홈"에만 지금 화면 표시(정3)
    expect(items.filter((link) => link.getAttribute('aria-current') === 'page')).toEqual([
      items[0],
    ])

    // 아이콘 단추는 주 메뉴 밖, 머리글 안에 있음(정4)
    const [search] = within(header)
      .getAllByRole('link', { name: '검색' })
      .filter((link) => !nav.contains(link))
    const wishlist = within(header).getByRole('link', { name: '내 찜 목록' })
    expect(search).toHaveAttribute('href', '/search')
    expect(wishlist).toHaveAttribute('href', '/wishlist')
    expect(search).toBeDefined()
    expect(nav).not.toContainElement(wishlist)
  })

  it('검색 화면에서 "장르별"을 누르면 홈의 장르 줄 묶음으로 초점이 간다(정2)', async () => {
    const user = userEvent.setup()
    renderAt('/search')

    const nav = screen.getByRole('navigation', { name: '주 메뉴' })
    await user.click(within(nav).getByRole('link', { name: '장르별' }))

    expect(window.location.pathname).toBe('/')
    expect(window.location.hash).toBe('#genres')
    const genres = await screen.findByRole('region', { name: '장르별 영화' })
    await waitFor(() => expect(genres).toHaveFocus())
    // 장르별은 지금 화면 표시를 받지 않음
    expect(within(nav).getByRole('link', { name: '장르별' })).not.toHaveAttribute('aria-current')
  })

  it('홈에서 "장르별"을 다시 눌러도 장르 줄 묶음으로 초점이 간다(6.2)', async () => {
    const user = userEvent.setup()
    renderAt('/#genres')

    const genres = await screen.findByRole('region', { name: '장르별 영화' })
    await waitFor(() => expect(genres).toHaveFocus())
    genres.blur()
    const nav = screen.getByRole('navigation', { name: '주 메뉴' })

    await user.click(within(nav).getByRole('link', { name: '장르별' }))
    expect(genres).toHaveFocus()
  })
})

describe('바닥글(이슈 #31 AC2)', () => {
  it('링크 묶음 다섯·서비스 안내 두 줄·저작 표기가 있고 빈 링크가 없다', () => {
    renderAt('/')

    const footer = screen.getByRole('contentinfo')
    const nav = within(footer).getByRole('navigation', { name: '바닥글 메뉴' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['홈', '/'],
      ['장르별', '/#genres'],
      ['검색', '/search'],
      ['찜', '/wishlist'],
      ['소스 코드(GitHub)', 'https://github.com/ryushin01/wavve-copy'],
    ])
    expect(footer).toHaveTextContent(
      'wavve-copy는 영화만 모아 보는 OTT 웹 데모입니다. 로그인 없이 추천 배너와 장르별 목록, 상세 정보, 검색, 재생을 둘러볼 수 있습니다.',
    )
    expect(footer).toHaveTextContent(
      '영화 정보와 포스터·배너 그림은 모두 학습용으로 만든 가상 데이터이며, 찜과 이어보기 기록은 이 브라우저에만 저장됩니다.',
    )
    expect(footer).toHaveTextContent('© 2026 wavve-copy · 학습용 데모이며 실제 서비스가 아닙니다.')
    expect(document.querySelectorAll('a[href="#"]')).toHaveLength(0)
  })
})
