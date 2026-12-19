import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// 이슈 #32 홈 배너·첫 영화 줄 레퍼런스 맞춤(기획서 docs/specs/32-home-hero-rows-reference.md 8절)
const banner = (page: Page) => page.getByRole('region', { name: '추천 영화' })
const row = (page: Page, name: string) => page.getByRole('region', { name })

// 상자를 못 찾으면 바로 실패시켜 이후 비교가 0으로 통과하지 않게 함
async function box(locator: ReturnType<Page['locator']>) {
  const value = await locator.boundingBox()
  if (!value) throw new Error('상자를 찾지 못함')
  return value
}

const near = (actual: number, expected: number, tolerance: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance)

test.describe('홈 레퍼런스 맞춤 1440(#32)', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, '데스크톱 배치 확인')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('status')).toHaveText(/영화 \d+편을 준비했습니다/)
  })

  test('첫 줄 상자·카드 비율·한 줄 장수·줄 제목 위계가 레퍼런스 row-1과 같다(AC1)', async ({
    page,
  }) => {
    // ① 첫 줄("액션") 상자 x 100·폭 1240·높이 163(±4)
    const action = await box(row(page, '액션'))
    near(action.x, 100, 4)
    near(action.width, 1240, 4)
    near(action.height, 163, 4)

    // ② 카드 그림 166px·16:9 ⑤ 모서리 12px
    const image = row(page, '액션').locator('img').first()
    const imageBox = await box(image)
    near(imageBox.width, 166, 2)
    near(imageBox.height, 93, 2)
    await expect(image).toHaveCSS('border-top-left-radius', '12px')

    // ③ "드라마"(8편): 1~7번째는 화면 안, 8번째는 화면 오른쪽 끝(1440)에서 잘림
    const items = row(page, '드라마').getByRole('listitem')
    const seventh = await box(items.nth(6))
    expect(seventh.x + seventh.width).toBeLessThanOrEqual(1440)
    const eighth = await box(items.nth(7))
    expect(eighth.x).toBeLessThan(1440)
    expect(eighth.x + eighth.width).toBeGreaterThan(1440)

    // ④ 줄 제목 24px 굵게, "더보기" 오른쪽 끝 x 1340, 카드 제목 14px
    const heading = row(page, '액션').getByRole('heading', { level: 2 })
    await expect(heading).toHaveCSS('font-size', '24px')
    await expect(heading).toHaveCSS('font-weight', '700')
    const more = await box(row(page, '액션').getByRole('button', { name: '액션 더보기' }))
    near(more.x + more.width, 1340, 4)
    await expect(row(page, '액션').locator('.genre-card-title').first()).toHaveCSS(
      'font-size',
      '14px',
    )

    // ⑥ 페이지 가로 스크롤 없음
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('배너 장면 모서리·이웃 장면·화살표·쪽 표시·글자 위계가 레퍼런스와 같다(AC2)', async ({
    page,
  }) => {
    // ① 배너 0,74 1440×508
    const hero = await box(banner(page))
    near(hero.x, 0, 4)
    near(hero.y, 74, 4)
    near(hero.width, 1440, 4)
    near(hero.height, 508, 4)

    // ② 지금 장면 x 100·폭 1240·모서리 12px
    const viewport = page.locator('.hero-viewport')
    const scene = await box(viewport)
    near(scene.x, 100, 4)
    near(scene.width, 1240, 4)
    await expect(viewport).toHaveCSS('border-top-left-radius', '12px')

    // ③ 이웃 장면이 왼쪽 0~80, 오른쪽 1360~1440에 보임
    const peeks = page.locator('.hero-peek')
    const left = await box(peeks.first())
    near(left.x + left.width, 80, 4)
    const right = await box(peeks.last())
    near(right.x, 1360, 4)
    await expect(peeks.first()).toHaveCSS('border-top-left-radius', '12px')

    // 디자인 QA 되돌림: 이웃 장면 그림이 배경과 구분돼 보이고, 장면 아래 끝이 배경색으로 녹지 않음
    const bg = { r: 11, g: 12, b: 16 }
    // 장면 페이드(200ms)가 끝난 뒤 찍어야 색이 흔들리지 않음
    await page.evaluate("Promise.all(document.getAnimations().map((a) => a.finished))")
    // 디자인 QA 도구처럼 전체 페이지로 찍음(잘리는 상자의 애니메이션 때문에 그림이 빠지는 문제를 잡기 위해)
    const shot = await page.screenshot({ fullPage: true })
    type Color = { r: number; g: number; b: number }
    // E2E 형식 설정에 DOM이 없어 브라우저 안 코드는 문자열 식으로 넘김(캡처를 캔버스에 그려 평균 색을 냄)
    const pixel = await page.evaluate<{ leftPeek: Color; rightPeek: Color; sceneBottom: Color }>(`
      (async () => {
        const image = new Image()
        image.src = 'data:image/png;base64,${shot.toString('base64')}'
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0)
        const average = (x, y, w, h) => {
          const d = context.getImageData(x, y, w, h).data
          const sum = [0, 0, 0]
          for (let i = 0; i < d.length; i += 4) {
            sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]
          }
          const n = d.length / 4
          return { r: sum[0] / n, g: sum[1] / n, b: sum[2] / n }
        }
        return {
          leftPeek: average(10, 120, 60, 80),
          rightPeek: average(1370, 120, 60, 80),
          sceneBottom: average(600, 570, 200, 8),
        }
      })()
    `)
    // 위 세 상자: 화살표를 피한 양옆 이웃 장면 위쪽, 글자를 피한 장면 아래 끝 바로 위
    const distance = (c: Color) =>
      Math.abs(c.r - bg.r) + Math.abs(c.g - bg.g) + Math.abs(c.b - bg.b)
    expect(distance(pixel.leftPeek)).toBeGreaterThanOrEqual(30)
    expect(distance(pixel.rightPeek)).toBeGreaterThanOrEqual(30)
    expect(distance(pixel.sceneBottom)).toBeGreaterThanOrEqual(30)

    // ④ 화살표: 이웃 장면 위, 세로 가운데, 면·테두리 없음 ⑦ 44px 이상
    const prevButton = banner(page).getByRole('button', { name: '이전 작품' })
    const nextButton = banner(page).getByRole('button', { name: '다음 작품' })
    const prev = await box(prevButton)
    const next = await box(nextButton)
    // 디자인 QA 되돌림: 중심 x 약 22·1418(레퍼런스 21·1418)
    near(prev.x + prev.width / 2, 22, 2)
    near(next.x + next.width / 2, 1418, 2)
    // 얇은 꺾쇠 아이콘이 레퍼런스 크기(약 16×28)로 보임
    for (const button of [prevButton, nextButton]) {
      const icon = await box(button.locator('svg'))
      near(icon.width, 16, 2)
      near(icon.height, 28, 2)
    }
    for (const [button, arrow] of [
      [prevButton, prev],
      [nextButton, next],
    ] as const) {
      near(arrow.y + arrow.height / 2, 328, 8)
      expect(arrow.width).toBeGreaterThanOrEqual(44)
      expect(arrow.height).toBeGreaterThanOrEqual(44)
      await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      await expect(button).toHaveCSS('border-top-width', '0px')
    }

    // ⑤ 쪽 표시·멈춤: 장면 오른쪽 아래 사분면, 멈춤 버튼 오른쪽 끝이 장면 끝에서 24px
    const toggle = await box(banner(page).getByRole('button', { name: '자동 넘김 멈춤' }))
    const position = await box(banner(page).getByText(/^\d+ \/ \d+$/))
    for (const item of [toggle, position]) {
      expect(item.x).toBeGreaterThanOrEqual(scene.x + scene.width / 2)
      expect(item.y).toBeGreaterThanOrEqual(scene.y + scene.height / 2)
    }
    near(scene.x + scene.width - (toggle.x + toggle.width), 24, 4)
    expect(toggle.width).toBeGreaterThanOrEqual(44)

    // ⑥ 제목 64px, 소개 20px·보조 글자 색(--color-text-muted #a6abb8)
    // display 토큰은 화면 폭(vw, 스크롤바 포함 여부에 따라 소수점)으로 계산돼 ±1px로 봄
    const titleSize = await banner(page)
      .locator('.hero-title')
      .evaluate((element) =>
        parseFloat(element.ownerDocument.defaultView?.getComputedStyle(element).fontSize ?? '0'),
      )
    near(titleSize, 64, 1)
    const meta = banner(page).locator('.hero-meta')
    await expect(meta).toHaveCSS('font-size', '20px')
    await expect(meta).toHaveCSS('color', 'rgb(166, 171, 184)')

    // ⑦ 키보드 초점 때 외곽선 보임
    // Tab을 한 번 눌러 키보드 조작 상태로 만든 뒤 화살표로 초점을 옮김(:focus-visible)
    await page.keyboard.press('Tab')
    await prevButton.focus()
    await expect(prevButton).toHaveCSS('outline-style', 'solid')
  })

  test('배너 아래 48px에 첫 줄이 오고 그 사이에 보이는 글자·광고 띠·타일 줄이 없다(AC3)', async ({
    page,
  }) => {
    const hero = await box(banner(page))
    const action = await box(row(page, '액션'))
    near(action.y - (hero.y + hero.height), 48, 4)
    near(action.y, 630, 4)

    // 완료 안내는 낭독기에는 그대로, 화면에서는 숨김(1px 상자)
    const status = page.getByRole('status')
    await expect(status).toHaveText(/영화 22편을 준비했습니다/)
    const statusBox = await box(status)
    expect(statusBox.width).toBeLessThanOrEqual(1)

    // 배너와 첫 줄 사이에 있는 요소는 장르 줄 묶음 하나뿐(광고 띠·타일 줄 없음)
    await expect(page.locator('.site-main > *:not(h1, .hero, .home-status)')).toHaveCount(1)
  })

  test('axe 위반이 없다(AC4)', async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
})

test('390 폭에서도 홈 axe 위반이 없고 배너 장면은 모서리 없음 그대로다(AC4)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText(/영화 \d+편을 준비했습니다/)
  await expect(page.locator('.hero-viewport')).toHaveCSS('border-top-left-radius', '0px')
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})
