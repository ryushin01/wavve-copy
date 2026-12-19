# wavve-copy

영화만 다루는 OTT 웹 데모입니다. 로그인 없이 슬라이드 배너·영화 목록·상세·검색·재생을 둘러볼 수 있고, 찜과 이어보기는 브라우저(localStorage)에 저장합니다. 데스크톱과 모바일 브라우저(360px~1440px 이상)를 대상으로 합니다.

- 배포 주소: https://ryushin01.github.io/wavve-copy/
- 디자인 레퍼런스: https://www.wavve.com/ (무엇을 가져오고 바꿀지는 디자인 스토리에서 정합니다)
- 현재 버전: 0.1.0(저장소 시작). 화면은 0.2.0 MVP에서 만듭니다([ROADMAP](docs/ROADMAP.md)).

## 주요 기능(0.2.0 MVP 계획)

| 기능 | 내용 |
|---|---|
| 슬라이드 배너 | 홈 위쪽에서 추천 영화를 넘겨 봄 |
| 영화 목록 | 홈에서 주제별 영화 줄을 둘러봄 |
| 영화 상세 | 줄거리·출연·재생 버튼 |
| 영상 재생 | 목 데이터 mp4를 기본 `video` 요소로 재생(재생·일시정지·탐색·음량·전체 화면) |
| 영화 검색 | 제목으로 찾기 |
| 찜·이어보기 | 브라우저 저장소(localStorage)에 저장 |

로그인·결제처럼 서버가 있어야 하는 기능은 넣지 않고 ROADMAP의 "범위 밖: 서버 필요"에 적었습니다. 데이터는 저장소 안 목 데이터이고 외부 API는 쓰지 않습니다.

## 실행

Node.js LTS와 pnpm(`package.json`의 `packageManager` 버전)이 필요합니다.

| 목적 | 명령 |
|---|---|
| 설치 | `pnpm install` |
| 개발 서버 | `pnpm run dev` |
| 검사(lint) | `pnpm run lint` |
| 타입 검사 | `pnpm run typecheck` |
| 단위 시험(Vitest) | `pnpm run test` |
| 빌드 | `pnpm run build` |
| E2E·접근성(Playwright + axe) | `pnpm run e2e` |
| 검사 전체(CI와 같음) | `pnpm run lint && pnpm run typecheck && pnpm run test && pnpm run build` |
| 빌드 미리 보기 | `pnpm run preview` |

## 기술 구성

React 19 + Vite 8 + TypeScript(React Compiler), 스타일은 Tailwind CSS, 데이터는 TanStack Query와 Zod(목 데이터 검증), 검사는 oxlint, 시험은 Vitest + Testing Library와 Playwright + axe, 배포는 GitHub Pages입니다. 자세한 구조는 [아키텍처](docs/ARCHITECTURE.md)를 봅니다.

## 문서

- [개발 가이드](docs/DEVELOPMENT.md) · [배포 가이드](docs/DEPLOYMENT.md) · [아키텍처](docs/ARCHITECTURE.md)
- [ROADMAP](docs/ROADMAP.md) · [결정 기록](docs/DECISIONS.md) · [파트별 WBS](docs/wbs/README.md)
- [변경 기록](CHANGELOG.md) · [보안 정책](SECURITY.md) · [에이전트 규칙](AGENTS.md)
