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
    await page.getByRole('link', { name: '밤의 항구' }).click()

    await expect(page).toHaveURL(/\/movie\/night-harbor$/)
    await expect(page.getByRole('heading', { level: 1, name: '밤의 항구' })).toBeVisible()
  })

  test('링크에 초점을 두고 Enter를 눌러도 상세로 간다(AC2)', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: '밤의 항구' }).focus()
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
