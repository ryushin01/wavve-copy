# wavve-copy

영화 전문 OTT 서비스

> 코드 제로 등록 폼의 새 프로젝트 양식으로 만든 문서입니다. 기획 단계에서 태공망이 다듬고, 바뀐 결정은 "결정" 절에 더합니다.

## 1. 서비스 개요
확인 안 됨(온보딩 문답에서 정합니다)

## 2. 저장소 구성
- 단일 저장소

## 3. 기술 스택
| 영역 | 기술 |
|---|---|
| 프레임워크 | React + Vite |
| 언어 | TypeScript |
| 스타일 | Tailwind CSS |
| 상태·데이터 | TanStack Query |
| 서버·API | 없음(목 데이터) |
| 테스트 | Vitest, Playwright + axe |
| 배포 | GitHub Pages |
- 패키지 매니저: pnpm

## 4. 주요 기능
- 슬라이드 배너
- 영화 목록
- 영화 상세
- 영상 플레이
- 영화 검색

## 5. 디자인 레퍼런스
https://www.wavve.com/

## 6. 백엔드와 외부 API
- 서버·데이터: 정하지 않음(목 데이터로 시작). 로그인·결제·저장처럼 서버가 있어야 하는 기능은 ROADMAP에 "서버 필요"로 따로 적고 온보딩 문답에서 대표에게 묻습니다.
- 외부 API: 없음
- API 키·토큰은 저장소·이슈·문서에 적지 않습니다. 코드는 환경 변수로 읽고, 실제 값은 대표가 배포처(Cloudflare·Vercel)나 GitHub Secrets에 직접 넣습니다. 필요한 변수 이름은 `.env.example`에 값 없이 적습니다.

## 명령
실제 스크립트는 `package.json`과 `docs/DEVELOPMENT.md`의 명령 표가 기준입니다.

| 목적 | 명령 |
|---|---|
| 설치 | `pnpm install` |
| 개발 서버 | `pnpm dev` |
| 검사 | `pnpm run lint` |
| 빌드 | `pnpm build` |

## 공통 규칙
- 답변·커밋·PR·문서·코드 주석은 한국어로 씁니다.
- GitHub Flow, Conventional Commits, SemVer, Keep a Changelog를 따릅니다.
- 기여자는 ryushin01만 남깁니다.
- 비용·비밀값 생성·디자인 결정·되돌리기 어려운 일은 진행 전에 대표에게 보고하고 결정을 받습니다.
- 결정과 문답은 docs/DECISIONS.md에 남기고, 핵심 결정은 아래 "결정" 절에 한 줄로 더합니다.

## 결정
