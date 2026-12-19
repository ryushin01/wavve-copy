import { expect, test, type Page } from '@playwright/test'

// QA(카인) 이슈 #14 홈 장르별 가로 줄: 개발 E2E가 다루지 않은 곳을 수용 기준별로 더 확인함
const rows = (page: Page) => page.locator('section.genre-row')
const dramaRow = (page: Page) => page.getByRole('region', { name: '드라마' })
const dramaList = (page: Page) => dramaRow(page).getByRole('list')

test.describe('QA 홈 장르별 가로 줄', () => {
  test('모든 줄의 포스터에 제목 글자와 그림이 있고 링크 이름이 제목이다(AC1)', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(rows(page).first()).toBeVisible()
    const count = await rows(page).count()
    expect(count).toBeGreaterThan(0)
    for (let i = 0; i < count; i += 1) {
      const links = rows(page).nth(i).getByRole('link')
      const n = await links.count()
      expect(n).toBeGreaterThan(0)
      for (let j = 0; j < n; j += 1) {
        const link = links.nth(j)
        const title = ((await link.textContent()) ?? '').trim()
        expect(title.length).toBeGreaterThan(0)
        await expect(link).toHaveAccessibleName(title)
        await expect(link.locator('img')).toHaveCount(1)
      }
    }
  })

  test('터치로 가로로 밀면 줄이 넘어간다(AC1)', async ({ page, isMobile, browserName }) => {
    test.skip(!isMobile || browserName !== 'chromium', '터치 기기(모바일 chromium)에서 확인')
    await page.goto('/')
    const list = dramaList(page)
    await list.scrollIntoViewIfNeeded()
    const box = await list.boundingBox()
    if (!box) throw new Error('드라마 줄 위치를 찾지 못함')
    // 실제 터치 사건으로 오른쪽에서 왼쪽으로 손가락을 밂(시작 → 여러 번 이동 → 뗌).
    // CDP 스크롤 제스처(synthesizeScrollGesture)는 CI 리눅스 headless에서 줄을 밀지 못해 실패했음
    const cdp = await page.context().newCDPSession(page)
    const y = Math.round(box.y + box.height / 2)
    const from = Math.round(box.x + box.width * 0.8)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] })
    for (let step = 1; step <= 10; step += 1) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from - step * 20, y }] })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => list.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    // 밀고 나면 이전 버튼이 풀림
    await expect(
      // 마우스 없는 기기는 화살표를 숨기므로(정4) 숨은 버튼까지 찾음
      dramaRow(page).getByRole('button', { name: '드라마 이전 영화', includeHidden: true }),
    ).toHaveAttribute('aria-disabled', 'false')
  })

  test('360px 폭에서 페이지 가로 스크롤이 없고 화살표가 44px이다(AC1)', async ({
    page,
    isMobile,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    await page.goto('/')
    await expect(dramaRow(page)).toBeVisible()
    // e2e는 DOM 타입이 없어 요소의 ownerDocument로 페이지 폭을 읽음
    const overflow = await dramaList(page).evaluate((el) => {
      const root = el.ownerDocument.documentElement
      return root.scrollWidth - root.clientWidth
    })
    expect(overflow).toBeLessThanOrEqual(0)
    // 화살표는 마우스 있는 기기에서만 보임(정4). 마우스 없는 기기는 밀어서 넘김
    if (!isMobile) {
      const next = await dramaRow(page)
        .getByRole('button', { name: '드라마 다음 영화' })
        .boundingBox()
      expect(Math.round(next?.width ?? 0)).toBeGreaterThanOrEqual(44)
      expect(Math.round(next?.height ?? 0)).toBeGreaterThanOrEqual(44)
    }
    // 첫 포스터가 화면 안에서 시작함(왼쪽 여백 안)
    const first = await dramaRow(page).getByRole('listitem').first().boundingBox()
    expect(first?.x ?? -1).toBeGreaterThanOrEqual(0)
  })

  test('각 줄 마지막 포스터도 그 영화 상세로 간다(AC2)', async ({ page }) => {
    await page.goto('/')
    const last = rows(page).last().getByRole('link').last()
    const title = ((await last.textContent()) ?? '').trim()
    const href = await last.getAttribute('href')
    expect(href).toMatch(/\/movie\/[a-z0-9-]+$/)
    await last.click()
    await expect(page).toHaveURL(/\/movie\/[a-z0-9-]+$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  })

  test('키보드로 더보기를 펼치면 모든 포스터가 보이고 화살표가 숨으며 접기로 돌아온다(AC1)', async ({
    page,
  }) => {
    await page.goto('/')
    const more = dramaRow(page).getByRole('button', { name: '드라마 더보기' })
    await more.focus()
    await page.keyboard.press('Enter')
    const toggle = dramaRow(page).getByRole('button', { name: '드라마 접기' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    // 펼친 동안은 가로로 넘길 것이 없어 화살표가 접근성 트리에서도 빠짐
    await expect(dramaRow(page).getByRole('button', { name: /드라마 (이전|다음) 영화/ })).toHaveCount(0)
    // 펼치면 가로 넘침이 없고 모든 포스터가 화면 폭 안에 있음
    const overflow = await dramaList(page).evaluate((el) => el.scrollWidth - el.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    await toggle.press('Space')
    await expect(dramaRow(page).getByRole('button', { name: '드라마 더보기' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  test('키보드로 다음 화살표를 누르면 줄이 넘어가고 초점이 버튼에 남는다(AC1)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '화살표는 마우스 있는 기기에서만 보임(정4)')
    await page.goto('/')
    const next = dramaRow(page).getByRole('button', { name: '드라마 다음 영화' })
    await next.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => dramaList(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    await expect(next).toBeFocused()
    await expect(
      dramaRow(page).getByRole('button', { name: '드라마 이전 영화' }),
    ).toHaveAttribute('aria-disabled', 'false')
  })

  test('불러온 뒤 안내 칸에 편수가 글자로 보이고 빈 줄 자리는 사라진다(AC3)', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.getByRole('status')).toHaveText(/영화 \d+편을 준비했습니다/)
    await expect(page.locator('.genre-rows[aria-hidden="true"]')).toHaveCount(0)
  })
})
