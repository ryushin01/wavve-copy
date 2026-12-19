import rawMovies from './data/movies.json'
import { moviesSchema, type Movie } from './model'

// 목 데이터 조회 함수. 서버가 생기면 이 두 함수만 API 호출로 바꿈(ARCHITECTURE 데이터 흐름)
// 스키마에 어긋나면 parse가 오류를 던져 화면의 오류 상태가 보임
export async function getMovies(): Promise<Movie[]> {
  return moviesSchema.parse(rawMovies)
}

// 없는 id는 오류가 아니라 null(화면에서 "작품을 찾을 수 없습니다"로 보임)
export async function getMovie(id: string): Promise<Movie | null> {
  const movies = await getMovies()
  return movies.find((movie) => movie.id === id) ?? null
}
