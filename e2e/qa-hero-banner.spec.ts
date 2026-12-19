import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// QA(카인) 이슈 #13 홈 슬라이드 배너: 개발 E2E가 다루지 않은 곳을 수용 기준별로 더 확인함
const banner = (page: Page) => page.getByRole('region', { name: '추천 영화' })
const slide = (page: Page) => banner(page).getByRole('group')
// 초점·마우스에 의한 잠깐 멈춤과 섞이지 않게 둘 다 배너 밖(머리글 링크·화면 왼쪽 위)으로 뺌
const leaveBanner = async (page: Page) => {
  await page.getByRole('banner').getByRole('link').first().focus()
  await page.mouse.move(0, 0)
}

test.describe('QA 홈 슬라이드 배너', () => {
  test('배너가 본문 맨 위에 있고 추천 3~5편이 순서대로 돈다(AC1)', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    // 배너가 편수 안내 문구보다 앞(위)에 있음
    const bannerBox = await banner(page).boundingBox()
    const countBox = await page.getByText(/영화 \d+편을 준비했습니다/).boundingBox()
    expect(bannerBox && countBox && bannerBox.y < countBox.y).toBe(true)

    const name = await slide(page).getAttribute('aria-label')
    const total = Number(name?.split(' / ')[1])
    expect(total).toBeGreaterThanOrEqual(3)
    expect(total).toBeLessThanOrEqual(5)

    // 6초마다 한 장씩, 마지막 다음은 처음
    const titles = new Set<string>()
    for (let i = 1; i <= total; i += 1) {
      await expect(slide(page)).toHaveAccessibleName(`${i} / ${total}`)
      titles.add((await banner(page).getByRole('link').textContent()) ?? '')
      await page.clock.runFor(6000)
    }
    await expect(slide(page)).toHaveAccessibleName(`1 / ${total}`)
    expect(titles.size).toBe(total)
  })

  test('처음에서 이전을 누르면 마지막으로 간다(AC1)', async ({ page }) => {
    await page.goto('/')
    await banner(page).getByRole('button', { name: '이전 작품' }).click()
    await expect(slide(page)).toHaveAccessibleName('4 / 4')
  })

  test('멈춤을 누르면 12초가 지나도 그대로이고 시작을 누르면 다시 돈다(AC1)', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await banner(page).getByRole('button', { name: '자동 넘김 멈춤' }).click()
    await leaveBanner(page)
    await page.clock.runFor(12000)
    await expect(slide(page)).toHaveAccessibleName('1 / 4')

    await banner(page).getByRole('button', { name: '자동 넘김 시작' }).click()
    await leaveBanner(page)
    await page.clock.runFor(6000)
    await expect(slide(page)).toHaveAccessibleName('2 / 4')
  })

  test('사용자가 멈춘 뒤에는 다음 버튼을 눌러도 다시 돌지 않는다(AC1)', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await banner(page).getByRole('button', { name: '자동 넘김 멈춤' }).click()
    await banner(page).getByRole('button', { name: '다음 작품' }).click()
    await expect(slide(page)).toHaveAccessibleName('2 / 4')
    await leaveBanner(page)
    await page.clock.runFor(12000)
    await expect(slide(page)).toHaveAccessibleName('2 / 4')
    await expect(banner(page).getByRole('button', { name: '자동 넘김 시작' })).toBeVisible()
  })

  test('키보드 초점이 배너 안에 있는 동안은 넘기지 않는다(AC1)', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await banner(page).getByRole('button', { name: '다음 작품' }).focus()
    await page.clock.runFor(12000)
    await expect(slide(page)).toHaveAccessibleName('1 / 4')
    // 초점을 빼면 다시 넘김, 버튼 글자는 그대로
    await leaveBanner(page)
    await page.clock.runFor(6000)
    await expect(slide(page)).toHaveAccessibleName('2 / 4')
    await expect(banner(page).getByRole('button', { name: '자동 넘김 멈춤' })).toBeVisible()
  })

  test('조작 버튼은 44×44px 이상이고 마우스로 눌린다(AC1)', async ({ page }) => {
    await page.goto('/')
    for (const name of ['이전 작품', '다음 작품', '자동 넘김 멈춤']) {
      const box = await banner(page).getByRole('button', { name }).boundingBox()
      expect(box?.width).toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
    }
  })

  test('배너 그림 영역(제목 밖)을 눌러도 그 영화 상세로 간다(AC2)', async ({ page }) => {
    await page.goto('/')
    const box = await slide(page).boundingBox()
    if (!box) throw new Error('장면 상자를 찾지 못함')
    // 제목이 없는 왼쪽 위 그림 부분을 누름
    await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.2)
    await expect(page).toHaveURL(/\/movie\/night-harbor$/)
    await expect(page.getByRole('heading', { level: 1, name: '밤의 항구' })).toBeVisible()
  })

  test('두 번째 장면에서 누르면 두 번째 영화 상세로 간다(AC2)', async ({ page }) => {
    await page.goto('/')
    await banner(page).getByRole('button', { name: '다음 작품' }).click()
    const title = (await banner(page).getByRole('link').textContent()) ?? ''
    const href = await banner(page).getByRole('link').getAttribute('href')
    await banner(page).getByRole('link').click()
    await expect(page).toHaveURL(new RegExp(`${href}$`))
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  })

  test('배너 링크에 초점이 보인다(AC2)', async ({ page }) => {
    await page.goto('/')
    // 이전 버튼에서 Shift+Tab으로 키보드 초점을 링크로 옮김(:focus-visible 조건)
    const link = banner(page).getByRole('link')
    await banner(page).getByRole('button', { name: '이전 작품' }).focus()
    await page.keyboard.press('Shift+Tab')
    await expect(link).toBeFocused()
    const outline = await page.evaluate(
      'getComputedStyle(document.querySelector(".hero-link"), "::after").outlineStyle',
    )
    expect(outline).not.toBe('none')
  })

  test('동작 줄이기면 페이드가 없고, 시작을 누르면 그때부터 넘긴다(AC3)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await page.goto('/')
    await expect(slide(page)).toHaveCSS('animation-name', 'none')

    await page.clock.runFor(12000)
    await expect(slide(page)).toHaveAccessibleName('1 / 4')
    await banner(page).getByRole('button', { name: '자동 넘김 시작' }).click()
    await leaveBanner(page)
    await page.clock.runFor(6000)
    await expect(slide(page)).toHaveAccessibleName('2 / 4')
  })

  test('화면을 연 뒤 동작 줄이기로 바꾸면 그때부터 멈춘다(AC3)', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await expect(banner(page).getByRole('button', { name: '자동 넘김 멈춤' })).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(banner(page).getByRole('button', { name: '자동 넘김 시작' })).toBeVisible()
    await page.clock.runFor(12000)
    await expect(slide(page)).toHaveAccessibleName('1 / 4')
  })

  // 결함 재현(보통): 768px 이상 제목 크기 규칙이 기본 규칙보다 앞에 있어 덮임(index.css .hero-title)
  test('768px 이상에서는 배너 제목이 모바일보다 큰 무대 제목 크기다(디자인 기준)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto('/')
    // 목 데이터를 받아 배너가 그려진 뒤에 읽어야 querySelector가 null이 아님
    await expect(page.locator('.hero-title')).toBeVisible()
    const mobile = await page.evaluate('getComputedStyle(document.querySelector(".hero-title")).fontSize')
    await page.setViewportSize({ width: 1440, height: 900 })
    const desktop = await page.evaluate('getComputedStyle(document.querySelector(".hero-title")).fontSize')
    // --font-size-display는 1440px에서 약 64px, --font-size-xl은 20px
    expect(Number.parseFloat(String(desktop))).toBeGreaterThan(Number.parseFloat(String(mobile)))
  })

  test('360px 폭에서 가로 넘침 없이 배너·조작이 보이고 axe 위반이 없다(AC4)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    )
    expect(overflow).toBeLessThanOrEqual(0)
    await expect(banner(page).getByRole('link')).toBeInViewport()
    await expect(banner(page).getByRole('button', { name: '자동 넘김 시작' })).toBeInViewport()

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations).toEqual([])
  })

  // V2: 화면 폭 전체(100vw) 배너가 스크롤바 폭만큼 가로로 넘치지 않는지
  test('1440px 폭에서 가로 넘침이 없고 배너가 화면 폭 전체다(AC1·디자인 기준)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(slide(page)).toBeVisible()
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    )
    expect(overflow).toBeLessThanOrEqual(0)
    const box = await banner(page).boundingBox()
    expect(box?.x).toBe(0)
    expect(box?.height).toBe(508)
  })

})

// 터치로 다음을 누른 뒤 배너 밖을 누르면 다시 자동으로 넘어가야 함(리뷰 Nit의 실제 영향 확인)
// 건너뜀을 늘리지 않으려고 데스크톱 프로젝트에도 터치를 켜서 두 기기 모두에서 돌림
test.describe('QA 홈 슬라이드 배너(터치)', () => {
  test.use({ hasTouch: true })

  test('터치로 다음을 누르고 배너 밖을 누르면 다시 넘긴다(AC1)', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await banner(page).getByRole('button', { name: '다음 작품' }).tap()
    await expect(slide(page)).toHaveAccessibleName('2 / 4')
    // 완료 안내는 화면에서 숨겨져(#32 정11) 배너 밖의 첫 줄 제목을 누름
    await page.getByRole('heading', { level: 2, name: '액션' }).tap()
    await page.clock.runFor(6000)
    await expect(slide(page)).toHaveAccessibleName('3 / 4')
  })
})
