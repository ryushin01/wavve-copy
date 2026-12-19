import { useMovie } from '../../entities/movie'
import { Link, useDocumentTitle } from '../../shared/router'
import { NotFoundPage } from '../not-found/NotFoundPage'

// 재생 자리: 제목과 상세로 돌아가는 링크만(video 요소는 F6)
export function WatchPage({ id }: { id: string }) {
  const { data: movie, isPending, isError } = useMovie(id)
  useDocumentTitle(movie ? `${movie.title} 재생 — wavve-copy` : undefined)

  if (isPending) {
    return (
      <p className="page-lead" role="status">
        작품 정보를 불러오는 중입니다.
      </p>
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
      <h1 className="page-title">{movie.title} 재생</h1>
      <p className="page-lead">
        재생 화면은 준비 중입니다.{' '}
        <Link to={`/movie/${movie.id}`}>상세로 돌아가기</Link>
      </p>
    </>
  )
}
