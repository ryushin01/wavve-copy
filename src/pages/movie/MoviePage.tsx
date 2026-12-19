import { useMovie } from '../../entities/movie'
import { Link, useDocumentTitle } from '../../shared/router'
import { NotFoundPage } from '../not-found/NotFoundPage'

// 상세 자리: 제목과 재생 링크만(상세 정보는 F5)
export function MoviePage({ id }: { id: string }) {
  const { data: movie, isPending, isError } = useMovie(id)
  useDocumentTitle(movie ? `${movie.title} — wavve-copy` : undefined)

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
      <h1 className="page-title">{movie.title}</h1>
      <p className="page-lead">
        상세 정보는 준비 중입니다. <Link to={`/watch/${movie.id}`}>재생</Link>
      </p>
    </>
  )
}
