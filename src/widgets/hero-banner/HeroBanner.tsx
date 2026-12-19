import { useEffect, useState, useSyncExternalStore, type FocusEvent } from 'react'
import type { Movie } from '../../entities/movie'
import { Link } from '../../shared/router'

// 자동 넘김 간격(기획서 정2)
const INTERVAL_MS = 6000
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

// 동작 줄이기 설정을 구독: 화면을 연 뒤 설정이 바뀌어도 그때부터 따름(정6)
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
  )
}

// 화살표 아이콘: 레퍼런스처럼 면 없는 얇은 꺾쇠(16×28). 이름은 버튼의 aria-label이 전함
function Chevron({ direction }: { direction: 'prev' | 'next' }) {
  return (
    <svg
      className="hero-chevron"
      viewBox="0 0 16 28"
      width="16"
      height="28"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={direction === 'prev' ? 'M14 2 2 14l12 12' : 'M2 2l12 12L2 26'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// 홈 맨 위 추천 영화 슬라이드 배너(WAI-ARIA APG Carousel 패턴, 기획서 6.2)
export function HeroBanner({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0)
  // null: 사용자가 아직 멈춤·시작을 누르지 않음 → 동작 줄이기 설정을 따름
  const [userPaused, setUserPaused] = useState<boolean | null>(null)
  const [focusInside, setFocusInside] = useState(false)
  const [hovered, setHovered] = useState(false)
  const reducedMotion = useReducedMotion()

  const count = movies.length
  const paused = userPaused ?? reducedMotion
  // 초점·마우스가 안에 있으면 잠깐 멈춤(정5). 이 멈춤은 버튼 글자를 바꾸지 않음
  const rotating = count > 1 && !paused && !focusInside && !hovered

  // index를 의존값에 넣어 버튼으로 넘긴 뒤에도 6초를 처음부터 다시 셈
  useEffect(() => {
    if (!rotating) return
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % count),
      INTERVAL_MS,
    )
    return () => window.clearTimeout(timer)
  }, [rotating, index, count])

  // 초점이 배너 밖으로 나갈 때만 잠깐 멈춤을 풂(안의 다른 버튼으로 옮길 때는 유지)
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false)
  }

  // 목록이 줄어 지금 순서가 범위를 넘으면 첫 장면을 보임
  const current = movies[index] ?? movies[0]
  if (current === undefined) return null
  const currentIndex = movies.indexOf(current)
  const position = `${currentIndex + 1} / ${count}`
  // 데스크톱에서 양옆에 조금 보이는 이웃 장면(장식, 기획서 6.2)
  const prevMovie = movies[(currentIndex - 1 + count) % count]
  const nextMovie = movies[(currentIndex + 1) % count]
  const imageUrl = (movie: Movie) => `${import.meta.env.BASE_URL}${movie.bannerUrl}`

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="추천 영화"
      onFocus={() => setFocusInside(true)}
      onBlur={handleBlur}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="hero-track">
        {/* 이웃 장면: 그림만, 낭독·초점 대상 아님. 1편이면 그리지 않음 */}
        {count > 1 && prevMovie ? (
          <div className="hero-peek" aria-hidden="true">
            <img className="hero-image" src={imageUrl(prevMovie)} alt="" />
          </div>
        ) : null}
        {/* 자동 넘김 중엔 낭독하지 않고, 멈췄을 때 버튼으로 바꾼 장면만 낭독 */}
        <div className="hero-viewport" aria-live={rotating ? 'off' : 'polite'}>
          {/* key: 장면이 바뀌면 새로 그려 페이드 효과가 다시 돎 */}
          <div
            key={current.id}
            className="hero-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={position}
          >
            {/* 장식 그림: 의미는 제목 글자가 전함 */}
            <img className="hero-image" src={imageUrl(current)} alt="" />
            <div className="hero-caption">
              {/* 링크는 제목 글자에만 두어 이름 = 제목. CSS ::after가 장면 전체를 덮어 배너 어디를 눌러도 상세로 감 */}
              <h2 className="hero-title">
                <Link to={`/movie/${current.id}`} className="hero-link">
                  {current.title}
                </Link>
              </h2>
              <p className="hero-meta">
                {[...current.genres, current.year].join(' · ')}
              </p>
            </div>
          </div>
        </div>
        {count > 1 && nextMovie ? (
          <div className="hero-peek" aria-hidden="true">
            <img className="hero-image" src={imageUrl(nextMovie)} alt="" />
          </div>
        ) : null}
      </div>

      {/* DOM 순서는 링크 → 이전 → 다음 → 멈춤(Tab 순서), 위치는 CSS로 배너 위에 겹침(정12) */}
      {count > 1 ? (
        <>
          <button
            type="button"
            className="hero-button hero-arrow hero-arrow-prev"
            aria-label="이전 작품"
            onClick={() => setIndex((index - 1 + count) % count)}
          >
            <Chevron direction="prev" />
          </button>
          <button
            type="button"
            className="hero-button hero-arrow hero-arrow-next"
            aria-label="다음 작품"
            onClick={() => setIndex((index + 1) % count)}
          >
            <Chevron direction="next" />
          </button>
          <div className="hero-status">
            {/* 장면의 aria-label과 같은 값이라 낭독에서 뺌 */}
            <span className="hero-position" aria-hidden="true">
              {position}
            </span>
            {/* 이름(aria-label)이 상태를 말하므로 aria-pressed는 쓰지 않음(정3). 아이콘은 글자 모양(U+FE0E)으로 */}
            <button
              type="button"
              className="hero-button"
              aria-label={paused ? '자동 넘김 시작' : '자동 넘김 멈춤'}
              onClick={() => setUserPaused(!paused)}
            >
              <span aria-hidden="true">{paused ? '\u25B6\uFE0E' : '\u23F8\uFE0E'}</span>
            </button>
          </div>
        </>
      ) : null}
    </section>
  )
}
