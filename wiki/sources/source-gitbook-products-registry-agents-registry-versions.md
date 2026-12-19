---
title: 'Agents Registry: Versions'
type: source
slug: source-gitbook-products-registry-agents-registry-versions
sources:
  - gitbook/products/registry/agents-registry/versions.md
related: []
tags:
  - agents-registry
  - versioning
  - releases
  - helm
  - docker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2257ba25091564191300c62d4d916763e8a4f10cadf64f555de322ba77956d01
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/agents-registry/versions'
---
## Origin

GitBook page at `gitbook/products/registry/agents-registry/versions.md`, documenting where Agents Registry releases and changelogs are published.

## Summary

The Agents Registry publishes stable releases tagged `N.N.N` in the `agents-registry` GitHub repository, alongside release candidates (`N.N.N-rc.N`) and develop builds (`0.0.0-develop.N`). Pre-release versions are visible in Rancher when **Show pre-release versions** is enabled. Each commit produces a Helm chart and a set of Docker images that share the same version string, so the chart version precisely identifies which images it deploys. The registry depends on a Registry Platform version that is pinned in three places — Dockerfiles, the chart dependency, and the Staff Portal UI source — with a helper script and CI check to keep them in sync.

## Key claims

- Releases are tagged `N.N.N`; release candidates use `N.N.N-rc.N`; develop builds use `0.0.0-develop.N`.
- The Helm chart (`openg2p-agents-registry`) is published to `openg2p-helm` at `openg2p.github.io/openg2p-helm`.
- Docker images are published to Docker Hub under `openg2p/openg2p-agents-registry-<name>` with variants: `staff-api`, `partner-api`, `agent-portal-api`, `celery`, `db-seed`, `staff-ui`, `agent-ui`.
- Every image and the Helm chart built from the same commit carry the same version string.
- The Registry Platform version is pinned in three places: Dockerfiles (`ARG RP_VERSION`), the chart's `openg2p-registry` dependency, and `ui/staff-ui/deps.json` in the Staff Portal UI source.
- `scripts/bump-rp-version.sh` updates the Dockerfiles and chart together; CI fails if they differ; the UI source is updated manually.
- The full changelog is at `openg2p.github.io/versions/agents-registry/CHANGELOG.html`; all OpenG2P component versions are indexed at `openg2p.github.io/versions`.
- OpenAgriStack (OAS) release-to-registry-version mapping is tracked separately at the OAS versions page.

## Terminology introduced

- **Registry Platform** — a shared base layer that the Agents Registry (and presumably other registry products) extends; has its own versioned changelog distinct from the Agents Registry changelog.
- **OpenAgriStack (OAS)** — an OpenG2P product release bundle that includes specific versions of registry components.
- **develop builds** — pre-release images versioned as `0.0.0-develop.N`, published between stable releases.

## Cross-references

- Agents Registry repository (`github.com/OpenG2P/agents-registry`)
- Helm chart repository (`openg2p-helm`)
- Registry Platform changelog
- OpenAgriStack (OAS) and its versions page
- Helm & Docker Versioning Strategy and CI documentation
- Domain registry charts deployment documentation

## Notes for synthesis

- The three-location pinning of the Registry Platform version (`ARG RP_VERSION` in Dockerfiles, chart dependency, `ui/staff-ui/deps.json`) is a notable operational constraint — the manual step for the UI source is a known divergence risk.
- The Docker image naming convention (`openg2p-agents-registry-<name>`) with seven named variants provides a useful signal about the internal service decomposition of the Agents Registry (staff-api, partner-api, agent-portal-api, celery, db-seed, staff-ui, agent-ui).
- This page is primarily a pointer/index; it does not describe the content of releases. Any entity page for Agents Registry should reference the external changelog URL rather than duplicating release notes here.
