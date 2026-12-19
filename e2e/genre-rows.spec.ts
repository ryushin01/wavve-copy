import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// 이슈 #14 홈 장르별 가로 줄(기획서 docs/specs/14-home-movie-rows.md 7절)
const dramaRow = (page: Page) => page.getByRole('region', { name: '드라마' })
const dramaList = (page: Page) => dramaRow(page).getByRole('list')
const scrollLeft = (page: Page) =>
  dramaList(page).evaluate((list) => list.scrollLeft)

test.describe('홈 장르별 가로 줄', () => {
  test('장르 줄이 GENRES 순서대로 편수 안내 다음에 보인다(AC1)', async ({ page }) => {
    await page.goto('/')

    // 배너 제목(h2 안 링크)은 빼고 장르 줄 제목만
    const rowHeadings = page
      .getByRole('heading', { level: 2 })
      .filter({ hasNot: page.getByRole('link') })
    await expect(rowHeadings).toHaveText([
      '액션',
      '드라마',
      '코미디',
      '스릴러',
      'SF',
      '로맨스',
      '애니메이션',
    ])
    await expect(dramaRow(page).getByRole('link')).toHaveCount(8)
  })

  test('마우스로 다음 버튼을 누르면 줄이 넘어가고 이전 버튼이 풀린다(AC1)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '마우스 없는 기기는 화살표를 숨기고 밀어서 넘김(정4)')
    await page.goto('/')
    const prev = dramaRow(page).getByRole('button', { name: '드라마 이전 영화' })
    const next = dramaRow(page).getByRole('button', { name: '드라마 다음 영화' })
    await expect(prev).toHaveAttribute('aria-disabled', 'true')
    await expect(next).toHaveAttribute('aria-disabled', 'false')

    await dramaList(page).hover()
    await next.click()
    await expect.poll(() => scrollLeft(page)).toBeGreaterThan(0)
    await expect(prev).toHaveAttribute('aria-disabled', 'false')

    // 끝까지 넘기면 다음 버튼이 aria-disabled가 되고 초점은 그대로(끝 버튼은 클릭을 받지 않으므로 Enter로)
    for (let i = 0; i < 6; i += 1) await page.keyboard.press('Enter')
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await expect(next).toBeFocused()
  })

  test('키보드만으로 더보기 → 이전 → 카드 순서로 옮기고 화살표를 Enter·Space로 누른다(AC1)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '마우스 없는 기기는 화살표를 숨김(정4)')
    // 동작 줄이기: 넘김이 즉시 끝나 위치 확인이 흔들리지 않음(즉시 이동 경로도 함께 확인)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const prev = dramaRow(page).getByRole('button', { name: '드라마 이전 영화' })
    const next = dramaRow(page).getByRole('button', { name: '드라마 다음 영화' })

    // Tab 순서: 더보기 → 이전 → 첫 카드(정4·4절 흐름 6)
    await dramaRow(page).getByRole('button', { name: '드라마 더보기' }).focus()
    await page.keyboard.press('Tab')
    await expect(prev).toBeFocused()
    // 줄 안에 초점이 있으면 화살표가 보임
    await expect(next).toHaveCSS('opacity', '1')
    await page.keyboard.press('Tab')
    await expect(dramaRow(page).getByRole('link').first()).toBeFocused()

    await next.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => scrollLeft(page)).toBeGreaterThan(0)

    // 처음으로 되돌린 뒤 Space로도 넘어감
    await dramaList(page).evaluate((list) => list.scrollTo({ left: 0 }))
    await expect.poll(() => scrollLeft(page)).toBe(0)
    await page.keyboard.press('Space')
    await expect.poll(() => scrollLeft(page)).toBeGreaterThan(0)
  })

  test('Tab으로 화면 밖 카드에 가면 줄이 따라 넘어가 보인다(AC1)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await dramaRow(page).getByRole('link').first().focus()
    // 마지막(8번째) 카드까지 Tab
    for (let i = 0; i < 7; i += 1) await page.keyboard.press('Tab')
    const last = dramaRow(page).getByRole('link').last()
    await expect(last).toBeFocused()
    await expect(last).toBeInViewport({ ratio: 0.9 })
  })

  test('줄은 가로 스크롤 영역이라 밀어서 넘기고, 페이지에는 가로 스크롤이 없다(AC1)', async ({
    page,
  }) => {
    await page.goto('/')
    const list = dramaList(page)
    const box = await list.evaluate((el) => ({
      overflowX: el.ownerDocument.defaultView?.getComputedStyle(el).overflowX,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }))
    expect(box.overflowX).toBe('auto')
    expect(box.scrollWidth).toBeGreaterThan(box.clientWidth)

    // 가로 밀기(트랙패드·휠 가로 이동)로 넘어감
    await list.scrollIntoViewIfNeeded()
    await list.hover()
    await page.mouse.wheel(300, 0)
    await expect.poll(() => scrollLeft(page)).toBeGreaterThan(0)

    const pageOverflow = await list.evaluate((el) => {
      const root = el.ownerDocument.documentElement
      return root.scrollWidth - root.clientWidth
    })
    expect(pageOverflow).toBeLessThanOrEqual(0)
  })

  test('포스터를 누르면 상세 화면으로 간다(마우스·키보드, AC2)', async ({ page }) => {
    await page.goto('/')
    const poster = dramaRow(page).getByRole('link').first()
    const title = (await poster.textContent()) ?? ''

    await poster.click()
    await expect(page).toHaveURL(/\/movie\/[a-z0-9-]+$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)

    await page.goBack()
    await dramaRow(page).getByRole('link').first().focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  })

  test('1440 폭에서 줄 상자가 본문 폭(x 100·폭 1240) 안이고 넘치는 줄만 끝 카드가 잘린다(AC1 ⑨)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '데스크톱 배치 확인')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    // 첫 줄("액션") 상자 위치·크기(레퍼런스 layout.json row-1: 100, 1240×163)
    const action = await page.getByRole('region', { name: '액션' }).boundingBox()
    expect(Math.abs((action?.x ?? 0) - 100)).toBeLessThanOrEqual(2)
    expect(Math.abs((action?.width ?? 0) - 1240)).toBeLessThanOrEqual(2)
    expect(action?.height ?? 0).toBeGreaterThanOrEqual(140)
    expect(action?.height ?? 0).toBeLessThanOrEqual(190)
    const image = await page
      .getByRole('region', { name: '액션' })
      .locator('img')
      .first()
      .boundingBox()
    expect(Math.round(image?.width ?? 0)).toBe(176)

    // "드라마"(8편)의 7번째 카드가 상자 오른쪽 끝(x 1340)에서 잘림
    const drama = await dramaRow(page).boundingBox()
    const right = (drama?.x ?? 0) + (drama?.width ?? 0)
    const seventh = await dramaRow(page).getByRole('listitem').nth(6).boundingBox()
    expect(seventh?.x ?? 0).toBeLessThan(right)
    expect((seventh?.x ?? 0) + (seventh?.width ?? 0)).toBeGreaterThan(right)
  })

  test('넘치는 줄에 마우스를 올리면 다음 화살표가 보이고, 넘치지 않는 줄은 보이지 않는다(AC1 ⑩)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '마우스 올림 확인')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    const next = dramaRow(page).getByRole('button', { name: '드라마 다음 영화' })
    await expect(next).toHaveCSS('opacity', '0')
    await dramaList(page).hover()
    await expect(next).toBeVisible()
    await expect(next).toHaveCSS('opacity', '1')

    const action = page.getByRole('region', { name: '액션' })
    const actionNext = action.getByRole('button', { name: '액션 다음 영화' })
    await expect(actionNext).toHaveAttribute('aria-disabled', 'true')
    await action.getByRole('list').hover()
    await expect(actionNext).toHaveCSS('opacity', '0')
  })

  test('더보기를 누르면 줄이 격자로 펼쳐져 모든 카드가 보이고, 접기로 돌아온다(정13)', async ({
    page,
  }) => {
    await page.goto('/')
    // 누르면 이름이 "접기"로 바뀌므로 두 이름 모두로 찾음
    const more = dramaRow(page).getByRole('button', { name: /^드라마 (더보기|접기)$/ })
    await expect(more).toHaveAccessibleName('드라마 더보기')
    await more.click()
    await expect(more).toHaveAttribute('aria-expanded', 'true')
    await expect(more).toHaveAccessibleName('드라마 접기')
    // 펼치면 가로 스크롤 없이 마지막 카드도 줄 안에 보임
    const overflow = await dramaList(page).evaluate((el) => el.scrollWidth - el.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    await expect(dramaRow(page).getByRole('link').last()).toBeInViewport()

    await more.click()
    await expect(more).toHaveAccessibleName('드라마 더보기')
  })

  test('axe 접근성 검사에서 위반이 없다(AC4)', async ({ page }) => {
    await page.goto('/')
    await expect(dramaRow(page)).toBeVisible()

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(results.violations).toEqual([])
  })
})
