import { Link } from '../../shared/router'

// 주 메뉴(기획서 #31 정1). current는 aria-current를 붙일 화면 이름. 장르별은 홈 안의 자리라 붙이지 않음(정3)
const MENU = [
  { to: '/', label: '홈', current: 'home' },
  { to: '/#genres', label: '장르별', current: null },
  { to: '/search', label: '검색', current: 'search' },
  { to: '/wishlist', label: '찜', current: 'wishlist' },
] as const

// 아이콘 공통 속성: 장식이라 낭독기에서 숨기고 글자색을 따름(정5)
const ICON_PROPS = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const

// 머리글: 왼쪽 글자 로고 → 주 메뉴, 오른쪽 끝 검색·내 찜 목록 아이콘 링크(6.1)
export function SiteHeader({ current }: { current: string }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="site-name" to="/">
          wavve-copy
        </Link>
        <nav className="site-nav" aria-label="주 메뉴">
          <ul>
            {MENU.map((item) => (
              <li key={item.to}>
                <Link to={item.to} aria-current={current === item.current ? 'page' : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {/* 화면을 옮기므로 버튼이 아니라 링크. 아이콘만 있어 aria-label로 이름을 줌(정4) */}
        <div className="site-actions">
          <Link className="site-action" to="/search" aria-label="검색">
            <svg {...ICON_PROPS}>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </Link>
          <Link className="site-action" to="/wishlist" aria-label="내 찜 목록">
            <svg {...ICON_PROPS}>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  )
}
