# Changelog

이 프로젝트의 주요 변경을 적습니다. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/), 버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따릅니다.

## Unreleased

## 0.4.0 - 2026-12-19

### 추가

- 보조 글자 색 토큰 `--color-text-subtle: #858585`(레퍼런스 `#717171` 계열, 배경 위 5.30:1·surface 위 4.75:1): 장르 줄 편수, 홈 편수 안내, 1024px 미만 상세 정보 줄, 바닥글 안내·저작 표기에 씀.
- 머리글 오른쪽 끝 아이콘 링크 "검색"(`/search`)·"내 찜 목록"(`/wishlist`), 주 메뉴 "장르별"(`/#genres`: 홈 장르 줄 묶음으로 스크롤·초점, 동작 줄이기면 바로 이동).
- 머리글·바닥글·보조 글자 색 기획서(`docs/specs/31-shell-header-footer.md`)와 E2E `e2e/shell.spec.ts`(배치·장르별 이동·색·390 폭 axe).

### 변경

- 머리글을 레퍼런스 구성으로: 높이 74px(`--header-height` 72px → 74px), 화면 폭 전체(1440에서 로고 x 100, 아이콘 끝 x 1340), 로고 바로 옆에 주 메뉴 홈·장르별·검색·찜. 768px 미만은 로고·아이콘 윗줄과 메뉴 아랫줄 두 줄.
- 바닥글을 화면 폭 전체 왼쪽 정렬로: 링크 묶음(홈·장르별·검색·찜·소스 코드(GitHub)) → 서비스 안내 두 줄 → 저작 표기, 1024px 이상 최소 높이 305px.
- 머리글·바닥글을 `widgets/site-header`·`widgets/site-footer`로 나눔.

## 0.3.0 - 2026-12-19

### 추가

- 영화 상세 화면(`/movie/:id`, `src/pages/movie`): 머리글 바로 아래 배경 키 아트(1024px 이상 화면 폭 × 508px에 왼쪽·아래 배경색 그라데이션, 미만은 그림 16:9 아래에 글자) 위에 제목(`h1`)·정보 줄("연도 · 관람 등급 · N시간 M분 · 장르")·줄거리·"재생" 링크(`/watch/<id>`). 아래에 "같은 장르의 다른 영화" 최대 6편(겹치는 장르 수가 많은 순, 자기 자신 제외, 줄바꿈 격자). 읽는 중 빈 면·목록 실패·0편 안내, 다른 영화로 가면 맨 위부터.
- 영화 상세 화면 기획서(`docs/specs/15-movie-detail.md`): 화면별 설명, 레퍼런스 대비표, 수용 기준 AC1~AC4, 작업 지시서.

### 변경

- 홈 장르 줄 카드를 `MovieCard`로 빼서 `widgets/genre-rows` 공개 범위로 내보냄(홈 모습·동작은 그대로, 상세가 함께 씀).

## 0.2.0 - 2026-12-19

### 추가

- 홈 장르별 영화 줄(`src/widgets/genre-rows`): 배너·편수 안내 아래에 장르(`GENRES` 순서, 0편 장르 제외)마다 가로형 16:9 카드와 제목 줄. 줄 상자는 본문 폭 안(1440에서 x 100·폭 1240)이고, 넘치는 줄만 오른쪽 끝 카드가 상자 끝에서 잘려 보임. 줄 머리에 장르 이름·편수와 "더보기"(그 자리에서 격자로 펼침·접기). 손가락·트랙패드 밀기, 목록 양옆 "<장르> 이전·다음 영화" 화살표(마우스를 올리거나 초점이 있을 때만 보임, 끝이면 `aria-disabled`, 마우스 없는 기기는 숨김, 동작 줄이기면 즉시 이동), Tab으로 카드를 옮기면 줄이 따라 넘어감. 카드를 누르면 상세(`/movie/<id>`)로 이동. 편수·더보기·카드 제목은 `--color-text-muted`. 읽는 중엔 빈 줄 자리.
- 홈 슬라이드 배너(`src/widgets/hero-banner`): 추천 영화(`featured`, 최대 5편)를 6초마다 넘기고, 이전·다음·멈춤 버튼으로 키보드 조작. 배너를 누르면 상세(`/movie/<id>`)로 이동, 동작 줄이기 설정이면 멈춘 채 시작하고 페이드 효과도 끔. 초점·마우스가 안에 있으면 잠깐 멈춤. 배치는 레퍼런스 hero처럼 머리글 바로 아래 화면 폭 전체 × 508px(모서리 없음)이고, 화살표는 배너 양옆, 쪽 표시·멈춤 아이콘 버튼은 배너 안 오른쪽 아래, 1024px 이상에서는 양옆에 이웃 장면이 보임. 제목 밑줄 없음. 768px 이상에서는 배너 제목이 무대 제목 크기(`--font-size-display`)로 커짐.
- 목 영화 데이터: 가상 영화 22편을 Zod 스키마로 검증해 읽는 조회 함수·TanStack Query 훅, 장르별 자체 키 아트(포스터·배너 SVG).
- 화면 주소: 홈(`/`)·상세(`/movie/:id`)·재생(`/watch/:id`)·검색(`/search`)·찜(`/wishlist`)과 "페이지를 찾을 수 없음"·"작품을 찾을 수 없음" 안내. 새 패키지 없이 History API로 이동하고, 화면마다 다른 탭 제목과 전환 때 본문 초점 이동.
- 머리글 주 메뉴(홈·검색·찜, 지금 화면은 굵게 + 밑줄과 `aria-current`).
- 개발 기반: Tailwind CSS 4(디자인 토큰을 테마로 이어 씀, preflight 없음), TanStack Query(`QueryClientProvider`), Zod, Vitest + Testing Library, Playwright + axe.
- 스크립트 `typecheck`·`test`·`e2e`와 첫 시험(기본 화면 틀 단위 시험, 첫 화면 E2E·axe 접근성 검사). CI는 `typecheck`·`test`도 돌림.
- 디자인 시스템 문서(`docs/DESIGN_SYSTEM.md`)와 디자인 토큰(`src/index.css`의 CSS 변수, 디자인 B안).
- 기본 화면 틀: 본문 바로가기, 머리글(서비스 이름), 첫 화면 무대(제목·안내 문구), 바닥글.
- 버전별 계획과 MVP 항목(`docs/ROADMAP.md`), 파트별 WBS(`docs/wbs/`).
- 기본 문서: 보안 정책(`SECURITY.md`), 아키텍처(`docs/ARCHITECTURE.md`).
- 디자인 기준 기획서(`docs/specs/10-design-foundation.md`): 토큰·기본 화면 틀의 화면별 설명, 수용 기준 AC1~AC5, 작업 지시서.
- 홈 영화 목록 기획서(`docs/specs/14-home-movie-rows.md`): 장르별 가로 줄의 화면별 설명, 레퍼런스 대비표, 수용 기준 AC1~AC4, 작업 지시서.
- 목 영화 데이터와 화면 틀 기획서(`docs/specs/12-mock-data-and-shell.md`): 데이터 필드·주소·화면별 설명, 수용 기준 AC1~AC4, 작업 지시서.
- 홈 슬라이드 배너 기획서(`docs/specs/13-home-hero-banner.md`): 자동 넘김 6초·멈춤 버튼·동작 줄이기 규칙, 화면별 설명, 수용 기준 AC1~AC5(V2: 레퍼런스 hero 배치), 작업 지시서.

### 변경

- 홈 편수 안내에 빈 목록 문구("보여 드릴 영화가 없습니다.")를 더함. 배너 E2E의 링크 조회를 배너 안으로 좁힘(같은 제목의 포스터 링크가 생김).
- 홈의 첫 화면 무대(`.stage`)를 슬라이드 배너로 바꾸고, `h1`은 화면에서 숨김(낭독기용), 편수 안내는 배너 아래로 옮김.
- 화면 틀(`src/App.tsx`)에 주 메뉴·화면 전환을 넣고, 홈 안내 문구를 조회한 영화 편수("영화 N편을 준비했습니다.")로 바꿈.
- `index.html`의 언어를 `ko`로, 제목을 "wavve-copy — 영화 전문 OTT 데모"로 바꿈.
- `README.md`를 서비스 소개·주요 기능·실행 명령·배포 주소·문서 링크로 새로 씀.
- `docs/DEVELOPMENT.md`·`docs/DEPLOYMENT.md`를 실제 설정에 맞춤(아직 없는 도구는 "MVP에서 추가 예정", Pages와 관계없는 wrangler 명령 제거).

### 제거

- Vite 뼈대 화면과 그림(`src/App.css`, `src/assets/`, `public/icons.svg`).

## 0.1.0 - 2026-12-19

### 추가

- 저장소 시작: `AGENTS.md`·`CLAUDE.md`, 결정 기록(`docs/DECISIONS.md`)·WBS 목록, 개발 뼈대(`package.json`), CI(`check`)·Dependabot, 배포 워크플로(`deploy.yml`), 기본 문서(`CHANGELOG.md`·`docs/DEVELOPMENT.md`·`docs/DEPLOYMENT.md`), CodeRabbit 설정(한국어 리뷰).
