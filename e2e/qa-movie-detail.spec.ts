import { expect, test, type Page } from '@playwright/test'
import movies from '../src/entities/movie/data/movies.json' with { type: 'json' }

// QA(카인) 이슈 #15 영화 상세 화면: 개발 E2E가 night-harbor 한 편만 보던 곳을 모든 목 영화로 넓혀 수용 기준별로 확인함
type MockMovie = { id: string; title: string; synopsis: string; genres: string[] }
const list: MockMovie[] = movies
const related = (page: Page) => page.getByRole('region', { name: '같은 장르의 다른 영화' })

test.describe('QA 영화 상세 화면', () => {
  test('모든 목 영화에서 제목·줄거리·장르와 실제로 읽힌 배경 그림이 보인다(AC1)', async ({
    page,
  }) => {
    for (const movie of list) {
      await page.goto(`/movie/${movie.id}`)
      const hero = page.getByRole('region', { name: movie.title })
      await expect(page.getByRole('heading', { level: 1, name: movie.title })).toBeVisible()
      await expect(hero.getByText(movie.synopsis)).toBeVisible()
      // 정보 줄: 연도 · 관람 등급 · 상영 시간 · 장르 순서
      await expect(hero.getByText(new RegExp(`^\\d{4} · .+ · .+ · ${movie.genres.join(', ')}$`))).toBeVisible()
      // 그림 파일이 깨지지 않고 실제로 읽혔는지(자연 폭 > 0)
      const img = hero.locator('img')
      await expect(img).toBeVisible()
      await expect
        .poll(() => page.evaluate<number>("document.querySelector('.movie-hero-image')?.naturalWidth ?? 0"))
        .toBeGreaterThan(0)
    }
  })

  test('같은 장르 목록은 자기 자신을 빼고 모두 장르가 하나 이상 겹치며 6편 이하다(AC2)', async ({
    page,
  }) => {
    for (const movie of list) {
      await page.goto(`/movie/${movie.id}`)
      const section = related(page)
      await expect(section).toBeVisible()
      const cards = section.getByRole('link')
      // 목 데이터로 기대 편수를 따로 셈(구현 함수를 쓰지 않음)
      const expected = list.filter(
        (other) => other.id !== movie.id && other.genres.some((g) => movie.genres.includes(g)),
      )
      if (expected.length === 0) {
        await expect(section.getByText('같은 장르의 다른 영화가 없습니다.')).toBeVisible()
        continue
      }
      await expect(cards).toHaveCount(Math.min(expected.length, 6))
      const hrefs = await cards.evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''))
      for (const href of hrefs) {
        const id = href.split('/movie/')[1]
        expect(id).not.toBe(movie.id)
        expect(expected.map((m) => m.id)).toContain(id)
      }
    }
  })

  test('재생 링크는 Tab으로 닿고 초점 외곽선이 보인다(AC2)', async ({ page, isMobile }) => {
    test.skip(isMobile, '키보드 검사는 데스크톱')
    await page.goto('/movie/night-harbor')
    const play = page.getByRole('link', { name: '재생' })
    await expect(play).toBeVisible()
    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press('Tab')
      const focused = await page.evaluate<string>("document.activeElement?.textContent ?? ''")
      if (focused.includes('재생')) break
    }
    await expect(play).toBeFocused()
    await expect(play).not.toHaveCSS('outline-style', 'none')
    // 조작 크기 24×24 이상
    const box = await play.boundingBox()
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(24)
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(24)
  })

  test('360 폭에서도 가로 스크롤 없이 재생 링크가 보인다(AC1·AC2)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto('/movie/night-harbor')
    await expect(page.getByRole('link', { name: '재생' })).toBeVisible()
    const overflow = await page.evaluate<number>(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('정보 줄의 연도·관람 등급·상영 시간이 목 데이터와 글자 그대로 같다(AC1)', async ({
    page,
  }) => {
    // 등급·상영 시간 표기는 기획서 정5 규칙으로 시험에서 따로 계산(구현 함수를 쓰지 않음)
    const ratingText: Record<string, string> = {
      all: '전체 관람가',
      '12': '12세 이상 관람가',
      '15': '15세 이상 관람가',
      '19': '청소년 관람불가',
    }
    const runtimeText = (m: number) =>
      m < 60 ? `${m}분` : m % 60 === 0 ? `${m / 60}시간` : `${Math.floor(m / 60)}시간 ${m % 60}분`
    for (const movie of movies) {
      await page.goto(`/movie/${movie.id}`)
      const expected = `${movie.year} · ${ratingText[movie.rating]} · ${runtimeText(movie.runtime)} · ${movie.genres.join(', ')}`
      await expect(page.getByRole('region', { name: movie.title }).getByText(expected, { exact: true })).toBeVisible()
    }
  })

  test('1024 경계 폭에서 그라데이션은 그림 위, 재생 링크는 그라데이션 위에 있다(AC1·AC2)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '데스크톱 배치 검사')
    await page.setViewportSize({ width: 1024, height: 768 })
    await page.goto('/movie/night-harbor')
    const box = await page.locator('section.movie-hero').boundingBox()
    if (!box) throw new Error('배경 영역을 찾지 못함')
    // 오른쪽 아래 모서리: 그라데이션(section의 ::before)이 맨 위여야 함
    const cornerTag = await page.evaluate<string>(
      `document.elementFromPoint(${box.x + box.width - 10}, ${box.y + box.height - 10})?.tagName ?? ''`,
    )
    expect(cornerTag).toBe('SECTION')
    // 재생 링크 가운데를 찍으면 링크(또는 그 안 글자)가 잡혀야 누를 수 있음
    const play = page.getByRole('link', { name: '재생' })
    const pb = await play.boundingBox()
    if (!pb) throw new Error('재생 링크를 찾지 못함')
    const hitIsPlay = await page.evaluate<boolean>(
      `!!document.elementFromPoint(${pb.x + pb.width / 2}, ${pb.y + pb.height / 2})?.closest('a.movie-play')`,
    )
    expect(hitIsPlay).toBe(true)
  })

  test('없는 영화 주소에서 배경 영역·재생 링크 없이 안내와 홈 링크만 보인다(AC3)', async ({
    page,
  }) => {
    await page.goto('/movie/nope-404')
    await expect(page.getByRole('heading', { level: 1, name: '작품을 찾을 수 없습니다' })).toBeVisible()
    await expect(page.getByRole('link', { name: '홈으로 가기' })).toBeVisible()
    await expect(page.getByRole('link', { name: '재생' })).toHaveCount(0)
    await expect(related(page)).toHaveCount(0)
  })
})
