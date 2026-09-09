---
title: 'Registry Platform: Organization of Codebase'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/organization-of-codebase.md
related: []
tags:
  - registry
  - codebase
  - architecture
  - monorepo
  - registry-platform
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2a0b2e62315e5fe6cab9ba1263813759a1ff7ced7455a477ab63b88c32f0cc78
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/organization-of-codebase
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/organization-of-codebase.md`, documenting the structural layout of the `registry-platform` repository and its relationship to deployable manifestations.

## Summary

The OpenG2P Registry codebase has been consolidated from a set of split `openg2p-registry-gen2-*` repositories into a single monorepo called `registry-platform`, hosted at `github.com/OpenG2P/registry-platform`. The platform is organised into four top-level directories: `core/` (shared library, embedded into runtimes), `apis/` (three REST API runtimes), `celery/` (beat-producer scheduler and async workers), and `ui/` (Staff Portal UI and shared widget library). Deployable registry products — called **manifestations** — extend the platform rather than re-assembling it: each manifestation (currently NSR and Farmer Registry) owns its own Docker build scripts, domain extension, and a complete, self-sufficient Helm chart. The platform also ships a reference registry (Individual + Household) for standalone installation and testing. The `registry-platform` repository version number is the canonical platform version; manifestations carry independent product versions.

## Key claims

- All Registry platform code (core library, APIs, Celery runtimes, UI) now lives in a **single repository, `registry-platform`**; the older `openg2p-registry-gen2-*` repositories are deprecated.
- `openg2p-registry-core` is a library packaged into each runtime, not deployed independently.
- The `celery-beat-producers` runtime must run as exactly **one instance (pod)**; the `celery-workers` runtime is horizontally scalable.
- A **manifestation** is a deployable registry product that extends the platform with its own domain models, seed data, Docker build scripts, and a complete Helm chart.
- Current manifestations are **National Social Registry (NSR)** and **Farmer Registry**.
- There is **no longer a shared "base registry chart"** — each manifestation ships a fully self-contained Helm chart.
- The deprecated repositories map 1:1 to directories within `registry-platform` (e.g., `openg2p-registry-gen2-core` → `registry-platform/core/openg2p-registry-core`).
- External service dependencies are: **IAM Service** (token validation, OIDC/OAuth via Keycloak), **ID Generator Service** (functional ID generation, configurable per register), and **Master Data Service** (Partner and Geo Lookup data).
- Version `v1.0.0` was released 2026-06-19; `v1.1.0` on 2026-07-06; the `1.1` support branch is active as of 2026-07-17; `develop` is the in-progress branch as of 2026-07-08.

## Terminology introduced

- **`registry-platform`** — the consolidated monorepo for the entire OpenG2P Registry platform.
- **Manifestation** — a deployable registry product built by extending `registry-platform` with domain-specific models, seed data, Docker builds, and a Helm chart.
- **`openg2p-registry-core`** — the core library (ORM models, Pydantic schemas, business logic) embedded into each runtime.
- **`celery-beat-producers`** — the singleton periodic-task scheduler runtime (must run as one pod).
- **`celery-workers`** — the horizontally scalable async-task worker runtime.
- **Domain extension** — the registry-specific layer (registers, tables, schemas, metadata SQL) that a manifestation adds on top of the platform.

## Cross-references

- National Social Registry (NSR)
- Farmer Registry
- IAM Service (Identity & Access Management)
- ID Generator Service
- Master Data Service
- Keycloak (OIDC/OAuth provider)

## Notes for synthesis

- The consolidation from `openg2p-registry-gen2-*` to `registry-platform` is recent and the deprecated repos are still live but read-only; entity pages covering the old gen2 repos should be flagged as superseded and redirected to the platform repo.
- The extension model (platform + domain extension = manifestation) is architecturally significant and warrants a concept or comparison page linking NSR and Farmer Registry to the shared platform.
- The one-pod constraint on `celery-beat-producers` is an operational invariant that should be surfaced in any deployment or operations entity page.
- The source notes that GitHub links on the page refer to the *earlier* GitHub repository; the canonical new home is GitLab (`gitlab`), though the document itself links to `github.com/OpenG2P/registry-platform` — this inconsistency (hint says "New home: GitLab" but the URL shown is GitHub) should be flagged for admin review.
