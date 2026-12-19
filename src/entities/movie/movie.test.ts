/// <reference types="node" />
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import rawMovies from './data/movies.json'
import { getMovie, getMovies } from './api'
import { moviesSchema } from './model'

describe('목 영화 데이터(AC1)', () => {
  it('목 데이터 전체가 스키마를 통과하고 20편 이상이다', async () => {
    expect(moviesSchema.safeParse(rawMovies).success).toBe(true)

    const movies = await getMovies()
    expect(movies.length).toBeGreaterThanOrEqual(20)
  })

  it('영화 id가 서로 겹치지 않는다', async () => {
    const movies = await getMovies()
    const ids = movies.map((movie) => movie.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('id가 겹치면 거부한다', async () => {
    const [first] = await getMovies()

    expect(moviesSchema.safeParse([first, first]).success).toBe(false)
  })

  it('필수 항목(연도)이 빠지거나 mp4가 아닌 주소는 거부한다', async () => {
    const [first] = await getMovies()
    const { year: _year, ...withoutYear } = first

    expect(moviesSchema.safeParse([withoutYear]).success).toBe(false)
    expect(
      moviesSchema.safeParse([{ ...first, videoUrl: 'mock/videos/a.mov' }])
        .success,
    ).toBe(false)
  })

  it('포스터·배너 그림 파일이 public/에 있다', async () => {
    const movies = await getMovies()

    for (const movie of movies) {
      expect(existsSync(resolve('public', movie.posterUrl))).toBe(true)
      expect(existsSync(resolve('public', movie.bannerUrl))).toBe(true)
    }
  })

  it('장르 4개 이상이 각각 3편 이상이고 추천은 3~5편이다', async () => {
    const movies = await getMovies()
    const counts = new Map<string, number>()
    for (const movie of movies) {
      for (const genre of movie.genres) {
        counts.set(genre, (counts.get(genre) ?? 0) + 1)
      }
    }
    const featured = movies.filter((movie) => movie.featured).length

    expect([...counts.values()].filter((n) => n >= 3).length).toBeGreaterThanOrEqual(4)
    expect(featured).toBeGreaterThanOrEqual(3)
    expect(featured).toBeLessThanOrEqual(5)
  })

  it('id로 영화 하나를 찾고, 없으면 null을 돌려준다', async () => {
    const [first] = await getMovies()

    await expect(getMovie(first.id)).resolves.toEqual(first)
    await expect(getMovie('없는-id')).resolves.toBeNull()
  })
})
