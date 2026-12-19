import { Link } from '../../shared/router'

// 바닥글 링크 묶음: 실제로 갈 화면이 있는 링크만(기획서 #31 정13)
const LINKS = [
  { to: '/', label: '홈' },
  { to: '/#genres', label: '장르별' },
  { to: '/search', label: '검색' },
  { to: '/wishlist', label: '찜' },
] as const

// 바닥글: 링크 묶음 → 서비스 안내 두 줄 → 저작 표기, 왼쪽 정렬(6.3)
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <nav aria-label="바닥글 메뉴">
          <ul className="site-footer-links">
            {LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
            <li>
              {/* 바깥 주소라 앱 라우터를 거치지 않는 보통 링크 */}
              <a href="https://github.com/ryushin01/wavve-copy">소스 코드(GitHub)</a>
            </li>
          </ul>
        </nav>
        <p>
          wavve-copy는 영화만 모아 보는 OTT 웹 데모입니다. 로그인 없이 추천 배너와 장르별 목록, 상세
          정보, 검색, 재생을 둘러볼 수 있습니다.
        </p>
        <p>
          영화 정보와 포스터·배너 그림은 모두 학습용으로 만든 가상 데이터이며, 찜과 이어보기 기록은 이
          브라우저에만 저장됩니다.
        </p>
        <p>© 2026 wavve-copy · 학습용 데모이며 실제 서비스가 아닙니다.</p>
      </div>
    </footer>
  )
}
