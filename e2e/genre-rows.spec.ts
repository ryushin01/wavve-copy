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
  }) => {
    await page.goto('/')
    const prev = dramaRow(page).getByRole('button', { name: '드라마 이전 영화' })
    const next = dramaRow(page).getByRole('button', { name: '드라마 다음 영화' })
    await expect(prev).toHaveAttribute('aria-disabled', 'true')
    await expect(next).toHaveAttribute('aria-disabled', 'false')

    await next.click()
    await expect.poll(() => scrollLeft(page)).toBeGreaterThan(0)
    await expect(prev).toHaveAttribute('aria-disabled', 'false')

    // 끝까지 넘기면 다음 버튼이 aria-disabled가 되고 초점은 그대로
    for (let i = 0; i < 6; i += 1) await next.click()
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await expect(next).toBeFocused()
  })

  test('키보드만으로 버튼을 누르고, Tab으로 화면 밖 포스터에 가면 보인다(AC1)', async ({
    page,
  }) => {
    // 동작 줄이기: 넘김이 즉시 끝나 위치 확인이 흔들리지 않음(즉시 이동 경로도 함께 확인)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const next = dramaRow(page).getByRole('button', { name: '드라마 다음 영화' })

    // 이전 → 다음 → 첫 포스터 순서
    await dramaRow(page).getByRole('button', { name: '드라마 이전 영화' }).focus()
    await page.keyboard.press('Tab')
    await expect(next).toBeFocused()
    await page.keyboard.press('Enter')
    await expect.poll(() => scrollLeft(page)).toBeGreaterThan(0)

    // 처음으로 되돌린 뒤 Space로도 넘어감
    await dramaList(page).evaluate((list) => list.scrollTo({ left: 0 }))
    await expect.poll(() => scrollLeft(page)).toBe(0)
    await page.keyboard.press('Space')
    await expect.poll(() => scrollLeft(page)).toBeGreaterThan(0)

    // 마지막(8번째) 포스터까지 Tab: 줄이 따라 넘어가 화면 안에 보임
    await dramaList(page).evaluate((list) => list.scrollTo({ left: 0 }))
    await next.focus()
    for (let i = 0; i < 8; i += 1) await page.keyboard.press('Tab')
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

  test('1440 폭에서 줄 왼쪽이 배너 장면 왼쪽(100px)과 맞고 마지막 포스터가 잘린다(정8·정9)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '데스크톱 배치 확인')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    const heading = await dramaRow(page).getByRole('heading').boundingBox()
    const first = await dramaRow(page).getByRole('listitem').first().boundingBox()
    expect(Math.round(heading?.x ?? 0)).toBe(100)
    expect(Math.round(first?.x ?? 0)).toBe(100)
    // 7번째 포스터가 오른쪽 끝에서 잘림
    const seventh = await dramaRow(page).getByRole('listitem').nth(6).boundingBox()
    expect((seventh?.x ?? 0) + (seventh?.width ?? 0)).toBeGreaterThan(1440)
    expect(seventh?.x ?? 0).toBeLessThan(1440)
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
