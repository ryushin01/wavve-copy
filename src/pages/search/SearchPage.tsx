import { useDocumentTitle } from '../../shared/router'

// 검색 자리(검색창·?q= 처리는 F7)
export function SearchPage() {
  useDocumentTitle('검색 — wavve-copy')

  return (
    <>
      <h1 className="page-title">검색</h1>
      <p className="page-lead">검색 기능은 준비 중입니다.</p>
    </>
  )
}
