// 화면 주소 표(기획서 5절). 경로는 배포 접두어를 뗀 앱 안 경로
export type Route =
  | { name: 'home' }
  | { name: 'search' }
  | { name: 'wishlist' }
  | { name: 'movie'; id: string }
  | { name: 'watch'; id: string }
  | { name: 'not-found' }

// 주소 조각은 퍼센트 인코딩으로 오므로 풀어서 비교. 잘못된 인코딩은 그대로 둠(데이터에 없어 "작품 없음"이 됨)
function decode(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

export function matchRoute(path: string): Route {
  // 끝 슬래시는 있어도 없어도 같은 화면(/search/ = /search)
  const segments = path.split('/').filter(Boolean)

  if (segments.length === 0) return { name: 'home' }
  if (segments.length === 1 && segments[0] === 'search') return { name: 'search' }
  if (segments.length === 1 && segments[0] === 'wishlist') return { name: 'wishlist' }
  if (segments.length === 2 && segments[0] === 'movie') {
    return { name: 'movie', id: decode(segments[1]) }
  }
  if (segments.length === 2 && segments[0] === 'watch') {
    return { name: 'watch', id: decode(segments[1]) }
  }
  return { name: 'not-found' }
}
