// 영화 엔티티의 공개 범위: 화면(pages)은 이 파일로만 불러옴
export { getMovie, getMovies } from './api'
export { GENRES, RATING_LABELS, movieSchema, moviesSchema } from './model'
export type { Genre, Movie } from './model'
export { useMovie, useMovies } from './queries'
