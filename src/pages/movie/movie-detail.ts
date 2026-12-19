import type { Movie } from '../../entities/movie'

// 같은 장르 목록 최대 편수(기획서 정9: 1440 본문 폭에 카드 6장이 한 줄)
const RELATED_LIMIT = 6

// 분을 "1시간 52분"처럼 바꿈. 60분 미만은 "45분", 딱 떨어지면 "2시간"(기획서 정5)
export function formatRuntime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest}분`
  if (rest === 0) return `${hours}시간`
  return `${hours}시간 ${rest}분`
}

// 장르가 하나라도 겹치는 다른 영화를 겹치는 수가 많은 순으로(같으면 원래 순서, toSorted는 안정 정렬) 최대 6편(정9)
export function pickRelated(movie: Movie, movies: Movie[]) {
  return movies
    .flatMap((other) => {
      if (other.id === movie.id) return []
      const overlap = other.genres.filter((genre) => movie.genres.includes(genre)).length
      return overlap > 0 ? [{ other, overlap }] : []
    })
    .toSorted((a, b) => b.overlap - a.overlap)
    .slice(0, RELATED_LIMIT)
    .map(({ other }) => other)
}
