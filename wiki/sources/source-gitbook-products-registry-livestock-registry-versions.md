---
title: 'Livestock Registry: Versions'
type: source
slug: source-gitbook-products-registry-livestock-registry-versions
sources:
  - gitbook/products/registry/livestock-registry/versions.md
related: []
tags:
  - livestock-registry
  - versioning
  - releases
  - helm
  - docker
  - registry-platform
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6ea6fc3d55a20d364b812e51eee039d1f3e921fa3818c3016af99affdf6686e0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/livestock-registry/versions
---
## Origin

GitBook documentation page at `gitbook/products/registry/livestock-registry/versions.md`, describing where Livestock Registry releases and changelogs are published.

## Summary

The Livestock Registry follows the same versioning conventions as the broader OpenG2P registry family. Releases are tagged `N.N.N` in the `live-stock-registry` GitHub repository; release candidates (`N.N.N-rc.N`) and develop builds (`0.0.0-develop.N`) are also published and visible in Rancher when "Show pre-release versions" is enabled. Every commit produces a Helm chart and Docker images that share the same version string, so a chart version uniquely identifies its image set. The registry extends one Registry Platform version, which is pinned in three co-ordinated places (Dockerfiles, chart dependency, Staff Portal UI source), with CI enforcing consistency between the first two and the UI source updated by hand.

## Key claims

- Releases are tagged `N.N.N` in the [`live-stock-registry`](https://github.com/OpenG2P/live-stock-registry) repository.
- Pre-release variants are `N.N.N-rc.N` (release candidate) and `0.0.0-develop.N` (develop build); visible in Rancher by enabling "Show pre-release versions".
- The Helm chart and all Docker images built from the same commit share the same version string.
- Helm chart is named `openg2p-livestock-registry` and published to the `openg2p-helm` repository/registry.
- Five Docker images are published to Docker Hub under `openg2p/openg2p-livestock-registry-<name>`: `staff-api`, `partner-api`, `celery`, `db-seed`, `staff-ui`.
- The registry extends one Registry Platform (RP) version, pinned in three places: Dockerfiles (`ARG RP_VERSION`), the chart's `openg2p-registry` dependency, and the Staff Portal UI source (`ui/staff-ui/deps.json`).
- `scripts/bump-rp-version.sh` moves the Dockerfile and chart pins together; CI fails the build if they diverge.
- The UI source pin (`ui/staff-ui/deps.json`) is updated by hand alongside the script.
- All OpenG2P component changelogs are indexed at `openg2p.github.io/versions`.

## Terminology introduced

- **Registry Platform (RP)** — the upstream platform that Livestock Registry extends; versioned independently and pinned as a dependency.
- **OpenAgriStack (OAS)** — the product stack that includes Livestock Registry; has its own version matrix mapping which registry version is in each OAS release.
- **develop build** — a pre-release artifact with version `0.0.0-develop.N`, published between tagged releases.

## Cross-references

- Livestock Registry changelog (`openg2p.github.io/versions/live-stock-registry/CHANGELOG.html`)
- Registry Platform changelog (`openg2p.github.io/versions/registry-platform/CHANGELOG.html`)
- OpenAgriStack (OAS) and its versions page
- Helm & Docker Versioning Strategy and CI (gitbook `releases/helm-docker-versioning-and-ci/`)
- Domain registry charts (gitbook `products/registry/registry/deployment/`)

## Notes for synthesis

The five Docker image names (`staff-api`, `partner-api`, `celery`, `db-seed`, `staff-ui`) are structural facts about the Livestock Registry's runtime components and should inform the entity page's deployment shape section. The three-way Registry Platform pin is a cross-cutting constraint that affects how bumps propagate; the fact that the UI source pin is manual (not automated by the script) is a known gap worth noting in any entity or playbook covering upgrades.
