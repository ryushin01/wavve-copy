# 개발 가이드

wavve-copy를 로컬에서 설치·실행·검사하는 방법입니다. 코드 제로 접수 스크립트가 새 프로젝트 양식으로 만든 틀이므로, 명령이나 구성이 바뀌면 같은 PR에서 이 문서와 `AGENTS.md`를 함께 고칩니다.

## 기술 구성

| 영역 | 기술 |
|---|---|
| 프레임워크 | React 19 + Vite 8(React Compiler) |
| 언어 | TypeScript |
| 검사 | oxlint, 빌드 때 `tsc -b` |
| 스타일 | Tailwind CSS(MVP에서 추가 예정) |
| 상태·데이터 | TanStack Query(MVP에서 추가 예정) |
| 서버·API | 없음(목 데이터) |
| 테스트 | Vitest, Playwright + axe(MVP에서 추가 예정) |
| 배포 | GitHub Pages |
- 패키지 매니저: pnpm(`package.json`의 `packageManager`), Node.js는 CI와 같은 LTS
- 구조는 [아키텍처](ARCHITECTURE.md)를 봅니다.

## 명령

| 목적 | 명령 |
|---|---|
| 설치 | `pnpm install` |
| 개발 서버 | `pnpm run dev` |
| 검사(lint) | `pnpm run lint` |
| 빌드 | `pnpm run build` |
| 검사 전체(CI와 같음) | `pnpm run lint && pnpm run build` |
| 빌드 미리 보기 | `pnpm run preview` |

## 검사와 PR

- `.github/workflows/ci.yml`의 `check` 작업이 PR마다 `package.json`에 있는 스크립트(lint·typecheck·test·build 순서, 지금은 `lint`·`build`만 있음)를 돌리고, `main` 보호의 필수 검사입니다. 문서만 바뀐 PR도 같은 작업이 돌아 병합이 막히지 않습니다.
- PR을 올리기 전에 로컬에서 검사 전체를 돌려 통과를 확인합니다. 비공개 저장소는 GitHub Actions가 계정 한도 안에서만 돌므로, 돌지 않으면 같은 검사를 로컬에서 돌린 결과를 PR 본문에 적습니다.
- 비밀값은 `.env.example`에 이름만 적고, 실제 값은 커밋하지 않습니다.

## 인수인계

개발을 시작할 때 이 절을 먼저 읽고, 끝낼 때 갱신합니다(같은 PR). 지난 내용은 지우지 말고 맨 위에 새 항목을 더합니다.

| 날짜 | 이슈 | 한 것 | 남은 것·주의할 점 |
|---|---|---|---|
| 2026-12-19 | #10 | 디자인 B안 토큰(`src/index.css` CSS 변수)·기본 화면 틀(`src/App.tsx`)·`docs/DESIGN_SYSTEM.md`, Vite 뼈대 파일 지움 | 새 색·간격 값을 짓지 말고 토큰을 씀. 메뉴·하단 탭·무대 버튼은 라우팅 스토리에서. Tailwind를 넣을 때 이 CSS 변수를 테마로 이어 씀 |
| 2026-12-19 | #8 | 기본 문서 세트(README 새로 씀, SECURITY·ARCHITECTURE 추가, DEVELOPMENT·DEPLOYMENT의 실제와 다른 곳 고침) | 아직 없는 도구(Tailwind·TanStack Query·Vitest·Playwright)는 추가할 때 이 문서·ARCHITECTURE의 "MVP에서 추가 예정"을 지움 |
| 2026-12-19 | #6 | ROADMAP(v0.2.0 MVP 9개 항목)·파트별 WBS, 범위 밖 소제목에 "범위 밖"을 넣어 MVP로 읽히지 않게 함 | MVP 첫 항목 `(작업) 개발 기반 마무리`부터. CI에 E2E 단계 추가는 보호 경로라 지시서에 적힌 경우에만 |
| 2026-12-19 | 접수 | 저장소·뼈대·기본 문서 틀 | ROADMAP의 MVP부터 진행 |
