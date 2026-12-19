import { useEffect, useRef } from 'react'
import { HomePage } from './pages/home/HomePage'
import { MoviePage } from './pages/movie/MoviePage'
import { NotFoundPage } from './pages/not-found/NotFoundPage'
import { SearchPage } from './pages/search/SearchPage'
import { WatchPage } from './pages/watch/WatchPage'
import { WishlistPage } from './pages/wishlist/WishlistPage'
import { usePathname } from './shared/router'
import { SiteFooter } from './widgets/site-footer'
import { SiteHeader } from './widgets/site-header'
import { matchRoute, type Route } from './app/routes'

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

// 화면 틀: 본문 바로가기 → 머리글(로고·주 메뉴·아이콘 링크) → 본문(주소별 화면) → 바닥글
function App() {
  const pathname = usePathname()
  const route = matchRoute(pathname)
  const mainRef = useRef<HTMLElement>(null)
  const shownPath = useRef(pathname)

  // 화면이 바뀌면 본문으로 초점을 옮겨 낭독기 사용자가 전환을 알게 함. 첫 화면 열기 때는 옮기지 않음(기획서 정9)
  useEffect(() => {
    if (shownPath.current === pathname) return
    shownPath.current = pathname
    // 주소에 해시(#genres)가 있으면 그 목적지가 초점을 가져가므로 본문으로 옮기지 않음(기획서 #31 정17)
    if (window.location.hash !== '') return
    mainRef.current?.focus()
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main">
        본문 바로가기
      </a>
      <SiteHeader current={route.name} />
      {/* tabIndex -1: 바로가기 링크·화면 전환 때 본문이 초점을 받게 함 */}
      <main id="main" ref={mainRef} tabIndex={-1} className="site-main">
        <div className="container">{renderPage(route)}</div>
      </main>
      <SiteFooter />
    </>
  )
}

export default App
