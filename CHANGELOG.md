# Changelog

이 프로젝트의 주요 변경을 적습니다. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/), 버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따릅니다.

## Unreleased

### 추가

- 개발 기반: Tailwind CSS 4(디자인 토큰을 테마로 이어 씀, preflight 없음), TanStack Query(`QueryClientProvider`), Zod, Vitest + Testing Library, Playwright + axe.
- 스크립트 `typecheck`·`test`·`e2e`와 첫 시험(기본 화면 틀 단위 시험, 첫 화면 E2E·axe 접근성 검사). CI는 `typecheck`·`test`도 돌림.
- 디자인 시스템 문서(`docs/DESIGN_SYSTEM.md`)와 디자인 토큰(`src/index.css`의 CSS 변수, 디자인 B안).
- 기본 화면 틀: 본문 바로가기, 머리글(서비스 이름), 첫 화면 무대(제목·안내 문구), 바닥글.
- 버전별 계획과 MVP 항목(`docs/ROADMAP.md`), 파트별 WBS(`docs/wbs/`).
- 기본 문서: 보안 정책(`SECURITY.md`), 아키텍처(`docs/ARCHITECTURE.md`).
- 디자인 기준 기획서(`docs/specs/10-design-foundation.md`): 토큰·기본 화면 틀의 화면별 설명, 수용 기준 AC1~AC5, 작업 지시서.
- 목 영화 데이터와 화면 틀 기획서(`docs/specs/12-mock-data-and-shell.md`): 데이터 필드·주소·화면별 설명, 수용 기준 AC1~AC4, 작업 지시서.

### 변경

- `index.html`의 언어를 `ko`로, 제목을 "wavve-copy — 영화 전문 OTT 데모"로 바꿈.
- `README.md`를 서비스 소개·주요 기능·실행 명령·배포 주소·문서 링크로 새로 씀.
- `docs/DEVELOPMENT.md`·`docs/DEPLOYMENT.md`를 실제 설정에 맞춤(아직 없는 도구는 "MVP에서 추가 예정", Pages와 관계없는 wrangler 명령 제거).

### 제거

- Vite 뼈대 화면과 그림(`src/App.css`, `src/assets/`, `public/icons.svg`).

## 0.1.0 - 2026-12-19

### 추가

- 저장소 시작: `AGENTS.md`·`CLAUDE.md`, 결정 기록(`docs/DECISIONS.md`)·WBS 목록, 개발 뼈대(`package.json`), CI(`check`)·Dependabot, 배포 워크플로(`deploy.yml`), 기본 문서(`CHANGELOG.md`·`docs/DEVELOPMENT.md`·`docs/DEPLOYMENT.md`), CodeRabbit 설정(한국어 리뷰).
