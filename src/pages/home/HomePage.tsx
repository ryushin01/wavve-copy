import { useMovies } from '../../entities/movie'
import { useDocumentTitle } from '../../shared/router'

// 홈: 첫 화면 무대는 그대로 두고, 안내 문단으로 목 데이터가 읽혔는지 보여 줌(배너·영화 줄은 뒤 스토리)
export function HomePage() {
  const { data, isPending, isError } = useMovies()
  useDocumentTitle('wavve-copy — 영화 전문 OTT 데모')

  // 읽는 중·오류·완료 모두 같은 안내 칸(role=status)에 글자로 보여 낭독기가 바뀐 내용을 읽음
  let message = '영화 목록을 불러오는 중입니다.'
  if (isError) message = '영화 목록을 불러오지 못했습니다.'
  else if (!isPending) message = `영화 ${data.length}편을 준비했습니다.`

  return (
    <section className="stage" aria-labelledby="stage-title">
      <h1 id="stage-title" className="stage-title">
        영화 전문 OTT
      </h1>
      <p className="stage-lead" role="status">
        {message}
      </p>
    </section>
  )
}
