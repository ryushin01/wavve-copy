import { useEffect, useSyncExternalStore } from 'react'

// 새 패키지 없이 History API로 만든 작은 라우터(기획서 정1~정3)
const NAVIGATE_EVENT = 'app:navigate'
const BASE_URL = import.meta.env.BASE_URL

// 배포 접두어(/wavve-copy/)를 떼어 앱 안 경로(/movie/…)로 바꿈. 끝 슬래시 없는 접두어도 홈으로 봄
export function stripBase(pathname: string, base = BASE_URL): string {
  const prefix = base.replace(/\/$/, '')
  if (prefix === '') return pathname
  if (pathname === prefix) return '/'
  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname
}

// 앱 안 경로에 배포 접두어를 붙여 실제 링크 주소를 만듦
export function toHref(path: string, base = BASE_URL): string {
  return `${base.replace(/\/$/, '')}${path}`
}

// pushState는 popstate를 내지 않으므로 직접 만든 이벤트로 구독자에게 알림.
// 같은 주소를 다시 눌렀을 때도 알려서, 해시 목적지(예: #genres)로 다시 옮길 수 있게 함(기획서 #31 6.2)
export function subscribeNavigation(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATE_EVENT, onChange)
  }
}

const getPathname = () => window.location.pathname

// 지금 주소의 앱 안 경로. 뒤로 가기·링크 이동 때 다시 그림
export function usePathname(): string {
  return stripBase(useSyncExternalStore(subscribeNavigation, getPathname))
}

export function navigate(path: string) {
  const href = toHref(path)
  const { pathname, hash } = window.location
  // 지금 주소와 같으면 기록을 쌓지 않고 알림만 보냄(경로가 같아 화면은 다시 그리지 않음)
  if (href !== pathname + hash) window.history.pushState(null, '', href)
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}

// 화면별 탭 제목. 값이 아직 없으면(읽는 중) 앞 제목을 그대로 둠
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    if (title !== undefined) document.title = title
  }, [title])
}
