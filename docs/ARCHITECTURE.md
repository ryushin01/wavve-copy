# 아키텍처

wavve-copy의 구조입니다. "지금 구조"는 0.1.0 저장소에 실제로 있는 것이고, "계획 구조"는 0.2.0 MVP에서 만들 것입니다([ROADMAP](ROADMAP.md), [결정 기록](DECISIONS.md)). 계획이 코드로 들어가면 같은 PR에서 이 문서를 고칩니다.

## 지금 구조(0.1.0)

| 영역 | 내용 |
|---|---|
| 화면 | React 19, Vite 8. 기본 화면 틀(`src/App.tsx`)과 디자인 토큰(`src/index.css`의 CSS 변수, [디자인 시스템](DESIGN_SYSTEM.md)) |
| 언어 | TypeScript(`tsconfig.app.json`·`tsconfig.node.json`) |
| 컴파일 | `@vitejs/plugin-react` + `babel-plugin-react-compiler`(React Compiler) |
| 스타일 | Tailwind CSS 4(`@tailwindcss/vite`). preflight 없이 테마·유틸리티만 쓰고, 테마는 `src/index.css`의 디자인 토큰을 이어 씀 |
| 검사 | oxlint(`.oxlintrc.json`), `tsc -b` 타입 검사(`typecheck`) |
| 시험 | Vitest + Testing Library(jsdom, `src/**/*.test.tsx`), Playwright + axe(`e2e/`, 데스크톱·모바일) |
| 화면 주소 | 새 패키지 없이 History API로 만든 작은 라우터(`src/shared/router`). 주소 표는 `src/app/routes.ts`(`/`·`/movie/:id`·`/watch/:id`·`/search`·`/wishlist`, 그 밖은 "페이지를 찾을 수 없음"). 배포 접두어(`BASE_URL`)를 떼고 비교하며, 화면이 바뀌면 탭 제목을 바꾸고 본문에 초점을 옮김 |
| 데이터 | TanStack Query(`src/main.tsx`의 `QueryClientProvider`). 가상 영화 22편 목 데이터(`src/entities/movie/data/movies.json`)를 Zod 스키마(`model.ts`)로 검증해 조회 함수(`getMovies`·`getMovie`)와 Query 훅(`useMovies`·`useMovie`)으로 읽음. 장르별 자체 키 아트 SVG는 `public/mock/` |
| 배포 | GitHub Pages(`.github/workflows/deploy.yml`), `vite.config.ts`의 `base`는 `BASE_PATH` 환경 변수(배포 때 `/wavve-copy/`) |
| CI | `.github/workflows/ci.yml`의 `check`(lint·typecheck·test·build 가운데 `package.json`에 있는 스크립트만 실행) |

```
src/
  main.tsx    # 진입점(TanStack Query 클라이언트)
  App.tsx     # 화면 틀(본문 바로가기·머리글 메뉴·본문·바닥글), app 레이어로 봄
  app/        # 주소 표(routes.ts)
  pages/      # home·movie·watch·search·wishlist·not-found 화면(홈은 배너·장르 줄, 나머지는 자리만)
  widgets/hero-banner/ # 홈 슬라이드 배너(자동 넘김 6초·멈춤·동작 줄이기 존중)
  widgets/genre-rows/  # 홈 장르별 가로 줄(포스터 링크·이전·다음 버튼, 가로 스크롤). 묶음 id="genres"(머리글 "장르별" 목적지)
  widgets/site-header/ # 머리글(글자 로고·주 메뉴 홈·장르별·검색·찜·검색/내 찜 목록 아이콘 링크)
  widgets/site-footer/ # 바닥글(링크 묶음·서비스 안내·저작 표기)
  entities/movie/ # 영화 Zod 스키마·조회 함수·Query 훅·목 데이터(data/movies.json)
  shared/router/  # History API 라우터(Link·usePathname·useDocumentTitle·subscribeNavigation)
  index.css   # Tailwind 불러오기, 디자인 토큰(:root CSS 변수)과 틀 스타일
  test/setup.ts # Vitest 준비(jest-dom 매처)
e2e/          # Playwright E2E·axe 검사
public/       # 파비콘, mock/(장르별 포스터·배너 SVG) 등 그대로 복사되는 파일
```

레이어는 `app` → `pages` → `widgets` → `entities` → `shared` 순서로만 불러옵니다(아래 레이어가 위 레이어를 불러오지 않음).

## 계획 구조(0.2.0 MVP)

### 기술

- 스타일: Tailwind CSS
- 데이터: 저장소 안 목 데이터(JSON)를 TanStack Query로 읽음. 서버·외부 API 없음.
- 재생: 목 데이터 mp4를 기본 `video` 요소로 재생(재생·일시정지·탐색·음량·전체 화면). HLS·화질 선택은 뒤로 미룸.
- 브라우저 저장: 찜·이어보기를 localStorage에 저장(기기 간 동기화는 "서버 필요"로 범위 밖).
- 테스트: Vitest(단위·컴포넌트), Playwright + axe(화면 흐름·접근성)

### 폴더(FSD)

```
src/
  app/        # 앱 진입, 라우팅, QueryClient 등 전역 설정
  pages/      # 홈, 상세(배경 영역 + 같은 장르 목록, 카드는 widgets/genre-rows의 MovieCard), 재생, 검색, 찜
  widgets/    # 슬라이드 배너, 영화 줄 같은 화면 조각
  features/   # 찜하기, 이어보기 저장, 검색 같은 사용자 동작
  entities/   # 영화(movie) 타입·조회
  shared/     # 공통 UI, 유틸, 목 데이터
```

레이어 이름과 경계는 MVP의 "개발 기반 마무리" 작업에서 확정합니다.

### 데이터 흐름

1. 화면이 `entities/movie`의 조회 함수를 TanStack Query로 부릅니다.
2. 조회 함수는 목 데이터(JSON)를 읽어 돌려줍니다. 나중에 서버가 생기면 이 함수만 API 호출로 바꿉니다.
3. 찜·이어보기는 `features`에서 localStorage를 읽고 씁니다.

## 범위

- 화면 폭 360px~1440px 이상 반응형. TV·앱 화면은 범위 밖.
- 로그인·결제·관리자 기능은 서버가 필요하므로 범위 밖(ROADMAP "범위 밖: 서버 필요").
