import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator } from '@playwright/test'

// 이슈 #31 머리글·주 메뉴·바닥글과 보조 글자 색(기획서 docs/specs/31-shell-header-footer.md 7절)
const SUBTLE = 'rgb(133, 133, 133)'
const MUTED = 'rgb(166, 171, 184)'

const box = async (locator: Locator) => {
  const rect = await locator.boundingBox()
  if (!rect) throw new Error('요소 상자를 찾지 못함')
  return rect
}

test.describe('머리글(AC1)', () => {
  for (const path of ['/', '/movie/night-harbor', '/search']) {
    test(`${path} 1440 폭: 74px 한 줄, 로고 x 100, 메뉴는 로고 옆, 아이콘 끝 x 1340`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(path)
      const header = page.getByRole('banner')
      const nav = header.getByRole('navigation', { name: '주 메뉴' })

      const headerBox = await box(header)
      expect(Math.abs(headerBox.height - 74)).toBeLessThanOrEqual(1.5)

      const logo = await box(header.getByRole('link', { name: 'wavve-copy' }))
      const home = await box(nav.getByRole('link', { name: '홈' }))
      const wishlistIcon = await box(header.getByRole('link', { name: '내 찜 목록' }))
      expect(Math.abs(logo.x - 100)).toBeLessThanOrEqual(4)
      const gap = home.x - (logo.x + logo.width)
      expect(gap).toBeGreaterThanOrEqual(40)
      expect(gap).toBeLessThanOrEqual(60)
      expect(Math.abs(wishlistIcon.x + wishlistIcon.width - 1340)).toBeLessThanOrEqual(4)
      expect(Math.abs(wishlistIcon.width - 44)).toBeLessThanOrEqual(1)
      expect(Math.abs(wishlistIcon.height - 44)).toBeLessThanOrEqual(1)

      // 로고·메뉴·아이콘이 같은 줄(세로 가운데 ±4)
      const middle = (b: { y: number; height: number }) => b.y + b.height / 2
      expect(Math.abs(middle(logo) - middle(home))).toBeLessThanOrEqual(4)
      expect(Math.abs(middle(logo) - middle(wishlistIcon))).toBeLessThanOrEqual(4)
    })
  }

  for (const width of [360, 390]) {
    test(`${width} 폭: 메뉴 넷과 아이콘 둘이 화면 안이고 가로 스크롤이 없다`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      const header = page.getByRole('banner')

      const links = [
        ...(await header.getByRole('navigation', { name: '주 메뉴' }).getByRole('link').all()),
        header.getByRole('link', { name: '내 찜 목록' }),
      ]
      expect(links).toHaveLength(5)
      for (const link of links) {
        const rect = await box(link)
        expect(rect.x).toBeGreaterThanOrEqual(0)
        expect(rect.x + rect.width).toBeLessThanOrEqual(width)
      }
      // e2e는 DOM 타입이 없어 요소의 ownerDocument로 페이지 폭을 읽음
    const overflow = await page.getByRole('banner').evaluate((el) => {
      const root = el.ownerDocument.documentElement
      return root.scrollWidth - root.clientWidth
    })
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }

  test('검색 화면에서 "장르별"을 누르면 홈 장르 줄 묶음으로 가고 초점이 간다', async ({ page }) => {
    await page.goto('/search')
    await page
      .getByRole('navigation', { name: '주 메뉴' })
      .getByRole('link', { name: '장르별' })
      .click()

    await expect(page).toHaveURL(/\/#genres$/)
    const genres = page.getByRole('region', { name: '장르별 영화' })
    await expect(genres).toBeFocused()
    // 부드러운 스크롤이 끝난 뒤 묶음 위쪽이 화면 안에 있음
    await expect
      .poll(async () => {
        const rect = await genres.boundingBox()
        const height = page.viewportSize()?.height ?? 0
        return rect !== null && rect.y >= -1 && rect.y < height
      })
      .toBe(true)

    await page.goBack()
    await expect(page).toHaveURL(/\/search$/)
  })

  test('아이콘 링크로 검색·찜 화면에 간다', async ({ page }) => {
    await page.goto('/')
    const header = page.getByRole('banner')
    await header.getByRole('link', { name: '내 찜 목록' }).click()
    await expect(page).toHaveURL(/\/wishlist$/)
    await expect(page.getByRole('heading', { level: 1, name: '찜 목록' })).toBeVisible()

    await header.getByRole('link', { name: '검색', exact: true }).last().click()
    await expect(page).toHaveURL(/\/search$/)
    await expect(page.getByRole('heading', { level: 1, name: '검색' })).toBeVisible()
  })
})

test.describe('바닥글(AC2)', () => {
  test('1440 폭: 화면 폭 전체, 높이 300px 이상, 글자는 x 100에서 시작', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const footer = page.getByRole('contentinfo')

    const rect = await box(footer)
    expect(Math.abs(rect.x)).toBeLessThanOrEqual(2)
    expect(Math.abs(rect.width - 1440)).toBeLessThanOrEqual(2)
    expect(rect.height).toBeGreaterThanOrEqual(300)
    const first = await box(footer.getByRole('link', { name: '홈' }))
    expect(Math.abs(first.x - 100)).toBeLessThanOrEqual(4)
    await expect(footer.getByText(/^wavve-copy는 영화만 모아 보는/)).toHaveCSS('color', SUBTLE)
  })
})

test.describe('보조 글자 색(AC3)', () => {
  test('1440 홈: 장르 줄 편수가 --color-text-subtle이다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('.genre-row-count').first()).toHaveCSS('color', SUBTLE)
  })

  test('상세 정보 줄: 390 폭(그림 아래)은 subtle, 1440 폭(그림 위)은 muted', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/movie/night-harbor')
    const meta = page.locator('.movie-meta')
    await expect(meta).toHaveCSS('color', SUBTLE)

    await page.setViewportSize({ width: 1440, height: 900 })
    await expect(meta).toHaveCSS('color', MUTED)
  })
})

test('390 폭 홈 axe 검사(WCAG 2.2 AA) 위반이 없다(AC5)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('region', { name: '장르별 영화' })).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(results.violations).toEqual([])
})
