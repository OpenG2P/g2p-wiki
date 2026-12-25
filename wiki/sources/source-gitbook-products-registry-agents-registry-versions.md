---
title: Agents Registry – Versions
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
  - registry-platform
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: e64e1319cd0eda3545db8569edd6a0ec9cf0cdd0436f3ab7bb3937eac3b24a8e
source_urls:
  - 'https://docs.openg2p.org/products/registry/agents-registry/versions'
---
## Origin

GitBook documentation page at `gitbook/products/registry/agents-registry/versions.md`, under the OpenG2P Agents Registry product section.

## Summary

This page documents where Agents Registry release artefacts are published and how versioning works. Releases are tagged `N.N.N` in the `agents-registry` GitHub repository; pre-release candidates (`N.N.N-rc.N`) and develop builds (`0.0.0-develop.N`) are also published and visible in Rancher when the "Show pre-release versions" option is enabled. Every commit produces a Helm chart and Docker images that share the same version string, ensuring chart version uniquely identifies the images it deploys. The registry depends on a separate Registry Platform version that is pinned in three locations: Dockerfiles, the chart's dependency declaration, and the Staff Portal UI source; CI enforces consistency between the first two, while the UI source is updated manually.

## Key claims

- Agents Registry changelog is published at `https://openg2p.github.io/versions/agents-registry/CHANGELOG.html`.
- All OpenG2P component changelogs are indexed at `https://openg2p.github.io/versions/`.
- Releases are tagged `N.N.N`; release candidates use `N.N.N-rc.N`; develop builds use `0.0.0-develop.N`.
- Pre-release versions are accessible in Rancher by enabling "Show pre-release versions".
- Helm chart and Docker images built from the same commit always share the same version string.
- Helm chart name is `openg2p-agents-registry`, hosted at `https://openg2p.github.io/openg2p-helm`.
- Docker images are published to Docker Hub under `openg2p/openg2p-agents-registry-<name>` with the following component names: `staff-api`, `partner-api`, `agent-portal-api`, `celery`, `db-seed`, `staff-ui`, `agent-ui`.
- The Registry Platform version is pinned in three places: Dockerfiles (`ARG RP_VERSION`), chart's `openg2p-registry` dependency, and [`ui/staff-ui/deps.json`](https://github.com/OpenG2P/agents-registry/blob/develop/ui/staff-ui/deps.json).
- [`scripts/bump-rp-version.sh`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/bump-rp-version.sh) updates Dockerfiles and chart dependency together; CI fails if they differ.
- The Staff Portal UI source ([`ui/staff-ui/deps.json`](https://github.com/OpenG2P/agents-registry/blob/develop/ui/staff-ui/deps.json)) is updated manually when bumping the Registry Platform version.
- Versioning strategy details are documented in `releases/helm-docker-versioning-and-ci/`.

## Terminology introduced

- **Registry Platform** — a shared base platform that the Agents Registry (and other domain registries) extends; has its own independent versioning and changelog.
- **Release candidate (`N.N.N-rc.N`)** — pre-release artefact published between full releases.
- **Develop build (`0.0.0-develop.N`)** — continuous build artefact published between releases for development use.
- **OpenAgriStack (OAS)** — a higher-level solution that bundles specific versions of registry components.

## Cross-references

- Agents Registry GitHub repository (`https://github.com/OpenG2P/agents-registry`)
- Registry Platform changelog
- OpenG2P Helm chart repository (`openg2p-helm`)
- OpenAgriStack (OAS) versions page
- Helm & Docker Versioning Strategy and CI documentation
- Domain Registry Charts deployment documentation

## Notes for synthesis

- The three-location pinning mechanism for Registry Platform version and the manual step for the UI source is a potential source of drift errors; worth noting in any entity page covering the Agents Registry deployment shape.
- The Docker image component names (`staff-api`, `partner-api`, `agent-portal-api`, `celery`, `db-seed`, `staff-ui`, `agent-ui`) reveal the internal service decomposition of the Agents Registry — useful for characterising deployment shape.

## Links in the source

- [agents-registry](https://github.com/OpenG2P/agents-registry)
