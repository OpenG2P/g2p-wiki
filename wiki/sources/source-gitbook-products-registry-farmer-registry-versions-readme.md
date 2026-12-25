---
title: 'Farmer Registry: Versions README'
type: source
slug: source-gitbook-products-registry-farmer-registry-versions-readme
sources:
  - gitbook/products/registry/farmer-registry/versions/README.md
related: []
tags:
  - farmer-registry
  - versioning
  - releases
  - helm
  - docker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d5812938782b769eff1d8ea22f05efa67ab5c88564cb4024d677008a64a514fe
source_urls:
  - https://docs.openg2p.org/products/registry/farmer-registry/versions
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/versions/README.md`, documenting where Farmer Registry releases and changelogs are published.

## Summary

The Farmer Registry follows a tagged release scheme (`N.N.N`) in its GitHub repository, with release candidates and develop builds also published between stable releases. Every release produces a Helm chart and a set of Docker images that share the same version string, so a chart version uniquely identifies the image set it deploys. The registry depends on a "Registry Platform" base version that is pinned in three locations and must be kept in sync. Historical builds from earlier GitLab and GitHub catalogue periods are preserved in separate catalogues.

## Key claims

- Releases are tagged `N.N.N` in the `farmer-registry` GitHub repository; pre-release versions use `N.N.N-rc.N` and develop builds use `0.0.0-develop.N`.
- Pre-release versions are visible in Rancher only when **Show pre-release versions** is ticked.
- Every image and the Helm chart built from the same commit carry the same version string.
- Published artifacts are: Helm chart `openg2p-farmer-registry` on `openg2p-helm`, and Docker Hub images under `openg2p/openg2p-farmer-registry-<name>` with variants `staff-api`, `partner-api`, `agent-portal-api`, `celery`, `db-seed`, `staff-ui`, `agent-ui`.
- The Registry Platform version is pinned in three places: Dockerfiles (`ARG RP_VERSION`), the chart's `openg2p-registry` dependency, and `ui/staff-ui/deps.json` (set by hand).
- `scripts/bump-rp-version.sh` moves the Dockerfile and chart pins together; CI fails if they differ.
- Earlier pre-release catalogues exist on GitLab (`openg2p.gitlab.io`) and a previous GitHub location (`openg2p.github.io/openg2p-packaging`).

## Terminology introduced

- **Registry Platform** — a shared base version that Farmer Registry extends; versioned independently and pinned as a dependency.
- **develop build** — an in-progress build versioned as `0.0.0-develop.N`, published between stable releases.
- **release candidate** — a pre-release version tagged `N.N.N-rc.N`.
- **OpenAgriStack (OAS)** — the umbrella stack that bundles specific registry versions into named releases.

## Cross-references

- Farmer Registry GitHub repository (`OpenG2P/farmer-registry`)
- Registry Platform changelog and versioning
- OpenAgriStack (OAS) releases and versions
- Helm & Docker Versioning Strategy and CI guide
- `openg2p-helm` Helm chart repository
- Domain registry charts deployment documentation

## Notes for synthesis

- The three-location pin for Registry Platform version is an operationally important invariant worth surfacing in any entity page for Farmer Registry — a mismatch causes CI failure.
- The existence of three separate historical catalogues (current GitHub, former GitLab, earlier GitHub) may cause confusion when looking up older builds; worth noting in a Farmer Registry entity page.
- The source does not describe what changed between releases; the changelog URL is external and not mirrored in `raw/`.

## Links in the source

- [farmer-registry](https://github.com/OpenG2P/farmer-registry)
