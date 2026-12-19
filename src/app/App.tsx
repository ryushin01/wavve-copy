import { useEffect, useRef } from 'react'
import { HomePage } from '../pages/home/HomePage'
import { MoviePage } from '../pages/movie/MoviePage'
import { NotFoundPage } from '../pages/not-found/NotFoundPage'
import { SearchPage } from '../pages/search/SearchPage'
import { WatchPage } from '../pages/watch/WatchPage'
import { WishlistPage } from '../pages/wishlist/WishlistPage'
import { Link, usePathname } from '../shared/router'
import { matchRoute, type Route } from './routes'

// 주 메뉴. current는 aria-current를 붙일 화면(상세·재생은 어느 메뉴에도 붙이지 않음)
const MENU = [
  { to: '/', label: '홈', current: 'home' },
  { to: '/search', label: '검색', current: 'search' },
  { to: '/wishlist', label: '찜', current: 'wishlist' },
] as const

function renderPage(route: Route) {
  switch (route.name) {
    case 'home':
      return <HomePage />
    case 'search':
      return <SearchPage />
    case 'wishlist':
      return <WishlistPage />
    case 'movie':
      return <MoviePage id={route.id} />
    case 'watch':
      return <WatchPage id={route.id} />
    case 'not-found':
      return <NotFoundPage kind="page" />
  }
}

// 화면 틀: 본문 바로가기 → 머리글(로고·주 메뉴) → 본문(주소별 화면) → 바닥글
function App() {
  const pathname = usePathname()
  const route = matchRoute(pathname)
  const mainRef = useRef<HTMLElement>(null)
  const shownPath = useRef(pathname)

  // 화면이 바뀌면 본문으로 초점을 옮겨 낭독기 사용자가 전환을 알게 함. 첫 화면 열기 때는 옮기지 않음(기획서 정9)
  useEffect(() => {
    if (shownPath.current === pathname) return
    shownPath.current = pathname
    mainRef.current?.focus()
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main">
        본문 바로가기
      </a>
      <header className="site-header">
        <div className="container">
          <Link className="site-name" to="/">
            wavve-copy
          </Link>
          <nav className="site-nav" aria-label="주 메뉴">
            <ul>
              {MENU.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={route.name === item.current ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      {/* tabIndex -1: 바로가기 링크·화면 전환 때 본문이 초점을 받게 함 */}
      <main id="main" ref={mainRef} tabIndex={-1} className="site-main">
        <div className="container">{renderPage(route)}</div>
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>wavve-copy는 학습용 데모이며 실제 서비스가 아닙니다.</p>
        </div>
      </footer>
    </>
  )
}

export default App
