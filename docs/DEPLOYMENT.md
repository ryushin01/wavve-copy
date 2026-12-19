# 배포 가이드

wavve-copy의 배포 방법입니다. 코드 제로 접수 스크립트가 새 프로젝트 양식으로 만든 틀이므로, 배포 연결을 마치면 실제 설정에 맞게 고칩니다.

## 배포처와 주소

| 배포처 | 주소 꼴 |
|---|---|
| GitHub Pages(기본) | `https://ryushin01.github.io/wavve-copy/` |

- 사용자 지정 도메인은 대표가 정합니다(`ryushin0.co.kr` DNS는 Cloudflare에 있음).

## 배포 흐름

- GitHub Pages: `main`에 병합하면 `.github/workflows/deploy.yml`(공식 `actions/upload-pages-artifact`·`actions/deploy-pages`)이 `BASE_PATH=/wavve-copy/`로 빌드해 올립니다. `vite.config.ts`의 `base`는 이 값을 받고, 로컬 개발은 `/` 그대로입니다.
- 새로 고침 404를 막으려고 빌드 뒤 `dist/index.html`을 `dist/404.html`로 복사합니다.
- 저장소의 Pages는 접수 스크립트가 GitHub Actions 배포로 켰습니다.
- 온보딩 이슈와 MVP 하위 이슈는 MVP 완료 전까지는 정기 배포를 기다리지 않고 바로 배포합니다. MVP가 끝난 뒤의 일반 이슈는 매일 오전 10시에 모아서, 긴급 우선순위만 바로 배포합니다.

## 배포 뒤 확인과 되돌리기

- 운영 배포가 병합 커밋인지(`gh run list -w deploy.yml` 또는 `bunx wrangler deployments list`), 운영 주소가 200인지 확인합니다.
- 운영 주소가 응답하지 않거나 화면이 깨지면 문제 커밋을 되돌리는 PR을 병합해 앞 버전으로 다시 배포한 뒤 원인을 고칩니다.
