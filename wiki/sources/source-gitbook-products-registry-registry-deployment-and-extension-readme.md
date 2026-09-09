---
title: Registry Deployment and Extension — Overview
type: source
slug: source-gitbook-products-registry-registry-deployment-and-extension-readme
sources:
  - gitbook/products/registry/registry/deployment-and-extension/README.md
related: []
tags:
  - registry
  - deployment
  - helm
  - docker
  - registry-platform
  - extension-model
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: b8b45cd312bc3af316fc7e5af23b3df0fd94e707b7b21ba06f77ae1b95f92218
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment-and-extension
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment-and-extension/README.md`, the index page for the "Deployment and Extension" section of the OpenG2P Registry product documentation.

## Summary

This page explains the current packaging and deployment model for the OpenG2P Registry. The key architectural change is an inversion of the prior model: `registry-platform` (hosted at `github.com/OpenG2P/registry-platform`) is now a complete, standalone, deployable registry — not a library. It publishes its own Docker images and a single Helm chart (`openg2p-registry`). Domain-specific registries (Farmer Registry, National Social Registry, etc.) are created as thin extensions on top of these published artifacts rather than each assembling their own build/publish pipeline. The platform ships a reference registry (Individual + Household), a `db-seed` image, and a `sanity-tests` image out of the box. All images and the Helm chart are built by a single CI workflow and carry one lockstep version per commit.

## Key claims

- `registry-platform` was previously a library repo; domain registries owned Dockerfiles, Helm charts, and CI — this caused drift across registries.
- The model is now inverted: `registry-platform` is a complete runnable registry; domain registries are thin extensions.
- The platform ships four in-built components: a reference registry (Individual + Household), a single Helm chart (`openg2p-registry`), Docker images (`openg2p/openg2p-registry-*` on Docker Hub), and a `db-seed` image with seeding machinery.
- A `sanity-tests` image provides end-to-end verification of a running registry.
- All Docker images and the Helm chart are built by a single CI workflow and carry one version per commit — images and chart never drift from each other.
- The Helm chart is published to `openg2p.github.io/openg2p-helm`.
- The version catalogue and changelog are at `openg2p.github.io/openg2p-packaging/registry-platform/CHANGELOG`.
- Dockerfiles live under `registry-platform/docker/*` plus `ui/staff-ui/Dockerfile`.
- A `reference-extension` directory in the repo serves as the canonical example for domain registry authors.
- The authoritative reference for Helm & Docker versioning and CI is the org-wide document at `docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci` (not duplicated here).

## Terminology introduced

- **registry-platform** — the central, complete, deployable registry codebase from which domain registries extend; previously a library.
- **reference registry** — the minimal Individual + Household registry shipped with `registry-platform`, used for demos, CI, and as a template.
- **domain registry** — a thin extension of `registry-platform` that supplies only its own domain model, seed data, tests, and a deploy overlay (e.g., Farmer Registry, National Social Registry).
- **extension model** — the architectural pattern where a domain registry builds on top of platform-published artifacts rather than forking or re-assembling them.
- **db-seed image** — a Docker image carrying the seeding machinery and reference registry seed data.
- **sanity-tests image** — a Docker image providing a two-part end-to-end test suite for a running registry.
- **openg2p-registry** — the name of the single shared Helm chart for deploying any registry.

## Cross-references

- OpenG2P Registry platform (`registry-platform` repo)
- OpenG2P Helm repository
- Docker Hub (`openg2p/openg2p-registry-*` repositories)
- Helm & Docker versioning and CI (org-wide operations documentation)
- Building a Registry (developer zone, three-phase guide)
- Packaging and reference registry (sub-page)
- Extending into a new registry (sub-page)
- Country data and seeding (sub-page)
- Testing and the sanity suite (sub-page)

## Notes for synthesis

- The architectural inversion (library → complete platform) is load-bearing context for understanding why the registry entity is structured as it is; entity pages for `registry-platform` should call this out explicitly.
- The page deliberately defers step-by-step deployment instructions to the "Building a Registry" section — this page is model explanation only.
- Versioning details are explicitly not duplicated here; the org-wide CI/versioning doc is the single source of truth and should be the pointer in entity pages too.
