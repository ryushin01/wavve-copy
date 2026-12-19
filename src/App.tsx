// 기본 화면 틀: 본문 바로가기 → 머리글 → 본문(첫 화면 무대) → 바닥글
function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        본문 바로가기
      </a>
      <header className="site-header">
        <div className="container">
          {/* 배포 경로(/wavve-copy/)를 포함한 홈 주소. 메뉴 링크는 라우팅이 생기는 다음 스토리에서 더함(정4) */}
          <a className="site-name" href={import.meta.env.BASE_URL}>
            wavve-copy
          </a>
        </div>
      </header>
      {/* tabIndex -1: 바로가기 링크로 이동했을 때 본문이 초점을 받게 함 */}
      <main id="main" tabIndex={-1} className="site-main">
        <div className="container">
          <section className="stage" aria-labelledby="stage-title">
            <h1 id="stage-title" className="stage-title">
              영화 전문 OTT
            </h1>
            <p className="stage-lead">
              배너·영화 목록·검색·재생 화면을 준비하고 있습니다.
            </p>
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>wavve-copy는 학습용 데모이며 실제 서비스가 아닙니다.</p>
        </div>
      </footer>
    </>
  )
}

export default App
