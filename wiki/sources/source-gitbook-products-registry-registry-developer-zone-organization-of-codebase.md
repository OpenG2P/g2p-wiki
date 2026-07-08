---
title: Registry Codebase Organization
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/organization-of-codebase.md
related:
  - entity-farmer-registry
  - entity-iam-service
  - entity-id-generator
  - entity-national-social-registry
  - entity-openg2p-iam-service
  - entity-registry-platform
tags:
  - registry
  - codebase
  - architecture
  - monorepo
  - manifestation
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 241ae0d2540754c92d5664dbed4b420017f29d9458b6555ae981c5aa35bc878f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/organization-of-codebase
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/organization-of-codebase.md`, part of the Registry Developer Zone section of the OpenG2P documentation.

## Summary

The Registry codebase has been consolidated from the older split `openg2p-registry-gen2-*` repositories into a single monorepo called `registry-platform`, which holds all libraries, APIs, Celery runtimes, and UIs. The platform is not deployable on its own — it must be combined with a "manifestation" (a domain extension plus Docker build scripts plus a complete Helm chart) to produce a deployable product such as the National Social Registry (NSR) or Farmer Registry. Each manifestation is a self-contained repository that owns its Helm chart end-to-end; there is no longer a shared base registry chart. The platform depends on three externally deployed services: IAM Service, ID Generator Service, and Master Data Service. Version v1.0.0 was the first tagged release of the consolidated platform, dated 19-Jun-2026.

## Key claims

- All Registry platform code (core library, APIs, Celery runtimes, UI) now lives in the single repository `registry-platform`; the older `openg2p-registry-gen2-*` repositories are deprecated.
- `registry-platform` contains four top-level directories: `core/` (ORM models, Pydantic schemas, business logic), `apis/` (staff-portal-api, partner-api, bene-portal-api), `celery/` (beat-producers and workers), and `ui/` (staff-portal-ui and ui-widgets).
- `openg2p-registry-core` and `ui-widgets` are embedded libraries, not separately deployed services.
- The Celery beat-producers runtime must run as exactly ONE instance (pod); Celery workers can be scaled out.
- A "manifestation" is a deployable registry product built on the platform; it provides a domain extension, Docker build scripts, and a complete self-sufficient Helm chart.
- The current manifestations are National Social Registry (NSR) and Farmer Registry, each in its own repository.
- There is no longer a shared "base registry chart" — each manifestation ships a complete Helm chart of its own.
- The Registry platform depends on three external services: IAM Service (OIDC/OAuth token validation via Keycloak), ID Generator Service (unique Functional IDs per registrant, configurable per Register), and Master Data Service (Partner and Geo Lookup data).
- The platform version is tracked via `registry-platform` repository tags; manifestations carry independent product versions.
- Platform v1.0.0 was released on 19-Jun-2026 as the first tagged release.

## Terminology introduced

- **registry-platform** — the consolidated monorepo holding all Registry platform code (libraries, APIs, Celery runtimes, UIs); not deployable on its own.
- **manifestation** — a deployable registry product built by combining the platform with a domain extension, Docker build scripts, and a Helm chart (e.g., NSR, Farmer Registry).
- **domain extension** — the registers, supporting tables, schemas, and metadata SQL specific to a particular product manifestation.
- **openg2p-registry-core** — the core library (ORM models, Pydantic schemas, core business logic) packaged into each API/Celery runtime rather than deployed independently.
- **celery-beat-producers** — the periodic task scheduler runtime; singleton (one pod only).
- **celery-workers** — the async task worker runtime; horizontally scalable.
- **IAM Service** — gateway for ID and access token validation across OpenG2P APIs, interfacing with OIDC/OAuth providers.
- **ID Generator Service** — generates unique Functional IDs for registrants; usage is configurable per Register via Register Metadata.
- **Master Data Service** — provides Partner and Geo Lookup data via API.

## Cross-references

- National Social Registry (NSR) — one of the two current Registry manifestations
- Farmer Registry — one of the two current Registry manifestations
- IAM Service / Identity and Access Management — external dependency for token validation
- ID Generator Service — external dependency for Functional ID generation
- Master Data Service — external dependency for partner and geo lookup
- Keycloak — OIDC/OAuth provider interfaced via the IAM Service

## Notes for synthesis

- The deprecation of the `openg2p-registry-gen2-*` repositories is explicitly stated but described as "being deprecated" (in progress), not yet complete; entity pages should distinguish between the old split-repo model and the new consolidated model.
- The platform/manifestation split is a key architectural decision: the entity page for `registry-platform` should emphasise that it is a library/runtime platform, not a product — and that the entity pages for NSR and Farmer Registry represent the actual deployable products.
- The absence of a shared base Helm chart (retired model) is a notable change that could contradict older documentation or wiki pages referencing a base `openg2p-registry` chart.
- No information is provided about the `bene-portal-api` (Beneficiary Portal API) beyond its name and grouping; its purpose may need further sourcing.
