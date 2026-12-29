[English](./releasing.md)

# 릴리스

![릴리스 파이프라인](./images/releasing-pipeline-ko.svg)

## Lockstep 버전 관리

6개 패키지(`core`, `react`, `vue`, `svelte`, `wc`, `3d`)는 하나의 버전으로 함께 릴리스합니다. 내부 의존성은 `workspace:*`를 사용하며 pnpm이 패킹할 때 실제 버전으로 바꿉니다.

## 체크리스트

1. 6개 `packages/*/package.json`의 `version`을 같은 값으로 설정합니다.
2. `CHANGELOG.md`와 `CHANGELOG.ko.md`에 `## <version>` 제목을 추가합니다.
3. 로컬에서 검증합니다.

   ```sh
   pnpm install --frozen-lockfile
   pnpm lint
   pnpm typecheck
   pnpm test:coverage
   pnpm build
   node scripts/smoke-dist.mjs
   pnpm check:release
   pnpm check:packages
   ```

4. `main`에 병합하고 CI를 기다립니다. 릴리스 워크플로는 lint, 타입 검사, 테스트를 실행하지 **않습니다**.
5. 병합된 커밋에 태그를 만들고 푸시합니다.

   ```sh
   git tag v<version>
   git push origin v<version>
   ```

## check:release

[check-release.mjs](../scripts/check-release.mjs)는 다음 경우 실패합니다.

- 6개 패키지 버전이 서로 다릅니다.
- 두 changelog 중 하나에 해당 버전 제목이 없습니다(`## 1.2.3`, `## v1.2.3`, `## [1.2.3]` 허용).
- 태그 빌드에서 태그가 `v<version>`이 아닙니다.

## check:packages

먼저 `pnpm build`를 실행합니다. [check-packages.mjs](../scripts/check-packages.mjs)는 패키지마다 `pnpm pack`을 실행해 tarball을 검사합니다.

- `publint --strict`
- `attw --profile esm-only`(`styles.css`, `dental-arch.glb` 제외)
- `package.json`에 `workspace:` 범위가 남아 있지 않음
- `README.md`, `README.ko.md`, `LICENSE` 포함
- 소스 맵이 참조하는 모든 소스 포함

## GitHub Actions와 OIDC Trusted Publishing

[release.yml](../.github/workflows/release.yml)은 `v*` 태그에서 실행됩니다.

```yaml
permissions:
  contents: read
  id-token: write # job이 OIDC 토큰을 요청할 수 있게 한다
```

단계: 설치 → `check:release` → `build` → `check:packages` → 게시

```sh
pnpm -r --filter "./packages/*" publish --no-git-checks --provenance
```

저장소에 npm 토큰을 저장하지 않습니다. npm이 워크플로의 OIDC 토큰을 단기 게시 자격 증명으로 교환하며, `--provenance`는 각 tarball을 저장소·커밋·워크플로 실행에 연결하는 서명된 증명을 첨부합니다.

### npmjs.com 최초 1회 설정

이 설정은 저장소 밖에 있습니다. 6개 패키지 **각각**에 Trusted Publisher(패키지 Settings → Trusted Publisher)를 추가합니다. 공급자 GitHub Actions, organization `BlueHeartsWorkShop`, repository `teeth-graph`, workflow filename `release.yml`, environment는 비워 둡니다(job이 선언하지 않음). 일반적으로 패키지가 npm에 있어야 Trusted Publisher를 추가할 수 있으므로 새 패키지는 최초 1회 수동 게시가 필요합니다. 요구 사항은 최신 [npm 문서](https://docs.npmjs.com/trusted-publishers)를 확인합니다.

Provenance를 사용하려면 각 매니페스트의 `repository.url`이 GitHub 저장소와 일치하고 저장소가 공개 상태여야 합니다.

## 릴리스가 실패하면

| 증상                        | 확인                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------ |
| `check:release` 실패        | 버전, changelog 제목, 태그 이름                                                      |
| `check:packages` 실패       | 출력된 패키지와 사유. 먼저 다시 빌드                                                 |
| 게시에서 인증 오류 또는 404 | Trusted Publisher 설정, 워크플로 파일 이름, `id-token: write`                        |
| 일부 패키지만 게시됨        | 원인을 고치고 job을 다시 실행합니다. pnpm은 레지스트리에 이미 있는 버전을 건너뜁니다 |

게시한 버전은 덮어쓸 수 없습니다. 릴리스한 코드를 고치려면 새 patch 버전을 게시합니다.
