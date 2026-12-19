import type { Movie } from '../../entities/movie'
import { Link } from '../../shared/router'

// 가로형 16:9 영화 카드: 홈 장르 줄과 상세 "같은 장르의 다른 영화"가 함께 씀(상세 기획서 정11)
export function MovieCard({ movie }: { movie: Movie }) {
  return (
    // 링크 이름 = 영화 제목(그림은 장르 공용 키 아트라 장식, 홈 기획서 정6)
    <Link to={`/movie/${movie.id}`} className="genre-card">
      <img
        className="genre-card-image"
        src={`${import.meta.env.BASE_URL}${movie.posterUrl}`}
        alt=""
        loading="lazy"
      />
      <span className="genre-card-title">{movie.title}</span>
    </Link>
  )
}
