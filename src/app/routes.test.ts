import { describe, expect, it } from 'vitest'
import { matchRoute } from './routes'
import { stripBase, toHref } from '../shared/router'

describe('주소 접두어 처리(AC2)', () => {
  it('배포 접두어(/wavve-copy/)를 떼고 경로를 비교한다', () => {
    expect(stripBase('/wavve-copy/', '/wavve-copy/')).toBe('/')
    expect(stripBase('/wavve-copy', '/wavve-copy/')).toBe('/')
    expect(stripBase('/wavve-copy/movie/night-harbor', '/wavve-copy/')).toBe(
      '/movie/night-harbor',
    )
    expect(stripBase('/search', '/')).toBe('/search')
  })

  it('링크 주소에는 배포 접두어를 붙인다', () => {
    expect(toHref('/search', '/wavve-copy/')).toBe('/wavve-copy/search')
    expect(toHref('/', '/wavve-copy/')).toBe('/wavve-copy/')
    expect(toHref('/wishlist', '/')).toBe('/wishlist')
  })
})

describe('화면 주소 표(AC2)', () => {
  it.each([
    ['/', { name: 'home' }],
    ['/search', { name: 'search' }],
    ['/search/', { name: 'search' }],
    ['/wishlist', { name: 'wishlist' }],
    ['/movie/night-harbor', { name: 'movie', id: 'night-harbor' }],
    ['/watch/night-harbor/', { name: 'watch', id: 'night-harbor' }],
    ['/movie/%EC%97%86%EB%8A%94-id', { name: 'movie', id: '없는-id' }],
    ['/abc', { name: 'not-found' }],
    ['/movie', { name: 'not-found' }],
    ['/movie/a/b', { name: 'not-found' }],
  ])('%s → 맞는 화면', (path, route) => {
    expect(matchRoute(path)).toEqual(route)
  })
})
