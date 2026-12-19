import { useEffect } from 'react'
import { RATING_LABELS, useMovie, useMovies, type Movie } from '../../entities/movie'
import { Link, useDocumentTitle } from '../../shared/router'
import { MovieCard } from '../../widgets/genre-rows'
import { NotFoundPage } from '../not-found/NotFoundPage'
import { formatRuntime, pickRelated } from './movie-detail'

// 같은 장르 목록 읽는 중 빈 카드 자리 개수(한 줄 최대 편수와 같음)
const RELATED_PLACEHOLDER_COUNT = 6

// 영화 상세(기획서 docs/specs/15-movie-detail.md): 배경 영역(제목·정보·줄거리·재생) → 같은 장르의 다른 영화
export function MoviePage({ id }: { id: string }) {
  const { data: movie, isPending, isError } = useMovie(id)
  useDocumentTitle(movie ? `${movie.title} — wavve-copy` : undefined)

  // 같은 화면에서 id만 바뀌면(관련 카드 이동) 스크롤이 남으므로 맨 위로(정14)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (isPending) {
    return (
      <>
        {/* 배경 영역 크기를 미리 잡아 화면이 밀리지 않게 함(장식) */}
        <div className="movie-hero-placeholder" aria-hidden="true" />
        <p className="page-lead movie-status" role="status">
          작품 정보를 불러오는 중입니다.
        </p>
      </>
    )
  }
  if (isError) {
    return (
      <p className="page-lead" role="status">
        작품 정보를 불러오지 못했습니다.
      </p>
    )
  }
  if (movie === null) return <NotFoundPage kind="movie" />

  return (
    <>
      <section className="movie-hero" aria-labelledby="movie-title">
        {/* 배경 키 아트는 꾸밈(정보는 모두 글자로 보임, 정2) */}
        <img
          className="movie-hero-image"
          src={`${import.meta.env.BASE_URL}${movie.bannerUrl}`}
          alt=""
        />
        <div className="movie-hero-body">
          <h1 id="movie-title" className="movie-title">
            {movie.title}
          </h1>
          {/* 가운뎃점은 글자 그대로 두어 낭독기가 쉼으로 읽음(정5) */}
          <p className="movie-meta">
            {movie.year} · <span className="movie-rating">{RATING_LABELS[movie.rating]}</span>{' '}
            · {formatRuntime(movie.runtime)} · {movie.genres.join(', ')}
          </p>
          <p className="movie-synopsis">{movie.synopsis}</p>
          {/* 화면을 옮기는 일이라 버튼이 아니라 링크(정7). 재생 화면 자체는 #16 */}
          <Link to={`/watch/${movie.id}`} className="movie-play">
            <span aria-hidden="true">▶</span>재생
          </Link>
        </div>
      </section>
      <RelatedMovies movie={movie} />
    </>
  )
}

// 같은 장르의 다른 영화(6.3). 목록을 못 읽어도 위쪽 영화 정보는 그대로 둠(정15)
function RelatedMovies({ movie }: { movie: Movie }) {
  const { data: movies, isPending, isError } = useMovies()

  return (
    <section className="movie-related" aria-labelledby="related-title">
      <h2 id="related-title" className="genre-row-title">
        같은 장르의 다른 영화
      </h2>
      {isPending ? (
        <div className="movie-related-list" aria-hidden="true">
          {Array.from({ length: RELATED_PLACEHOLDER_COUNT }, (_, i) => (
            <div key={i} className="movie-related-placeholder" />
          ))}
        </div>
      ) : isError ? (
        <p className="page-lead">같은 장르 영화를 불러오지 못했습니다.</p>
      ) : (
        <RelatedList related={pickRelated(movie, movies)} />
      )}
    </section>
  )
}

function RelatedList({ related }: { related: Movie[] }) {
  // 0편이어도 빈 영역으로 두지 않음(정13)
  if (related.length === 0) {
    return <p className="page-lead">같은 장르의 다른 영화가 없습니다.</p>
  }
  return (
    <ul className="movie-related-list">
      {related.map((other) => (
        <li key={other.id}>
          <MovieCard movie={other} />
        </li>
      ))}
    </ul>
  )
}
