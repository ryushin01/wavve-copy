import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator } from '@playwright/test'

// #32 QA: 홈 배너·첫 영화 줄이 레퍼런스(docs/design/layout.json hero·row-1)에 맞는지 수용 기준별로 확인
async function box(locator: Locator) {
  const b = await locator.boundingBox()
  if (!b) throw new Error('요소가 화면에 그려지지 않았습니다')
  return b
}

// e2e는 DOM 타입이 없으므로 요소의 창에서 계산된 스타일 값을 읽음
async function css(locator: Locator, prop: string) {
  return locator.evaluate(
    (el, name) => el.ownerDocument.defaultView?.getComputedStyle(el).getPropertyValue(name) ?? '',
    prop,
  )
}

test.describe('홈 레퍼런스 맞춤 QA(1440)', () => {
  // 레퍼런스 데스크톱 캡처와 같은 크기
  test.use({ viewport: { width: 1440, height: 900 } })
  test.skip(({ isMobile }) => isMobile, '데스크톱 배치 시험')

  test.beforeEach(async ({ page }) => {
    await page.goto('./')
    await expect(page.getByRole('heading', { level: 2, name: '액션' })).toBeVisible()
  })

  test('AC1 첫 줄 상자·카드 비율·한 줄 장수·제목 위계', async ({ page }) => {
    const firstRow = page.locator('.genre-row').first()
    const row = await box(firstRow)
    // row-1: x 100, 폭 1240, 높이 약 163
    expect(row.x).toBeCloseTo(100, 0)
    expect(row.width).toBeCloseTo(1240, 0)
    expect(Math.abs(row.height - 163)).toBeLessThanOrEqual(4)

    // 카드 그림은 16:9 가로형
    const thumb = await box(firstRow.getByRole('link').first().locator('img'))
    expect(Math.abs(thumb.width / thumb.height - 16 / 9)).toBeLessThan(0.05)

    // 영화가 많은 줄은 화면 안에 7장, 8번째는 화면 오른쪽 끝에서 잘림(레퍼런스와 같은 장수)
    const cards = page.locator('.genre-row').nth(1).getByRole('link').filter({ has: page.locator('img') })
    const boxes = await Promise.all((await cards.all()).slice(0, 8).map(box))
    const fullyInside = boxes.filter((b) => b.x + b.width <= 1440)
    expect(fullyInside).toHaveLength(7)
    expect(boxes[7].x).toBeLessThan(1440)
    expect(boxes[7].x + boxes[7].width).toBeGreaterThan(1440)

    // 줄 제목이 카드 제목보다 크고 굵다
    const heading = firstRow.getByRole('heading', { level: 2 })
    const titleSize = {
      size: parseFloat(await css(heading, 'font-size')),
      weight: Number(await css(heading, 'font-weight')),
    }
    const cardSize = parseFloat(
      await css(firstRow.getByRole('link').filter({ has: page.locator('img') }).first(), 'font-size'),
    )
    expect(titleSize.size).toBe(24)
    expect(titleSize.weight).toBeGreaterThanOrEqual(700)
    expect(titleSize.size).toBeGreaterThan(cardSize)

    // 페이지 전체에 가로 스크롤이 생기지 않음
    const overflow = await page
      .locator('html')
      .evaluate((el) => el.scrollWidth - (el.ownerDocument.defaultView?.innerWidth ?? 0))
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('AC2 배너 영역·가운데 장면 모서리·이웃 장면·화살표·쪽 표시·글자 위계', async ({ page }) => {
    const hero = await box(page.locator('.hero'))
    // hero: 0,74 1440×508(머리글 아래 1px 선 허용)
    expect(hero.x).toBe(0)
    expect(Math.abs(hero.y - 74)).toBeLessThanOrEqual(1)
    expect(hero.width).toBe(1440)
    expect(Math.abs(hero.height - 508)).toBeLessThanOrEqual(1)

    const viewport = page.locator('.hero-viewport')
    const scene = await box(viewport)
    expect(scene.x).toBeCloseTo(100, 0)
    expect(scene.width).toBeCloseTo(1240, 0)
    const radius = parseFloat(await css(viewport, 'border-top-left-radius'))
    expect(radius).toBe(12)

    // 양옆 이웃 장면이 0~80, 1360~1440에 보임
    const peeks = page.locator('.hero-peek')
    const left = await box(peeks.first())
    const right = await box(peeks.last())
    expect(left.x + left.width).toBeCloseTo(80, 0)
    expect(right.x).toBeCloseTo(1360, 0)

    // 화살표는 이웃 장면 위, 배너 세로 가운데
    const prev = await box(page.getByRole('button', { name: '이전 작품' }))
    const next = await box(page.getByRole('button', { name: '다음 작품' }))
    const heroMid = hero.y + hero.height / 2
    expect(prev.x + prev.width / 2).toBeLessThanOrEqual(80)
    expect(next.x + next.width / 2).toBeGreaterThanOrEqual(1360)
    expect(Math.abs(prev.y + prev.height / 2 - heroMid)).toBeLessThanOrEqual(8)
    expect(Math.abs(next.y + next.height / 2 - heroMid)).toBeLessThanOrEqual(8)

    // 쪽 표시는 가운데 장면 안 오른쪽 아래
    const status = await box(page.locator('.hero-status'))
    expect(status.x + status.width).toBeLessThanOrEqual(scene.x + scene.width)
    expect(status.x).toBeGreaterThan(scene.x + scene.width / 2)
    expect(status.y + status.height).toBeLessThanOrEqual(scene.y + scene.height)
    expect(status.y).toBeGreaterThan(scene.y + scene.height / 2)

    // 제목이 보조 글자보다 크고, 둘 다 장면 왼쪽 아래
    const title = page.locator('.hero-title')
    const meta = page.locator('.hero-meta')
    const tSize = parseFloat(await css(title, 'font-size'))
    const mSize = parseFloat(await css(meta, 'font-size'))
    expect(tSize).toBeGreaterThan(mSize * 2)
    const t = await box(title)
    expect(t.x).toBeLessThan(scene.x + scene.width / 2)
    expect(t.y).toBeGreaterThan(scene.y + scene.height / 2)
  })

  test('AC3 배너 아래부터 첫 줄까지 간격과 사이 요소 없음', async ({ page }) => {
    const hero = await box(page.locator('.hero'))
    const row = await box(page.locator('.genre-row').first())
    const gap = row.y - (hero.y + hero.height)
    expect(Math.abs(gap - 48)).toBeLessThanOrEqual(4)
    // 배너와 첫 줄 사이에 보이는 광고 띠·타일 줄이 없음
    const between = await page.locator('main *').evaluateAll(
      (els, { top, bottom }) =>
        els.filter((el) => {
          const r = el.getBoundingClientRect()
          return r.width > 2 && r.height > 2 && r.top >= top && r.bottom <= bottom
        }).length,
      { top: hero.y + hero.height, bottom: row.y },
    )
    expect(between).toBe(0)
  })

  test('AC2 화면 끝으로 옮긴 화살표도 키보드로 장면을 넘기고 초점 외곽선이 보임', async ({ page }) => {
    const next = page.getByRole('button', { name: '다음 작품' })
    await next.focus()
    // 초점 외곽선이 꺼지지 않음(WCAG 2.4.7)
    expect(await css(next, 'outline-style')).not.toBe('none')
    // 누르는 자리 44px 이상(WCAG 2.5.8)
    const b = await box(next)
    expect(b.width).toBeGreaterThanOrEqual(44)
    expect(b.height).toBeGreaterThanOrEqual(44)
    await page.keyboard.press('Enter')
    await expect(page.locator('.hero-status')).toContainText('2 / 4')
    await page.getByRole('button', { name: '이전 작품' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.hero-status')).toContainText('1 / 4')
  })

  test('AC2 덮개를 30%로 낮춰도 모든 장면에서 제목 뒤 배경과 제목 글자 대비가 4.5:1 이상', async ({ page }) => {
    // 덮개(.hero-caption 배경)를 낮춘 디자인 QA 되돌림 변경이 글자 대비를 깨지 않는지 장면마다 확인
    for (let i = 0; i < 4; i++) {
      await page.evaluate('Promise.all(document.getAnimations().map((a) => a.finished))')
      const title = page.locator('.hero-title')
      const t = await box(title)
      // 제목 상자는 블록이라 폭이 넓으므로 글자 실제 끝 x를 Range로 잼
      const textRight = await title.evaluate((el) => {
        const range = el.ownerDocument.createRange()
        range.selectNodeContents(el)
        return range.getBoundingClientRect().right
      })
      // 제목 글자 바로 오른쪽(글자 없는 같은 높이) 배경을 찍음
      const shot = await page.screenshot({
        clip: { x: textRight + 8, y: t.y, width: 160, height: t.height },
      })
      const ratio = await page.evaluate<number>(`
        (async () => {
          const image = new Image()
          image.src = 'data:image/png;base64,${shot.toString('base64')}'
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = image.width
          canvas.height = image.height
          const context = canvas.getContext('2d')
          context.drawImage(image, 0, 0)
          const d = context.getImageData(0, 0, image.width, image.height).data
          const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }
          // 가장 밝은 픽셀 기준(가장 나쁜 경우)
          let worst = 0
          for (let i = 0; i < d.length; i += 4) {
            const l = 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2])
            if (l > worst) worst = l
          }
          const fg = getComputedStyle(document.querySelector('.hero-title')).color.match(/\\d+(\\.\\d+)?/g).map(Number)
          const lf = 0.2126 * lin(fg[0]) + 0.7152 * lin(fg[1]) + 0.0722 * lin(fg[2])
          return (Math.max(lf, worst) + 0.05) / (Math.min(lf, worst) + 0.05)
        })()
      `)
      expect(ratio, `${i + 1}번째 장면`).toBeGreaterThanOrEqual(4.5)
      await page.getByRole('button', { name: '다음 작품' }).click()
      await expect(page.locator('.hero-status')).toContainText(`${((i + 1) % 4) + 1} / 4`)
    }
  })

  test('AC4 1440 홈 axe 위반 없음', async ({ page }) => {
    const result = await new AxeBuilder({ page }).analyze()
    expect(result.violations).toEqual([])
  })
})

// 1024px 이상에서는 이웃 장면 그림 위에 면 없는 꺾쇠만 놓이므로 그림 밝기와 상관없이 3:1을 지키는지 잼
// 1440은 레퍼런스 기준 폭이라 꺾쇠 아래 이웃 장면 그림이 1024와 달라 함께 잼
for (const width of [1024, 1440]) {
test.describe(`홈 배너 화살표 대비 QA(${width})`, () => {
  test.use({ viewport: { width, height: 768 } })
  test.skip(({ isMobile }) => isMobile, '데스크톱 배치 시험')

  // 꺾쇠 모양만 남기는 덮어쓰기: 배너 그림을 숨기고 검은 바탕에 그림자 없이 그림
  const MASK_CSS =
    '.hero img, .hero-peek, .hero-viewport, .hero-status { visibility: hidden !important }' +
    ' .hero { background: #000 !important }' +
    ' .hero-chevron { filter: none !important }' +
    ' .hero-button:focus, .hero-button:focus-visible { outline: none !important }'

  test('AC2 모든 장면에서 이전·다음 꺾쇠와 바로 옆 픽셀 대비가 3:1 이상(WCAG 1.4.11)', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByRole('heading', { level: 2, name: '액션' })).toBeVisible()
    // 마우스가 화살표 위에 머물러 생기는 꾸밈을 피하려고 장면은 쪽 넘김 대신 키보드 Enter로 넘김
    const nextButton = page.getByRole('button', { name: '다음 작품' })
    const failures: string[] = []
    for (let i = 0; i < 4; i++) {
      await page.evaluate('Promise.all(document.getAnimations().map((a) => a.finished))')
      for (const name of ['이전 작품', '다음 작품']) {
        const button = page.getByRole('button', { name })
        const clip = await box(button)
        // 실제 화면(그림자 포함)
        const actual = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
        // 같은 자리에 꺾쇠 모양만(검은 바탕·그림자 없음)
        const style = await page.addStyleTag({ content: MASK_CSS })
        const mask = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
        await style.evaluate((el) => el.remove())
        const result = await page.evaluate<{ min: number; under: number; total: number }>(`
          (async () => {
            const load = async (b64) => {
              const image = new Image()
              image.src = 'data:image/png;base64,' + b64
              await image.decode()
              const canvas = document.createElement('canvas')
              canvas.width = image.width
              canvas.height = image.height
              const context = canvas.getContext('2d')
              context.drawImage(image, 0, 0)
              return { w: image.width, h: image.height, d: context.getImageData(0, 0, image.width, image.height).data }
            }
            const a = await load('${actual.toString('base64')}')
            const m = await load('${mask.toString('base64')}')
            const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }
            const lum = (d, k) => 0.2126 * lin(d[k]) + 0.7152 * lin(d[k + 1]) + 0.0722 * lin(d[k + 2])
            const fg = getComputedStyle(document.querySelector('.hero-chevron')).color.match(/\\d+(\\.\\d+)?/g).map(Number)
            const lf = 0.2126 * lin(fg[0]) + 0.7152 * lin(fg[1]) + 0.0722 * lin(fg[2])
            // 꺾쇠 속(가장자리 흐림 제외): 검은 바탕 위에서 밝기 0.5 넘는 픽셀
            const core = new Uint8Array(m.w * m.h)
            for (let p = 0; p < core.length; p++) core[p] = lum(m.d, p * 4) > 0.5 ? 1 : 0
            // 꺾쇠 속에서 2px 떨어진 둘레 = 꺾쇠 바로 옆 색(1px은 선 가장자리 흐림이라 뺌)
            let min = Infinity, under = 0, total = 0
            for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
              const p = y * m.w + x
              if (core[p]) continue
              let dist = Infinity
              for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
                const yy = y + dy, xx = x + dx
                if (yy < 0 || xx < 0 || yy >= m.h || xx >= m.w || !core[yy * m.w + xx]) continue
                dist = Math.min(dist, Math.max(Math.abs(dx), Math.abs(dy)))
              }
              if (dist !== 2) continue
              const lb = lum(a.d, p * 4)
              const ratio = (Math.max(lf, lb) + 0.05) / (Math.min(lf, lb) + 0.05)
              total++
              if (ratio < 3) under++
              if (ratio < min) min = ratio
            }
            return { min, under, total }
          })()
        `)
        expect(result.total, `${i + 1}번째 장면 ${name} 꺾쇠를 찾지 못함`).toBeGreaterThan(20)
        if (result.min < 3) {
          failures.push(
            `${i + 1}번째 장면 ${name}: 최솟값 ${result.min.toFixed(2)}:1, 3:1 미만 ${result.under}/${result.total}px`,
          )
        }
      }
      await nextButton.focus()
      await page.keyboard.press('Enter')
      await expect(page.locator('.hero-status')).toContainText(`${((i + 1) % 4) + 1} / 4`)
    }
    expect(failures).toEqual([])
  })
})
}

test('AC4 390 홈 axe 위반 없음', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 2, name: '액션' })).toBeVisible()
  const result = await new AxeBuilder({ page }).analyze()
  expect(result.violations).toEqual([])
})
