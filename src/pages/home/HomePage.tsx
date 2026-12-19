import { useMovies } from '../../entities/movie'
import { useDocumentTitle } from '../../shared/router'
import { GenreRows, GenreRowsPlaceholder } from '../../widgets/genre-rows'
import { HeroBanner } from '../../widgets/hero-banner'

// 배너에 싣는 추천 영화 최대 편수(기획서 정1)
const MAX_FEATURED = 5

// 홈: 맨 위 추천 영화 배너, 그 아래 편수 안내와 장르별 가로 줄
export function HomePage() {
  const { data, isPending, isError } = useMovies()
  useDocumentTitle('wavve-copy — 영화 전문 OTT 데모')

  // 읽는 중·오류·완료 모두 같은 안내 칸(role=status)에 글자로 보여 낭독기가 바뀐 내용을 읽음
  let message = '영화 목록을 불러오는 중입니다.'
  if (isError) message = '영화 목록을 불러오지 못했습니다.'
  else if (!isPending)
    // 0편이면 빈 목록 안내(기획서 #14 정10)
    message =
      data.length === 0 ? '보여 드릴 영화가 없습니다.' : `영화 ${data.length}편을 준비했습니다.`

  const hasMovies = !isPending && !isError && data.length > 0
  const featured = data?.filter((movie) => movie.featured).slice(0, MAX_FEATURED) ?? []

  return (
    <>
      {/* 화면마다 h1 하나: 배너가 맨 위를 차지하므로 낭독기용으로만 둠(정8) */}
      <h1 className="sr-only">영화 전문 OTT</h1>
      {/* 읽는 중엔 배너 자리를 빈 면으로 잡아 화면이 밀리지 않게 함. 오류·추천 0편이면 그리지 않음 */}
      {isPending ? (
        <div className="hero-placeholder" aria-hidden="true" />
      ) : featured.length > 0 ? (
        <HeroBanner movies={featured} />
      ) : null}
      {/* 완료 안내는 낭독기에만(레퍼런스처럼 배너와 첫 줄 사이에 글자 없음, #32 정11). 읽는 중·오류·0편은 보임 */}
      <p className={hasMovies ? 'page-lead home-status sr-only' : 'page-lead home-status'} role="status">
        {message}
      </p>
      {/* 읽는 중엔 빈 줄 자리, 오류·0편이면 줄을 그리지 않음(기획서 #14 6.3) */}
      {isPending ? <GenreRowsPlaceholder /> : null}
      {hasMovies ? <GenreRows movies={data} /> : null}
    </>
  )
}
