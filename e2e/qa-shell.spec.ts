import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// QA(이슈 #12): 기획서 5절 일곱 화면의 제목·머리글을 한꺼번에 확인
const screens = [
  {
    path: '/',
    heading: '영화 전문 OTT',
    title: 'wavve-copy — 영화 전문 OTT 데모',
  },
  {
    path: '/movie/night-harbor',
    heading: '밤의 항구',
    title: '밤의 항구 — wavve-copy',
  },
  {
    path: '/watch/night-harbor',
    heading: '밤의 항구 재생',
    title: '밤의 항구 재생 — wavve-copy',
  },
  { path: '/search', heading: '검색', title: '검색 — wavve-copy' },
  { path: '/wishlist', heading: '찜 목록', title: '찜 목록 — wavve-copy' },
  {
    path: '/no/such/page',
    heading: '페이지를 찾을 수 없습니다',
    title: '페이지를 찾을 수 없음 — wavve-copy',
  },
  {
    path: '/watch/no-such-movie',
    heading: '작품을 찾을 수 없습니다',
    title: '작품을 찾을 수 없음 — wavve-copy',
  },
]

test('일곱 화면의 탭 제목이 기획서 표와 같고 서로 모두 다르다', async ({ page }) => {
  const seen: string[] = []
  for (const { path, heading, title } of screens) {
    await page.goto(path)
    // 홈 h1은 화면에서 숨김(낭독기용, 이슈 #13 정8)이라 문서에 있는지만 봄
    const h1 = page.getByRole('heading', { level: 1, name: heading })
    await (path === '/' ? expect(h1).toBeAttached() : expect(h1).toBeVisible())
    await expect(page).toHaveTitle(title)
    seen.push(await page.title())
  }
  expect(new Set(seen).size).toBe(screens.length)
})

for (const { path, heading } of screens) {
  test(`${path} 머리글의 로고·홈·검색·찜 링크가 맞는 주소를 가리킨다`, async ({ page }) => {
    await page.goto(path)
    // 홈 h1은 화면에서 숨김(낭독기용, 이슈 #13 정8)이라 문서에 있는지만 봄
    const h1 = page.getByRole('heading', { level: 1, name: heading })
    await (path === '/' ? expect(h1).toBeAttached() : expect(h1).toBeVisible())

    const banner = page.getByRole('banner')
    await expect(banner.getByRole('link', { name: 'wavve-copy' })).toHaveAttribute('href', '/')
    const nav = page.getByRole('navigation', { name: '주 메뉴' })
    await expect(nav.getByRole('link', { name: '홈' })).toHaveAttribute('href', '/')
    await expect(nav.getByRole('link', { name: '검색' })).toHaveAttribute('href', '/search')
    await expect(nav.getByRole('link', { name: '찜' })).toHaveAttribute('href', '/wishlist')

    // 본문 바로가기를 Enter로 누르면 본문이 초점을 받음
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: '본문 바로가기' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()
  })
}

for (const path of ['/', '/watch/night-harbor', '/wishlist', '/no/such/page']) {
  test(`${path} axe 검사(WCAG 2.2 AA) 위반이 없다`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached()
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations).toEqual([])
  })
}
