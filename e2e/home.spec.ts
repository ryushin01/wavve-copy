import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('첫 화면', () => {
  test('제목과 본문 바로가기가 보이고 바로가기로 본문에 초점이 간다', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/wavve-copy/)
    // 홈 h1은 배너에 자리를 내주고 화면에서 숨김(낭독기용, 이슈 #13 정8)
    await expect(
      page.getByRole('heading', { level: 1, name: '영화 전문 OTT' }),
    ).toBeAttached()

    // 첫 Tab은 본문 바로가기, Enter로 본문(main)이 초점을 받음
    await page.keyboard.press('Tab')
    const skipLink = page.getByRole('link', { name: '본문 바로가기' })
    await expect(skipLink).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()
  })

  test('axe 접근성 검사에서 위반이 없다', async ({ page }) => {
    await page.goto('/')

    // WCAG 2.2 AA까지의 규칙으로 검사
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(results.violations).toEqual([])
  })
})
