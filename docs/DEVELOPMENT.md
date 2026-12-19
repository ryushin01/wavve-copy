# 개발 가이드

wavve-copy를 로컬에서 설치·실행·검사하는 방법입니다. 코드 제로 접수 스크립트가 새 프로젝트 양식으로 만든 틀이므로, 명령이나 구성이 바뀌면 같은 PR에서 이 문서와 `AGENTS.md`를 함께 고칩니다.

## 기술 구성

| 영역 | 기술 |
|---|---|
| 프레임워크 | React 19 + Vite 8(React Compiler) |
| 언어 | TypeScript |
| 검사 | oxlint, `tsc -b`(typecheck) |
| 스타일 | Tailwind CSS 4(preflight 없이, 테마는 디자인 토큰을 이어 씀) |
| 상태·데이터 | TanStack Query, Zod(목 데이터 검증) |
| 서버·API | 없음(목 데이터) |
| 테스트 | Vitest + Testing Library(jsdom), Playwright + axe |
| 배포 | GitHub Pages |
- 패키지 매니저: pnpm(`package.json`의 `packageManager`), Node.js는 CI와 같은 LTS
- 구조는 [아키텍처](ARCHITECTURE.md)를 봅니다.

## 명령

| 목적 | 명령 |
|---|---|
| 설치 | `pnpm install` |
| 개발 서버 | `pnpm run dev` |
| 검사(lint) | `pnpm run lint` |
| 타입 검사 | `pnpm run typecheck` |
| 단위 시험 | `pnpm run test` |
| 빌드 | `pnpm run build` |
| E2E·접근성 | `pnpm run e2e`(빌드 후 `vite preview`로 띄워 돌림. 처음엔 `pnpm exec playwright install chromium`) |
| 검사 전체(CI와 같음) | `pnpm run lint && pnpm run typecheck && pnpm run test && pnpm run build` |
| 빌드 미리 보기 | `pnpm run preview` |

## 검사와 PR

- `.github/workflows/ci.yml`의 `check` 작업이 PR마다 `package.json`에 있는 스크립트(lint·typecheck·test·build 순서, 넷 다 있음)를 돌리고, `main` 보호의 필수 검사입니다. 문서만 바뀐 PR도 같은 작업이 돌아 병합이 막히지 않습니다.
- E2E(`pnpm run e2e`)는 아직 CI에 없어(워크플로는 보호 경로) 로컬에서 돌립니다. 화면을 바꾸면 PR 전에 관련 E2E를 돌립니다.
- 단위 시험은 `src/**/*.test.tsx`, E2E는 `e2e/*.spec.ts`에 두고, 요소는 역할·이름(`getByRole`)으로 찾습니다.
- PR을 올리기 전에 로컬에서 검사 전체를 돌려 통과를 확인합니다. 비공개 저장소는 GitHub Actions가 계정 한도 안에서만 돌므로, 돌지 않으면 같은 검사를 로컬에서 돌린 결과를 PR 본문에 적습니다.
- 비밀값은 `.env.example`에 이름만 적고, 실제 값은 커밋하지 않습니다.

## 인수인계

개발을 시작할 때 이 절을 먼저 읽고, 끝낼 때 갱신합니다(같은 PR). 지난 내용은 지우지 말고 맨 위에 새 항목을 더합니다.

| 날짜 | 이슈 | 한 것 | 남은 것·주의할 점 |
|---|---|---|---|
| 2026-12-19 | #32 | 1024px 이상 배너 꺾쇠(`.hero-chevron`)에 촘촘한 검은 외곽 그림자 세 겹을 겹쳐 그림과 상관없이 둘레 대비 3:1 이상(WCAG 1.4.11). `e2e/qa-home-reference.spec.ts`에 1024px 장면별 꺾쇠 둘레 대비 시험 | 꺾쇠 그림자를 약하게 바꾸면 4번째 장면(밝은 띠) 이전 꺾쇠가 먼저 3:1 아래로 떨어짐. 원 면은 넣지 않기로 함(대표 답) |
| 2026-12-19 | #32(디자인 QA 되돌림) | 이웃 장면 덮개(60%) 없앰, 배너 화살표를 SVG 꺾쇠 16×28·중심 x 22·1418로, 1024px 이상 글자 덮개를 배경색 30%까지로 낮춰 장면 아래 경계·모서리가 보이게. 이웃 장면의 페이드 애니메이션 뺌 | 잘리는 상자(`.hero-peek`)에 애니메이션을 걸면 전체 페이지 캡처(`fullPage`, 디자인 QA 도구)에서 그림이 빠지고 빈 면만 찍힘. 색 확인 시험은 `e2e/home-reference.spec.ts` AC2(전체 페이지 캡처 평균 색이 배경과 30 이상 차이) |
| 2026-12-19 | #32 | 홈 배너·첫 영화 줄을 레퍼런스대로(배너 장면 12px·사이 20px·면 없는 화살표·쪽 표시 24px, 줄 제목 24px `--font-size-2xl`, 카드 166px·모서리 12px, 목록 화면 끝까지, 배너→첫 줄 48px, 완료 편수 안내는 `sr-only`). E2E `e2e/home-reference.spec.ts` | 목록 오른쪽 이어짐은 `.genre-row-body`의 `margin-right: -var(--hero-peek)`와 펼친 격자의 `margin-right: var(--hero-peek)`가 짝. 줄 높이를 163±4에 맞추려고 `.genre-row-list` 위아래 안쪽 여백을 없앴으니(초점 외곽선은 그림 안쪽) 여백을 다시 넣으면 AC1 시험이 깨짐. 상세 빈 카드 자리(`.movie-related-placeholder`)는 아직 6px 모서리 |
| 2026-12-19 | #31 | 머리글·바닥글을 `widgets/site-header`·`site-footer`로 나눠 레퍼런스 구성으로(머리글 74px, 로고 옆 주 메뉴 홈·장르별·검색·찜, 오른쪽 끝 검색·내 찜 목록 아이콘, 768px 미만 두 줄 / 바닥글 링크·안내·저작 표기 305px). "장르별"(`/#genres`)은 홈 장르 줄 묶음으로 스크롤·초점(`subscribeNavigation`으로 같은 주소 재클릭도 처리). 보조 글자 토큰 `--color-text-subtle: #858585`. E2E `e2e/shell.spec.ts` | 주소에 해시가 있으면 화면 전환 때 `main` 초점을 건너뜀(목적지가 초점을 가져감). 주 메뉴 "검색"과 아이콘 "검색"이 같은 이름이라 시험은 `navigation "주 메뉴"` 안으로 좁혀 찾기. 768px 미만 머리글이 101px이라 배너 위치 시험은 머리글 아래 끝과 비교. jsdom용 `scrollIntoView` 빈 함수는 `src/test/setup.ts` |
| 2026-12-19 | #15 디자인 QA 되돌림 | 1024px 이상 상세 배경 영역에서 그림이 `::before` 그라데이션을 덮던 것을 고침(`.movie-hero { isolation: isolate }` + `.movie-hero-image { z-index: -1 }`), 겹침 순서 E2E 추가 | 배경 영역 안에 새 층을 넣을 때는 그림보다 위(z-index 0 이상)에 두기 |
| 2026-12-19 | #15 | 영화 상세 화면(`src/pages/movie`): 배경 영역·정보 줄·재생 링크·같은 장르 최대 6편, 상영 시간·같은 장르 도우미(`movie-detail.ts`), 카드를 `MovieCard`로 빼서 홈과 함께 씀. 단위 시험 `MoviePage.test.tsx`·E2E `e2e/movie-detail.spec.ts`(배치·재생·관련 이동·없는 영화·axe) | id만 바뀌는 이동은 `window.scrollTo(0, 0)`으로 맨 위로(jsdom은 없어 `src/test/setup.ts`에서 빈 함수로 대신함). 상세 배경 영역의 왼쪽 100px은 `--hero-peek`과 같은 값을 직접 씀(배너 값을 바꾸면 함께). 찜 버튼 자리는 재생 오른쪽(F8) |
| 2026-12-19 | #14 | 디자인 QA(68점) 되돌림 수정: 기획서 고침대로 줄 상자를 본문 폭 안(1440에서 x 100·폭 1240)으로, 카드를 16:9(176px/136px)로, 줄 머리에 편수·"더보기"(제자리 펼침), 화살표는 목록 양옆 겹침(마우스 올림·초점 때만 보임, `hover: none`이면 숨김), 보조 글자 `--color-text-muted`. E2E에 상자 위치·마우스 올림·더보기 시험 추가 | 끝 버튼(`aria-disabled`)은 `pointer-events: none`이라 E2E에서 클릭 대신 Enter로 누름. 모바일 E2E에서 화살표는 숨김이라 `includeHidden`으로 찾음. 넘치지 않는 줄의 빈 오른쪽은 목 데이터 한계(대표 결정, 범위 밖) |
| 2026-12-19 | #14 | 홈 장르별 가로 줄(`src/widgets/genre-rows`, 브라우저 기본 가로 스크롤 + 줄마다 이전·다음 버튼), 빈 목록 문구, 단위 시험(위젯·홈 상태)·E2E `e2e/genre-rows.spec.ts`(마우스·키보드·밀기·상세 이동·1440 배치·axe) | 버튼의 처음·끝 판단은 누른 순간의 DOM 위치로 함(상태는 scroll 이벤트 뒤에 바뀌어 바로 누르면 어긋남). 포스터 링크 이름이 배너 제목과 겹치므로 E2E에서 링크는 영역(`region`) 안으로 좁혀 찾음. 줄 왼쪽 맞춤 값 `--hero-peek`은 `.genre-rows`에도 같은 조건으로 둠(배너 값을 바꾸면 함께) |
| 2026-12-19 | #13 | 기획서 V2대로 배너 배치를 레퍼런스 hero로 바꿈: 화면 폭 전체 × 508px(`100vw` + 음수 여백, `.site-main`이 `overflow-x: clip`), 모서리 없음, 화살표 양옆·쪽 표시와 멈춤 아이콘 버튼 오른쪽 아래, 1024px 이상 이웃 장면. AC5 배치 E2E 추가(`e2e/hero-banner.spec.ts`) | 멈춤 버튼은 이제 아이콘이라 이름은 `aria-label`. `--color-stage` 토큰과 DESIGN_SYSTEM의 무대 설명은 쓰이지 않음(문서 정리 대상). 메뉴 높이·영화 줄·바닥글 차이는 다른 이슈 범위 |
| 2026-12-19 | #13 | QA 되돌림 수정: 768px 이상 배너 제목 크기 미디어 쿼리를 `.hero-title` 기본 규칙 뒤로 옮김(`src/index.css`), `e2e/qa-hero-banner.spec.ts` 26개 통과 | 같은 명시도의 반응형 규칙은 기본 규칙보다 뒤에 둠. 로컬 E2E는 떠 있는 미리보기 서버(4173)를 재사용하므로 CSS를 고친 뒤에는 그 서버를 끄고 다시 돌림 |
| 2026-12-19 | #13 | 홈 슬라이드 배너(`src/widgets/hero-banner`, 첫 `widgets` 레이어), 홈 `h1` 숨김·편수 안내 아래로, 단위 시험·E2E `e2e/hero-banner.spec.ts`(키보드·6초·상세 이동·동작 줄이기·axe) | jsdom에는 `matchMedia`가 없어 `src/test/setup.ts`에 기본 대역을 둠(시험에서 `vi.stubGlobal`로 덮음). 홈 `h1`은 숨김이라 E2E에서 `toBeVisible` 대신 `toBeAttached`. 배너 링크는 제목 글자에만 걸고 `::after`로 장면 전체를 덮음(이름 = 제목, axe label-content-name-mismatch 회피) |
| 2026-12-19 | #12 | 목 영화 22편(Zod 검증, `src/entities/movie`)·장르별 키 아트 SVG(`public/mock/`), History API 라우터(`src/shared/router`)·주소 표(`src/app/routes.ts`), 화면 틀(`src/App.tsx`)에 주 메뉴·화면별 `<title>`·전환 때 본문 초점, 다섯 화면 자리(`src/pages/`), E2E `e2e/routes.spec.ts` | 화면 안 링크는 `<a>` 대신 `Link`(`to`는 접두어 없는 앱 안 경로), 탭 제목은 `useDocumentTitle`. 그림·영상 주소는 `mock/…`이라 쓸 때 `import.meta.env.BASE_URL`을 앞에 붙임. `mock/videos/sample.mp4`는 아직 없음(재생 스토리에서 넣음) |
| 2026-12-19 | #11 | Tailwind CSS·TanStack Query·Zod·Vitest·Testing Library·Playwright·axe 설치, `typecheck`·`test`·`e2e` 스크립트, 첫 단위 시험·E2E(axe), 문서 명령 표 | Tailwind는 preflight 없이 토큰 유틸리티만(`bg-surface`·`text-text-muted`·`rounded-md` 등, 기본 색 묶음 없음). E2E는 CI에 없으니 로컬에서 돌림. 기존 `.container` 등 CSS 클래스는 그대로 둠 |
| 2026-12-19 | #10 | 디자인 B안 토큰(`src/index.css` CSS 변수)·기본 화면 틀(`src/App.tsx`)·`docs/DESIGN_SYSTEM.md`, Vite 뼈대 파일 지움 | 새 색·간격 값을 짓지 말고 토큰을 씀. 메뉴·하단 탭·무대 버튼은 라우팅 스토리에서. Tailwind를 넣을 때 이 CSS 변수를 테마로 이어 씀 |
| 2026-12-19 | #8 | 기본 문서 세트(README 새로 씀, SECURITY·ARCHITECTURE 추가, DEVELOPMENT·DEPLOYMENT의 실제와 다른 곳 고침) | 아직 없는 도구(Tailwind·TanStack Query·Vitest·Playwright)는 추가할 때 이 문서·ARCHITECTURE의 "MVP에서 추가 예정"을 지움 |
| 2026-12-19 | #6 | ROADMAP(v0.2.0 MVP 9개 항목)·파트별 WBS, 범위 밖 소제목에 "범위 밖"을 넣어 MVP로 읽히지 않게 함 | MVP 첫 항목 `(작업) 개발 기반 마무리`부터. CI에 E2E 단계 추가는 보호 경로라 지시서에 적힌 경우에만 |
| 2026-12-19 | 접수 | 저장소·뼈대·기본 문서 틀 | ROADMAP의 MVP부터 진행 |
