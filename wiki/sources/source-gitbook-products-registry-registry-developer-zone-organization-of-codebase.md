---
title: Organization of Registry Codebase
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/organization-of-codebase.md
related:
  - entity-registry-platform
  - entity-national-social-registry
  - entity-farmer-registry
  - entity-iam-service
  - entity-id-generator
tags:
  - registry
  - architecture
  - codebase
  - consolidation
  - manifestation
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 9814089b0c8ffd400d7a76de4736d6c1b66092eeb1ac842694be6e5f16d16d64
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/organization-of-codebase
---
## Origin

GitBook page at `products/registry/registry/developer-zone/organization-of-codebase.md` in the OpenG2P documentation repository.

## Summary

The Registry codebase has been consolidated from several split `openg2p-registry-gen2-*` repositories into a single monorepo, `registry-platform`, which holds the core library, APIs (staff portal, partner, beneficiary portal), Celery runtimes, and UI. The platform is not deployable on its own; it must be paired with a **manifestation** — a per-product repository that supplies the domain extension, Docker build scripts, and a self-contained Helm chart. Current manifestations are the National Social Registry (NSR) and the Farmer Registry. The older model of a shared "base registry chart" has been retired; each manifestation now owns its Helm chart end-to-end. The platform's runtime services depend on three externally deployed services: IAM Service, ID Generator Service, and Master Data Service.

## Key claims

- All Registry platform code (core library, APIs, Celery runtimes, Staff Portal UI) now lives in a single repository, `registry-platform` at `github.com/openg2p/registry-platform`.
- `openg2p-registry-core` and `ui-widgets` are **libraries embedded into runtimes**, not deployed as standalone services.
- `registry-platform` is a platform, not a product — it carries no domain model, Docker images, or Helm chart of its own.
- A **manifestation** is required to deploy the platform as a product; it must supply: (1) a domain extension, (2) Docker build scripts, and (3) a complete self-sufficient Helm chart.
- There is no longer a shared "base registry chart"; each manifestation ships a complete Helm chart independently.
- `openg2p-registry-celery-beat-producers` must run as **exactly one instance** (single pod); `openg2p-registry-celery-workers` can be scaled out.
- The six `openg2p-registry-gen2-*` repositories are deprecated in favour of `registry-platform` and per-manifestation repositories.
- Current manifestations: National Social Registry (NSR) and Farmer Registry.
- External service dependencies: IAM Service (token validation, OIDC/OAuth), ID Generator Service (functional ID generation, configurable per Register), Master Data Service (Partner and Geo Lookup data).
- Platform version history: v1.0.0 (19-Jun-2026), v1.1.0 (06-Jul-2026), develop branch (08-Jul-2026).

## Terminology introduced

- **manifestation** — a deployable registry product built on `registry-platform`; each manifestation is a self-contained repository that extends the platform with a domain model, Docker images, and a Helm chart.
- **domain extension** — the registers, supporting tables, schemas, and metadata SQL specific to a manifestation (e.g. NSR's `nsr-extension/`).
- **registry-platform** — the consolidated monorepo for the OpenG2P Registry platform (formerly split across `openg2p-registry-gen2-*` repos).
- **Register Metadata** — per-Register configuration that controls behaviours such as which ID Generator service to use for functional ID generation.

## Cross-references

- `registry-platform` — the consolidated platform monorepo this page describes
- National Social Registry (NSR) — first named manifestation of the platform
- Farmer Registry — second named manifestation of the platform
- IAM Service — external dependency for token validation and OIDC/OAuth
- ID Generator Service — external dependency for functional ID generation
- Master Data Service — external dependency for Partner and Geo Lookup data
- Deprecated repositories: `openg2p-registry-gen2-core`, `openg2p-registry-gen2-apis`, `openg2p-registry-gen2-celery`, `openg2p-registry-gen2-staff-portal-ui`, `openg2p-registry-gen2-ui-widgets`, `openg2p-registry-gen2-deployment`

## Notes for synthesis

- The entity page for `registry-platform` should reflect that it is a platform/library monorepo, not a deployable product, and that the concept of "manifestation" is the deployment unit.
- The constraint that `celery-beat-producers` must run as exactly one pod is operationally significant and should be captured in the entity's deployment shape.
- The retirement of the shared base Helm chart is an architectural decision worth noting in entity pages for NSR and Farmer Registry — each now owns its full chart.
- Source does not document the internal API contract between `openg2p-registry-core` and the API runtimes that embed it; this is a gap for deeper synthesis from repo source files.
- Version table shows active development on the `1.1` branch and `develop` as of July 2026; synthesis passes against repo source should align on the same versions.
