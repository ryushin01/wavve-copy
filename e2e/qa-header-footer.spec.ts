import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// QA(이슈 #31): 머리글·주 메뉴·바닥글·보조 글자 색을 수용 기준(AC1~AC5) 번호마다 사용자 화면 기준으로 검사

// WCAG 상대 휘도로 대비를 계산(rgb() 문자열 두 개)
const contrast = (fg: string, bg: string) => {
  const lum = (c: string) => {
    const [r, g, b] = (c.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number).map((v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

// 투명 배경이면 조상으로 올라가 실제 칠해진 배경색을 찾음
const backgroundOf = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    // e2e는 DOM 타입이 없어 ownerDocument.defaultView로 계산 스타일을 읽음
    const view = el.ownerDocument.defaultView
    if (!view) return 'rgb(0, 0, 0)'
    for (let node = el.parentElement ? el : null; node; node = node.parentElement) {
      const bg = view.getComputedStyle(node).backgroundColor
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg
    }
    return view.getComputedStyle(el.ownerDocument.body).backgroundColor
  })

test.describe('AC1 머리글 구성', () => {
  test('1440: 로고 → 주 메뉴가 왼쪽에 이어지고 아이콘 단추는 오른쪽 끝, 메뉴는 오른쪽에 몰리지 않음', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const header = page.getByRole('banner')
    const nav = header.getByRole('navigation', { name: '주 메뉴' })
    const items = nav.getByRole('link')
    await expect(items).toHaveText(['홈', '장르별', '검색', '찜'])

    const logo = await header.getByRole('link', { name: 'wavve-copy' }).boundingBox()
    const last = await items.last().boundingBox()
    const search = await header.getByRole('link', { name: '검색', exact: true }).last().boundingBox()
    const account = await header.getByRole('link', { name: '내 찜 목록' }).boundingBox()
    if (!logo || !last || !search || !account) throw new Error('상자 없음')
    // 메뉴 전체가 화면 왼쪽 절반 안(로고 옆 왼쪽 정렬)
    expect(last.x + last.width).toBeLessThan(720)
    // 아이콘 단추 둘은 오른쪽 끝에 있고 순서는 검색 → 계정
    expect(search.x).toBeGreaterThan(1200)
    expect(account.x).toBeGreaterThan(search.x)
    const headerBox = await header.boundingBox()
    expect(Math.round(headerBox?.height ?? 0)).toBeGreaterThanOrEqual(74)
    expect(Math.round(headerBox?.height ?? 0)).toBeLessThanOrEqual(75)
  })

  test('아이콘 단추: 키보드로 초점이 가고 Enter로 화면이 바뀜', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const icon = page.getByRole('banner').getByRole('link', { name: '내 찜 목록' })
    // 키보드 Tab으로만 이동해 아이콘까지 도달(:focus-visible 외곽선이 보여야 함)
    for (let i = 0; i < 20 && !(await icon.evaluate((el) => el.ownerDocument.activeElement === el)); i++)
      await page.keyboard.press('Tab')
    await expect(icon).toBeFocused()
    await expect(icon).not.toHaveCSS('outline-style', 'none')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/wishlist$/)
  })

  for (const width of [360, 768, 1024]) {
    test(`${width}px: 머리글 요소가 화면 안에 있고 서로 겹치지 않음`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      const header = page.getByRole('banner')
      const boxes = await Promise.all(
        [
          header.getByRole('link', { name: 'wavve-copy' }),
          ...(await header.getByRole('navigation', { name: '주 메뉴' }).getByRole('link').all()),
          header.getByRole('link', { name: '내 찜 목록' }),
        ].map((l) => l.boundingBox()),
      )
      for (const b of boxes) {
        if (!b) throw new Error('상자 없음')
        expect(b.x).toBeGreaterThanOrEqual(0)
        expect(b.x + b.width).toBeLessThanOrEqual(width + 0.5)
      }
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!
          const b = boxes[j]!
          const overlap = a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5
          expect(overlap, `${i}·${j} 겹침`).toBe(false)
        }
      const scrollW = await header.evaluate((el) => el.ownerDocument.documentElement.scrollWidth)
      expect(scrollW).toBeLessThanOrEqual(width)
    })
  }
})

test.describe('AC2 바닥글 구성', () => {
  test('1440: 화면 폭 전체·높이 약 305px, 링크 묶음 → 안내 → 저작 표기 순서', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    const b = await footer.boundingBox()
    if (!b) throw new Error('상자 없음')
    expect(b.x).toBe(0)
    expect(Math.round(b.width)).toBe(1440)
    expect(Math.abs(b.height - 305)).toBeLessThanOrEqual(4)

    const nav = footer.getByRole('navigation', { name: '바닥글 메뉴' })
    await expect(nav.getByRole('link')).toHaveCount(5)
    const texts = await footer.locator('p').allTextContents()
    expect(texts.length).toBe(3)
    expect(texts[2]).toContain('©')
    const navBox = await nav.boundingBox()
    const firstP = await footer.locator('p').first().boundingBox()
    expect((navBox?.y ?? 0) < (firstP?.y ?? 0)).toBe(true)
    // 모든 바닥글 링크는 실제 주소(href="#" 없음)
    for (const href of await footer.getByRole('link').evaluateAll((els) => els.map((e) => e.getAttribute('href'))))
      expect(href && href !== '#').toBeTruthy()
  })

  test('바닥글 "검색" 링크를 누르면 검색 화면으로 감', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('contentinfo').getByRole('link', { name: '검색' }).click()
    await expect(page).toHaveURL(/\/search$/)
  })
})

test.describe('AC3 보조 글자 색', () => {
  test('편수·바닥글 안내에 보조 회색을 쓰고 대비 4.5:1 이상', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await page.locator('.genre-row-count').first().waitFor()
    for (const sel of ['.genre-row-count', '.home-status', '.site-footer p']) {
      await expect(page.locator(sel).first(), sel).toHaveCSS('color', 'rgb(133, 133, 133)')
      const color = 'rgb(133, 133, 133)'
      const ratio = contrast(color, await backgroundOf(page, sel))
      expect(ratio, `${sel} 대비 ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  test('상세 메타 정보(좁은 화면)도 대비 4.5:1 이상', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/movie/night-harbor')
    const color = await page.locator('.movie-meta').first().evaluate((el) => el.ownerDocument.defaultView?.getComputedStyle(el).color ?? '')
    expect(contrast(color, await backgroundOf(page, '.movie-meta'))).toBeGreaterThanOrEqual(4.5)
  })
})

test('AC4 광고 띠·카테고리 타일 없음', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/광고|제휴|이벤트|프로모션/)).toHaveCount(0)
  await expect(page.locator('[class*="banner-ad"], [class*="promo"], [class*="category-tile"], [class*="ad-strip"]')).toHaveCount(0)
})

test.describe('AC5 axe', () => {
  for (const width of [360, 1440])
    for (const path of ['/', '/search', '/wishlist', '/movie/night-harbor'])
      test(`${width} ${path} axe 위반 0`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(path)
        await page.getByRole('contentinfo').waitFor()
        const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        expect(result.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
      })
})
