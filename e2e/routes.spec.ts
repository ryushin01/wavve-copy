import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// 화면 주소를 바로 열거나 메뉴로 오가는 흐름(이슈 #12 AC2·AC3)
const pages = [
  { path: '/movie/night-harbor', heading: '밤의 항구', title: '밤의 항구 — wavve-copy' },
  { path: '/watch/night-harbor', heading: '밤의 항구 재생', title: '밤의 항구 재생 — wavve-copy' },
  { path: '/search', heading: '검색', title: '검색 — wavve-copy' },
  { path: '/wishlist', heading: '찜 목록', title: '찜 목록 — wavve-copy' },
  { path: '/abc', heading: '페이지를 찾을 수 없습니다', title: '페이지를 찾을 수 없음 — wavve-copy' },
]

test.describe('화면 주소', () => {
  for (const { path, heading, title } of pages) {
    test(`${path}를 바로 열면 그 화면과 제목이 보인다`, async ({ page }) => {
      await page.goto(path)

      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await expect(page).toHaveTitle(title)
      // 모든 화면에 본문 바로가기·로고·주 메뉴가 있음
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name: '본문 바로가기' })).toBeFocused()
      await expect(page.getByRole('link', { name: 'wavve-copy' })).toBeVisible()
      await expect(page.getByRole('navigation', { name: '주 메뉴' })).toBeVisible()
    })
  }

  test('메뉴로 이동한 뒤 뒤로 가기를 하면 앞 화면으로 돌아간다', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: '주 메뉴' })

    await nav.getByRole('link', { name: '검색' }).click()
    await expect(page).toHaveURL(/\/search$/)
    await expect(page.getByRole('heading', { level: 1, name: '검색' })).toBeVisible()
    await expect(nav.getByRole('link', { name: '검색' })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('main')).toBeFocused()

    await page.goBack()
    await expect(page.getByRole('heading', { level: 1, name: '영화 전문 OTT' })).toBeVisible()
    await expect(page).toHaveTitle('wavve-copy — 영화 전문 OTT 데모')
  })

  // 이슈 #31 정7: 768px 미만은 로고·아이콘 윗줄, 메뉴 아랫줄. 모두 화면 안이고 가로 스크롤 없음
  test('360px 폭에서도 로고·메뉴·아이콘이 모두 화면 안에 들어간다', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto('/')

    const header = page.getByRole('banner')
    const logo = await header.getByRole('link', { name: 'wavve-copy' }).boundingBox()
    const icon = await header.getByRole('link', { name: '내 찜 목록' }).boundingBox()
    const wishlist = await page
      .getByRole('navigation', { name: '주 메뉴' })
      .getByRole('link', { name: '찜', exact: true })
      .boundingBox()
    // 로고·아이콘은 같은 윗줄, 메뉴는 그 아래 줄
    expect(logo && icon && Math.abs(logo.y + logo.height / 2 - (icon.y + icon.height / 2))).toBeLessThan(4)
    expect(logo && wishlist && wishlist.y >= logo.y + logo.height - 1).toBe(true)
    expect(wishlist && wishlist.x + wishlist.width).toBeLessThanOrEqual(360)
    expect(icon && icon.x + icon.width).toBeLessThanOrEqual(360)
    // e2e는 DOM 타입이 없어 요소의 ownerDocument로 페이지 폭을 읽음
    const overflow = await page.getByRole('banner').evaluate((el) => {
      const root = el.ownerDocument.documentElement
      return root.scrollWidth - root.clientWidth
    })
    expect(overflow).toBeLessThanOrEqual(0)
  })

  for (const path of ['/movie/night-harbor', '/search', '/movie/없는-id']) {
    test(`${path} axe 접근성 검사에서 위반이 없다`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()

      expect(results.violations).toEqual([])
    })
  }
})
