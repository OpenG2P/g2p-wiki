---
title: Registry Codebase Organization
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
  - monorepo
  - architecture
  - developer-zone
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c0dcf4e19e343e5f4a07302589630489e79c334ebfd5d04f2ee5809a59a79ae6
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/organization-of-codebase
---
## Origin

GitBook page at `products/registry/registry/developer-zone/organization-of-codebase.md` in the OpenG2P documentation repo.

## Summary

The Registry platform has been consolidated into a single repository, `registry-platform` (now at [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform)), replacing the earlier split `openg2p-registry-gen2-*` repositories. The monorepo contains five deployable runtimes (three APIs, two Celery runtimes, one Next.js UI) plus two embedded libraries (core ORM/schema library and a UI widget library). The platform publishes its own Docker images and Helm chart, and ships a reference registry for standalone installation; domain-specific registries extend the platform by layering their own models, seed data, and Helm values overlays. Two current manifestations exist — National Social Registry (NSR) and Farmer Registry — each as a self-contained repository with its own Helm chart (there is no shared base chart). The platform version is the `registry-platform` repository version, and the current develop branch was last updated 08-Jul-2026.

## Key claims

- All Registry platform code — core library, APIs, Celery runtimes, and UI — now lives in the single `registry-platform` repository; older `openg2p-registry-gen2-*` repositories are deprecated.
- `openg2p-registry-core` is a library packaged into each runtime, not deployed as a standalone service.
- The Celery beat producer must run as exactly one instance (single pod); Celery workers are horizontally scalable.
- A domain registry extends the platform by adding domain-specific models, seed data, and a Helm values overlay — it does not re-assemble the platform from scratch.
- Each manifestation (NSR, Farmer Registry) owns its complete, self-sufficient Helm chart; there is no shared base registry chart.
- The Registry platform has three external service dependencies: IAM Service (token validation, OIDC/OAuth), ID Generator Service (functional ID generation, configurable per Register), and Master Data Service (Partner and Geo Lookup data).
- The platform version is the `registry-platform` repo version; manifestations carry independent product versions.
- v1.1.0 was released 06-Jul-2026; v1.0.0 on 19-Jun-2026; `develop` branch as of 08-Jul-2026.

## Terminology introduced

- **registry-platform** — the consolidated monorepo for all OpenG2P Registry platform code (runtimes + libraries).
- **manifestation** — a deployable registry product built on the platform (e.g., NSR, Farmer Registry); self-contained with its own repo, images, and Helm chart.
- **domain extension** — the registry-specific layer (models, seed SQL, schema metadata) added to the platform to produce a manifestation.
- **openg2p-registry-core** — the core library (ORM models, Pydantic schemas, business logic) embedded into each runtime.
- **Celery beat producers** — periodic task scheduler component; singleton (one pod).
- **Celery workers** — async task workers; horizontally scalable.

## Cross-references

- National Social Registry (NSR) — a manifestation of the registry platform
- Farmer Registry — a manifestation of the registry platform
- IAM Service — external dependency for token validation and OIDC/OAuth integration
- ID Generator Service — external dependency for generating functional IDs for registrants
- Master Data Service — external dependency for Partner and Geo Lookup data
- Keycloak — referenced as an OIDC/OAuth provider used by the IAM Service

## Notes for synthesis

- The move of `registry-platform` to GitHub is noted; the page retains old GitHub links for historical reference but marks them read-only. Entity synthesis should use [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform) as the canonical URL.
- The deprecation of `openg2p-registry-gen2-*` repos is explicit; any entity pages referencing those repos should be flagged or updated.
- The "no shared base chart" note is architecturally significant — entity and comparison pages covering Registry deployment should reflect that each manifestation is chart-sovereign.
- The version table is current as of documentation write date; entity pages should not hardcode these version numbers, only reference this source for version history.

## Links in the source

- [registry-platform](https://github.com/openg2p/registry-platform)
- [1.1](https://github.com/OpenG2P/registry-platform/tree/1.1)
- [v1.1.0](https://github.com/OpenG2P/registry-platform/tree/1.1.0)
- [v1.0.0](https://github.com/OpenG2P/registry-platform/tree/v1.0.0)
