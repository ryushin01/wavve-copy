import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// 이슈 #13 홈 슬라이드 배너(기획서 docs/specs/13-home-hero-banner.md 7절)
test.describe('홈 슬라이드 배너', () => {
  test('키보드만으로 다음·이전·멈춤을 조작한다(AC1)', async ({ page }) => {
    await page.goto('/')
    const banner = page.getByRole('region', { name: '추천 영화' })
    const slide = banner.getByRole('group')
    await expect(slide).toHaveAccessibleName('1 / 4')

    // 장면 링크 → 이전 → 다음 → 멈춤 순서로 Tab이 닿음
    await banner.getByRole('link').focus()
    await page.keyboard.press('Tab')
    await expect(banner.getByRole('button', { name: '이전 작품' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(banner.getByRole('button', { name: '다음 작품' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(slide).toHaveAccessibleName('2 / 4')
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Space')
    await expect(slide).toHaveAccessibleName('1 / 4')

    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const toggle = banner.getByRole('button', { name: '자동 넘김 멈춤' })
    await expect(toggle).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(banner.getByRole('button', { name: '자동 넘김 시작' })).toBeFocused()
  })

  test('6초가 지나면 다음 영화로 넘어간다(AC1)', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    const slide = page.getByRole('region', { name: '추천 영화' }).getByRole('group')
    await expect(slide).toHaveAccessibleName('1 / 4')

    await page.clock.runFor(6000)
    await expect(slide).toHaveAccessibleName('2 / 4')
  })

  test('배너를 누르면 그 영화의 상세 화면으로 간다(AC2)', async ({ page }) => {
    await page.goto('/')
    await page
      .getByRole('region', { name: '추천 영화' })
      .getByRole('link', { name: '밤의 항구' }).click()

    await expect(page).toHaveURL(/\/movie\/night-harbor$/)
    await expect(page.getByRole('heading', { level: 1, name: '밤의 항구' })).toBeVisible()
  })

  test('링크에 초점을 두고 Enter를 눌러도 상세로 간다(AC2)', async ({ page }) => {
    await page.goto('/')
    await page
      .getByRole('region', { name: '추천 영화' })
      .getByRole('link', { name: '밤의 항구' }).focus()
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(/\/movie\/night-harbor$/)
  })

  test('동작 줄이기 설정이면 저절로 넘기지 않는다(AC3)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await page.goto('/')
    const banner = page.getByRole('region', { name: '추천 영화' })

    await expect(banner.getByRole('button', { name: '자동 넘김 시작' })).toBeVisible()
    await page.clock.runFor(12000)
    await expect(banner.getByRole('group')).toHaveAccessibleName('1 / 4')
  })

  test('멈춘 배너 화면에 axe 위반이 없다(AC4)', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: '자동 넘김 멈춤' }).click()

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations).toEqual([])
  })
})

// 기획서 V2 AC5: 배너 배치가 레퍼런스 docs/design/layout.json의 hero와 같음
test.describe('홈 슬라이드 배너 배치(AC5)', () => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`${viewport.width}px에서 화면 폭 전체 × 508px이고 조작은 배너 안에 겹친다`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/')
      const banner = page.getByRole('region', { name: '추천 영화' })
      await expect(banner.getByRole('link')).toBeVisible()
      const box = await banner.boundingBox()
      if (!box) throw new Error('배너 상자를 찾지 못함')

      // 화면 폭 전체, 높이 508, 머리글 바로 아래(#31 정7: 768px 미만 머리글은 두 줄이라 y를 머리글 아래 끝과 비교)
      expect(box.x).toBe(0)
      expect(box.width).toBe(viewport.width)
      expect(box.height).toBe(508)
      const header = await page.getByRole('banner').boundingBox()
      if (!header) throw new Error('머리글 상자를 찾지 못함')
      expect(Math.abs(box.y - (header.y + header.height))).toBeLessThanOrEqual(2)
      // 가로 넘침 없음
      const overflow = await page.evaluate(
        'document.documentElement.scrollWidth - document.documentElement.clientWidth',
      )
      expect(overflow).toBeLessThanOrEqual(0)

      // 모서리 없음
      await expect(banner.getByRole('group')).toHaveCSS('border-top-left-radius', '0px')
      await expect(page.locator('.hero-image').first()).toHaveCSS('border-top-left-radius', '0px')

      // 화살표: 배너 왼쪽·오른쪽 가장자리, 세로 가운데
      const midY = box.y + box.height / 2
      const prev = await banner.getByRole('button', { name: '이전 작품' }).boundingBox()
      const next = await banner.getByRole('button', { name: '다음 작품' }).boundingBox()
      if (!prev || !next) throw new Error('화살표를 찾지 못함')
      expect(prev.x).toBeGreaterThanOrEqual(box.x)
      expect(prev.x + prev.width).toBeLessThan(box.x + 120)
      expect(next.x + next.width).toBeLessThanOrEqual(box.x + box.width)
      expect(next.x).toBeGreaterThan(box.x + box.width - 120)
      for (const arrow of [prev, next]) {
        expect(Math.abs(arrow.y + arrow.height / 2 - midY)).toBeLessThan(30)
      }

      // 쪽 표시·멈춤: 배너 안 오른쪽 아래 사분면(배너 아래 조작 줄 없음)
      const position = await banner.getByText(/^\d+ \/ \d+$/).boundingBox()
      const toggle = await banner.getByRole('button', { name: '자동 넘김 멈춤' }).boundingBox()
      for (const item of [position, toggle]) {
        if (!item) throw new Error('쪽 표시·멈춤을 찾지 못함')
        expect(item.x).toBeGreaterThanOrEqual(box.x + box.width / 2)
        expect(item.y).toBeGreaterThanOrEqual(midY)
        expect(item.x + item.width).toBeLessThanOrEqual(box.x + box.width)
        expect(item.y + item.height).toBeLessThanOrEqual(box.y + box.height)
      }

      // 제목 링크 밑줄 없음(마우스를 올려도)
      const link = banner.getByRole('link')
      await expect(link).toHaveCSS('text-decoration-line', 'none')
      await link.hover()
      await expect(link).toHaveCSS('text-decoration-line', 'none')
    })
  }
})
