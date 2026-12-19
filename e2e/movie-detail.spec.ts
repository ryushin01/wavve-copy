import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// 이슈 #15 영화 상세 화면(기획서 docs/specs/15-movie-detail.md 7절)
const hero = (page: Page) => page.getByRole('region', { name: '밤의 항구' })
const related = (page: Page) =>
  page.getByRole('region', { name: '같은 장르의 다른 영화' })

test.describe('영화 상세 화면', () => {
  test('제목·정보 줄·줄거리·배경 그림이 보인다(AC1)', async ({ page }) => {
    await page.goto('/movie/night-harbor')

    await expect(page.getByRole('heading', { level: 1, name: '밤의 항구' })).toBeVisible()
    await expect(
      hero(page).getByText('2024 · 15세 이상 관람가 · 1시간 58분 · 드라마, 스릴러'),
    ).toBeVisible()
    await expect(hero(page).locator('img')).toBeVisible()
    await expect(page).toHaveTitle('밤의 항구 — wavve-copy')
  })

  test('1440 폭에서 배경 영역은 머리글 바로 아래 화면 폭 × 508px, 글자는 x 100(AC1)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '데스크톱 배치 검사')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/movie/night-harbor')
    const box = await hero(page).boundingBox()
    const header = await page.getByRole('banner').boundingBox()
    if (!box || !header) throw new Error('배경 영역·머리글을 찾지 못함')

    expect(box.x).toBe(0)
    expect(Math.abs(box.width - 1440)).toBeLessThanOrEqual(2)
    expect(Math.abs(box.height - 508)).toBeLessThanOrEqual(2)
    expect(Math.abs(box.y - (header.y + header.height))).toBeLessThanOrEqual(2)

    const title = await page.getByRole('heading', { level: 1 }).boundingBox()
    expect(Math.abs((title?.x ?? 0) - 100)).toBeLessThanOrEqual(2)

    // 같은 장르 영역 안쪽은 홈 장르 줄과 같은 본문 폭(x 100·폭 1240)
    const list = await related(page).getByRole('list').boundingBox()
    expect(Math.abs((list?.x ?? 0) - 100)).toBeLessThanOrEqual(2)
    expect(Math.abs((list?.width ?? 0) - 1240)).toBeLessThanOrEqual(2)
  })

  test('1440 폭에서 왼쪽·아래 그라데이션이 배경 그림 위에 깔린다(AC1, 디자인 QA 되돌림)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '데스크톱 배치 검사')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/movie/night-harbor')
    const box = await hero(page).boundingBox()
    if (!box) throw new Error('배경 영역을 찾지 못함')

    // 가상 요소(::before)는 그 주인 요소로 잡히므로, 그림이 위에 있으면 img가, 그라데이션이 위면 section이 잡힘
    const topTag = await page.evaluate<string>(
      `document.elementFromPoint(${box.x + box.width - 10}, ${box.y + box.height - 10})?.tagName ?? ''`,
    )
    expect(topTag).toBe('SECTION')
  })

  test('390 폭에서 가로 스크롤 없이 그림 아래 제목·재생이 보인다(AC1)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/movie/night-harbor')
    await expect(page.getByRole('heading', { level: 1, name: '밤의 항구' })).toBeVisible()
    await expect(page.getByRole('link', { name: '재생' })).toBeVisible()

    const overflow = await page.evaluate<number>(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    )
    expect(overflow).toBeLessThanOrEqual(0)
    const image = await hero(page).locator('img').boundingBox()
    const title = await page.getByRole('heading', { level: 1 }).boundingBox()
    expect(title?.y ?? 0).toBeGreaterThanOrEqual((image?.y ?? 0) + (image?.height ?? 0))
  })

  test('재생을 누르면 /watch/<id>로 가고 키보드로도 같다(AC2)', async ({ page }) => {
    await page.goto('/movie/night-harbor')
    await page.getByRole('link', { name: '재생' }).click()
    await expect(page).toHaveURL(/\/watch\/night-harbor$/)

    await page.goto('/movie/night-harbor')
    await page.getByRole('link', { name: '재생' }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/watch\/night-harbor$/)
  })

  test('같은 장르 카드를 누르면 그 영화 상세가 맨 위부터 열리고, 뒤로 가면 돌아온다(AC2)', async ({
    page,
  }) => {
    await page.goto('/movie/night-harbor')
    const cards = related(page).getByRole('link')
    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeGreaterThanOrEqual(1)
    expect(await cards.count()).toBeLessThanOrEqual(6)

    const card = cards.first()
    const name = (await card.textContent()) ?? ''
    await card.scrollIntoViewIfNeeded()
    await card.click()
    await expect(page).toHaveURL(/\/movie\/(?!night-harbor)[a-z0-9-]+$/)
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await expect.poll(() => page.evaluate<number>('window.scrollY')).toBeLessThanOrEqual(1)

    await page.goBack()
    await expect(page.getByRole('heading', { level: 1, name: '밤의 항구' })).toBeVisible()
  })

  test('없는 영화는 안내와 홈 링크를 보이고 링크로 홈에 간다(AC3)', async ({ page }) => {
    await page.goto('/movie/없는-영화')
    await expect(
      page.getByRole('heading', { level: 1, name: '작품을 찾을 수 없습니다' }),
    ).toBeVisible()
    await expect(page).toHaveTitle('작품을 찾을 수 없음 — wavve-copy')
    await page.getByRole('link', { name: '홈으로 가기' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`${viewport.width} 폭 상세 화면 axe 위반이 없다(AC4)`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/movie/night-harbor')
      await expect(related(page).getByRole('link').first()).toBeVisible()
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations).toEqual([])
    })
  }
})
