import { useDocumentTitle } from '../../shared/router'

// 찜 목록 자리(localStorage 읽기는 F8)
export function WishlistPage() {
  useDocumentTitle('찜 목록 — wavve-copy')

  return (
    <>
      <h1 className="page-title">찜 목록</h1>
      <p className="page-lead">찜한 영화가 여기에 보입니다.</p>
    </>
  )
}
