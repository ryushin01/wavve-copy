import { useQuery } from '@tanstack/react-query'
import { getMovie, getMovies } from './api'

// 화면은 조회 함수를 직접 부르지 않고 이 훅으로 읽음(캐시·로딩·오류 상태를 Query가 맡음)
export function useMovies() {
  return useQuery({ queryKey: ['movies'], queryFn: getMovies })
}

export function useMovie(id: string) {
  return useQuery({ queryKey: ['movies', id], queryFn: () => getMovie(id) })
}
