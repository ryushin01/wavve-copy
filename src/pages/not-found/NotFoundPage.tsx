import { Link, useDocumentTitle } from '../../shared/router'

const COPY = {
  page: { heading: '페이지를 찾을 수 없습니다', title: '페이지를 찾을 수 없음' },
  movie: { heading: '작품을 찾을 수 없습니다', title: '작품을 찾을 수 없음' },
} as const

// 없는 주소(page)·없는 영화(movie) 안내. 상세 스토리(F5)도 movie 쪽을 이어 씀
export function NotFoundPage({ kind }: { kind: keyof typeof COPY }) {
  const copy = COPY[kind]
  useDocumentTitle(`${copy.title} — wavve-copy`)

  return (
    <>
      <h1 className="page-title">{copy.heading}</h1>
      <p className="page-lead">
        주소를 다시 확인해 주세요. <Link to="/">홈으로 가기</Link>
      </p>
    </>
  )
}
