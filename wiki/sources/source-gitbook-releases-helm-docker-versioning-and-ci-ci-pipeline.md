---
title: CI Pipeline — Helm/Docker Versioning and CI
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-ci-pipeline
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/ci-pipeline.md
related: []
tags:
  - ci-cd
  - github-actions
  - docker
  - helm
  - versioning
  - openg2p-packaging
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d18b4df288fc48cc4ae127171ea1e3a244db6c2d3833f90adbc4bd4852ec5dbc
source_urls:
  - https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/ci-pipeline
---
## Origin

GitBook page at `releases/helm-docker-versioning-and-ci/ci-pipeline.md` in the openg2p-documentation repository.

## Summary

All CI/CD logic for building, versioning, and publishing OpenG2P services lives in a single reusable GitHub Actions workflow in the `openg2p-packaging` repository. Individual service repos carry only a thin ~40-line caller stub that declares what images and charts the repo contains, with no versioning logic. The pipeline runs four jobs — version derivation, image build/promote (matrix), chart packaging and publication, and changelog generation — all using one version for a given commit. Three core guarantees are enforced: immutable versions are never overwritten, releases are retagged (not rebuilt) from already-tested images, and build inputs (git-ref build-args) are resolved to SHA pins before the build, making re-runs on the same commit a no-op.

## Key claims

- All pipeline logic is centralised in `openg2p-packaging`; service repos hold only a stub caller that rarely changes.
- The `version` job runs `derive-version.sh` and produces a single version string all other jobs consume.
- The `images` job builds on develop/RC/feature pushes with two tags (immutable version + moving alias), and on release tags it **promotes** an existing digest via `docker buildx imagetools create` rather than rebuilding.
- The `chart` job injects the version and image tags via `yq`, packages with `helm package`, and publishes to the `openg2p-helm` gh-pages index.
- Immutability is enforced: both image and chart steps check for an existing artifact and fail rather than overwrite.
- Build-arg git refs are resolved to SHAs before the build, so two builds of the same commit produce the same image; the SHA is recorded as an OCI label (`org.openg2p.pin.<arg>`).
- The pipeline has no path filters — any push builds the complete set (images + chart + changelog); splitting image vs chart triggers is explicitly forbidden.
- The reusable workflow is pinned via `@v1`, a moving major tag; moving `v1` in `openg2p-packaging` rolls the new policy to every repo and every branch on its next push with no PR required.
- Immutable `v1.x.y` pegs are kept forever for rollback or pinning purposes.
- The caller stub lives per-branch but contains no logic; policy changes go through `@v1`, not the stub.

## Terminology introduced

- **openg2p-packaging** — the central repository that holds the reusable GitHub Actions workflow, versioning scripts, and changelog tooling.
- **caller stub** — the ~40-line `.github/workflows/build-publish.yml` in each service repo that invokes the reusable workflow and declares that repo's images and chart; carries no versioning logic.
- **reusable workflow** — the GitHub Actions `workflow_call` workflow in `openg2p-packaging` that all service repos reference.
- **promote (image)** — retag an existing tested image digest to a release tag using `docker buildx imagetools create`, without rebuilding; guarantees the released image is bit-for-bit the tested one.
- **`@v1` tag** — a moving major tag in `openg2p-packaging`; advancing it instantly rolls updated pipeline policy to all repos and branches.
- **`v1.x.y` peg** — an immutable point release of the reusable workflow used for rollback or stable pinning.
- **`org.openg2p.pin.<arg>` label** — OCI image label recording the SHA a git-ref build-arg was resolved to at build time.
- **derive-version.sh** — the versioning policy script in `openg2p-packaging`; called by the `version` job.

## Cross-references

- openg2p-packaging repository (GitHub: openg2p/openg2p-packaging)
- openg2p-helm Helm chart repository (gh-pages)
- Docker Hub (openg2p/* organisation)
- Changelogs page (`releases/helm-docker-versioning-and-ci/changelogs.md`)
- Versioning strategy README (`releases/helm-docker-versioning-and-ci/README.md`)
- Onboarding a new repo guide (`releases/helm-docker-versioning-and-ci/onboarding-a-new-repo.md`)

## Notes for synthesis

- The "release is a retag, not a rebuild" guarantee has an important corollary: tagging an unbuilt commit fails with an error — synthesis of entity CI/release pages should capture this constraint.
- The no-path-filter policy is a deliberate architectural choice explained here (prevents image/chart version drift); entity pages covering CI should reference this rationale.
- The `@v1` moving-tag mechanism means pipeline policy changes are fleet-wide and instant — relevant to any entity page discussing deployment or release cadence.
- The re-run idempotency property (same commit → no-op) and its boundary condition (picking up a moved branch requires a new commit, even an empty one) are operationally important and not obvious from the code.

## Links in the source

- [openg2p-packaging](https://github.com/openg2p/openg2p-packaging)
