[한국어](./releasing.ko.md)

# Releasing

![Release pipeline](./images/releasing-pipeline-en.svg)

## Lockstep versioning

The six packages (`core`, `react`, `vue`, `svelte`, `wc`, `3d`) are released together with one version. Internal dependencies use `workspace:*`, which pnpm replaces with the real version when packing.

## Checklist

1. Set the same `version` in all six `packages/*/package.json`.
2. Add a `## <version>` heading to both `CHANGELOG.md` and `CHANGELOG.ko.md`.
3. Verify locally:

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

4. Merge to `main` and wait for CI. The release workflow does **not** run lint, type checks or tests.
5. Tag the merged commit and push the tag:

   ```sh
   git tag v<version>
   git push origin v<version>
   ```

## check:release

[check-release.mjs](../scripts/check-release.mjs) fails when:

- the six package versions differ;
- either changelog lacks a heading for the version (`## 1.2.3`, `## v1.2.3` and `## [1.2.3]` are accepted);
- on a tag build, the tag is not `v<version>`.

## check:packages

Run `pnpm build` first. [check-packages.mjs](../scripts/check-packages.mjs) packs each package with `pnpm pack` and checks the tarball:

- `publint --strict`
- `attw --profile esm-only` (excluding `styles.css` and `dental-arch.glb`)
- no `workspace:` range left in `package.json`
- `README.md`, `README.ko.md`, `LICENSE` present
- every source referenced by a source map is included

## GitHub Actions and OIDC trusted publishing

[release.yml](../.github/workflows/release.yml) runs on `v*` tags:

```yaml
permissions:
  contents: read
  id-token: write # lets the job request an OIDC token
```

Steps: install → `check:release` → `build` → `check:packages` → publish:

```sh
pnpm -r --filter "./packages/*" publish --no-git-checks --provenance
```

No npm token is stored in the repository. npm exchanges the workflow's OIDC token for a short-lived publish credential, and `--provenance` attaches a signed statement linking each tarball to the repository, commit and workflow run.

### One-time setup on npmjs.com

This configuration lives outside the repository. For **each** of the six packages add a trusted publisher (package Settings → Trusted Publisher) with provider GitHub Actions, organization `BlueHeartsWorkShop`, repository `teeth-graph`, workflow filename `release.yml`, and no environment (the job declares none). A package generally has to exist on npm before a trusted publisher can be added, so a brand-new package needs one manual first publish. Check the current [npm documentation](https://docs.npmjs.com/trusted-publishers) for requirements.

Provenance also requires that `repository.url` in each manifest match the GitHub repository and that the repository be public.

## When a release fails

| Symptom                                        | Check                                                                         |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `check:release` fails                          | versions, changelog headings, tag name                                        |
| `check:packages` fails                         | the printed package and reason; rebuild first                                 |
| Publish returns an authentication or 404 error | trusted publisher settings, workflow filename, `id-token: write`              |
| Some packages published, others not            | Fix the cause and re-run the job; pnpm skips versions already in the registry |

A published version cannot be overwritten. To fix released code, publish a new patch version.
