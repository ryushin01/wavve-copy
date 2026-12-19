import { useCallback, useEffect, useRef, useState } from 'react'
import { GENRES, type Genre, type Movie } from '../../entities/movie'
import { subscribeNavigation } from '../../shared/router'
import { MovieCard } from './MovieCard'

// 화살표 한 번에 넘기는 양: 보이는 폭의 90%(기획서 정4)
const PAGE_RATIO = 0.9
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
// 읽는 중 빈 포스터 자리 개수(화면 폭을 채울 만큼)
const PLACEHOLDER_COUNT = 8
// 머리글 "장르별" 링크(/#genres)의 목적지(기획서 #31 정2)
const GENRES_HASH = '#genres'

// 홈 장르별 가로 줄 묶음(기획서 6.2). 영화가 0편인 장르는 줄을 그리지 않음(정1)
export function GenreRows({ movies }: { movies: Movie[] }) {
  const rows = GENRES.map((genre, index) => ({
    genre,
    index,
    movies: movies.filter((movie) => movie.genres.includes(genre)),
  })).filter((row) => row.movies.length > 0)
  const sectionRef = useRef<HTMLElement>(null)

  // 주소 해시가 #genres면 묶음을 화면 위로 올리고 초점을 옮김. 다 그린 뒤(마운트)와 링크를 다시 누를 때마다(6.2)
  useEffect(() => {
    const jump = () => {
      const section = sectionRef.current
      if (!section || window.location.hash !== GENRES_HASH) return
      // 동작 줄이기 설정이면 부드러운 스크롤 없이 바로 옮김(3절)
      const smooth = !window.matchMedia(REDUCED_MOTION).matches
      section.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
      // 스크롤은 위에서 했으므로 초점 이동이 다시 튀지 않게 막음
      section.focus({ preventScroll: true })
    }
    jump()
    return subscribeNavigation(jump)
  }, [])

  return (
    // tabIndex -1: 링크로 왔을 때만 초점을 받고 Tab 순서에는 끼지 않음
    <section
      ref={sectionRef}
      id="genres"
      tabIndex={-1}
      aria-label="장르별 영화"
      className="genre-rows"
    >
      {rows.map((row) => (
        <GenreRow
          key={row.genre}
          genre={row.genre}
          headingId={`genre-${row.index}`}
          movies={row.movies}
        />
      ))}
    </section>
  )
}

// 읽는 중 빈 줄 자리: 화면이 밀리지 않게 줄 하나 크기를 미리 잡음(장식, 6.3)
export function GenreRowsPlaceholder() {
  return (
    <div className="genre-rows" aria-hidden="true">
      <div className="genre-row">
        <div className="genre-row-head">
          <div className="genre-row-title-placeholder" />
        </div>
        <div className="genre-row-list">
          {Array.from({ length: PLACEHOLDER_COUNT }, (_, i) => (
            <div key={i} className="genre-card genre-card-placeholder" />
          ))}
        </div>
      </div>
    </div>
  )
}

// 처음·끝 여부(끝은 소수점 오차 1px 허용, 정5)
function readEdges(list: HTMLElement) {
  return {
    atStart: list.scrollLeft <= 0,
    atEnd: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
  }
}

type GenreRowProps = { genre: Genre; headingId: string; movies: Movie[] }

function GenreRow({ genre, headingId, movies }: GenreRowProps) {
  const listRef = useRef<HTMLUListElement>(null)
  // 처음엔 넘칠 것이 없다고 보고, 그린 뒤 실제 폭으로 다시 계산
  const [edges, setEdges] = useState({ atStart: true, atEnd: true })
  // "더보기"로 그 자리에서 격자로 펼침(정13)
  const [expanded, setExpanded] = useState(false)

  // 스크롤 위치로 처음·끝 여부를 계산해 버튼 상태에 반영(ref·setState만 써서 한 번만 만듦)
  const updateEdges = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const { atStart, atEnd } = readEdges(list)
    setEdges((prev) =>
      prev.atStart === atStart && prev.atEnd === atEnd ? prev : { atStart, atEnd },
    )
  }, [])

  // 그린 직후·접은 직후와 창 크기가 바뀔 때 다시 계산(보이는 폭이 바뀌면 끝 여부도 바뀜)
  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [updateEdges, expanded])

  // 끝에 닿은 쪽 버튼은 aria-disabled라 눌러도 아무 일도 하지 않음
  const scrollPage = (direction: -1 | 1) => {
    const list = listRef.current
    if (!list) return
    // 상태는 scroll 이벤트 뒤에야 바뀌므로 누른 순간의 실제 위치로 판단
    const { atStart, atEnd } = readEdges(list)
    if (direction < 0 ? atStart : atEnd) return
    // 동작 줄이기 설정이면 부드럽게 넘기지 않고 바로 이동(WCAG 2.3.3)
    const reduce = window.matchMedia(REDUCED_MOTION).matches
    list.scrollBy({
      left: direction * list.clientWidth * PAGE_RATIO,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  return (
    <section className="genre-row" aria-labelledby={headingId}>
      <div className="genre-row-head">
        <h2 id={headingId} className="genre-row-title">
          {genre}
        </h2>
        {/* 편수는 제목 밖 보조 글자(제목 이름·줄 영역 이름은 장르 이름 그대로, 정7) */}
        <span className="genre-row-count">{movies.length}편</span>
        {/* 이름 = 숨긴 장르 이름 + 보이는 글자(WCAG 2.5.3), 펼침 상태는 aria-expanded로 알림 */}
        <button
          type="button"
          className="genre-row-more"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {/* 띄어쓰기는 span 밖에 둬야 이름이 "<장르> 더보기"로 띄어 읽힘(줄 앞 공백이라 화면엔 안 보임) */}
          <span className="sr-only">{genre}</span>{' '}
          {expanded ? '접기' : '더보기'}
          {expanded ? null : <span aria-hidden="true"> ›</span>}
        </button>
      </div>
      {/* 화살표를 목록 양옆에 겹치기 위한 틀(정4). DOM 순서: 이전 → 목록 → 다음 */}
      <div className="genre-row-body">
        {/* disabled 대신 aria-disabled: 누른 버튼이 끝에 닿아도 초점을 잃지 않게(정5). 펼친 동안은 숨김 */}
        <button
          type="button"
          className="genre-row-arrow genre-row-arrow-prev"
          aria-label={`${genre} 이전 영화`}
          aria-disabled={edges.atStart}
          hidden={expanded}
          onClick={() => scrollPage(-1)}
        >
          <span aria-hidden="true">‹</span>
        </button>
        {/* 브라우저 기본 가로 스크롤: 손가락·트랙패드로 밀고, Tab으로 카드에 초점이 가면 저절로 보이는 곳으로 넘어감(정3) */}
        <ul
          ref={listRef}
          className={expanded ? 'genre-row-list is-expanded' : 'genre-row-list'}
          onScroll={updateEdges}
        >
          {movies.map((movie) => (
            <li key={movie.id}>
              <MovieCard movie={movie} />
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="genre-row-arrow genre-row-arrow-next"
          aria-label={`${genre} 다음 영화`}
          aria-disabled={edges.atEnd}
          hidden={expanded}
          onClick={() => scrollPage(1)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </section>
  )
}
