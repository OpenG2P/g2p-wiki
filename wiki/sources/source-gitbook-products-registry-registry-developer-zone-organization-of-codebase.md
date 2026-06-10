---
title: Organization of Registry Codebase (GitBook)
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
  - manifestation
  - deprecated
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: dea1c272fde7332345dcb7d279345009ab890a0d57d6af3f816f65ff4e8bb759
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/organization-of-codebase
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/organization-of-codebase.md` in the OpenG2P documentation repository.

## Summary

The Registry codebase has been consolidated from multiple split repositories into a single `registry-platform` monorepo containing the core library, three API runtimes, two Celery runtimes, a Staff Portal UI, and a shared UI widget library. `registry-platform` is a platform, not a deployable product — it has no domain model, Docker images, or Helm chart of its own. To produce a deployable registry, the platform must be extended by a **manifestation** (currently National Social Registry and Farmer Registry), which contributes a domain extension, Docker build scripts, and a self-contained Helm chart. The older `openg2p-registry-gen2-*` split repositories are deprecated and being replaced by `registry-platform` plus per-manifestation repos. The platform depends on three external services: IAM Service, ID Generator Service, and Master Data Service.

## Key claims

- All Registry platform code — core library, APIs, Celery runtimes, UI — now resides in the single `registry-platform` repository on GitHub (`github.com/openg2p/registry-platform`).
- `openg2p-registry-core` and `ui-widgets` are libraries packaged into runtimes, not deployed as standalone services.
- The five named runtimes (staff-portal-api, partner-api, bene-portal-api, celery-beat-producers, celery-workers, staff-portal-ui) each produce their own Docker image.
- `registry-platform` carries no Helm chart; each manifestation ships its own complete, self-sufficient Helm chart with no dependency on a shared base chart.
- `celery-beat-producers` must run as exactly one instance (single POD); `celery-workers` can be scaled out.
- The two current manifestations are National Social Registry (NSR) and Farmer Registry, each in its own repository.
- The older shared "base registry chart" model has been retired; manifestations no longer depend on a published `openg2p-registry` base chart.
- The following six repositories are deprecated: `openg2p-registry-gen2-core`, `openg2p-registry-gen2-apis`, `openg2p-registry-gen2-celery`, `openg2p-registry-gen2-staff-portal-ui`, `openg2p-registry-gen2-ui-widgets`, `openg2p-registry-gen2-deployment`.
- The version of the `registry-platform` repository is the canonical platform version; each manifestation carries its own product version independently.
- Detailed version mapping between platform, manifestations, and image tags is not yet documented.

## Terminology introduced

- **registry-platform** — the monorepo holding all OpenG2P Registry platform libraries, APIs, Celery runtimes, and UIs; not deployable on its own.
- **manifestation** — a deployable registry product built on `registry-platform`; provides a domain extension, Docker build scripts, and a complete Helm chart.
- **domain extension** — the registers, supporting tables, schemas, and metadata SQL specific to one manifestation (e.g. NSR's `nsr-extension/`).
- **celery-beat-producers** — the periodic task scheduler component; must run as a single instance.
- **celery-workers** — async task workers that can be scaled horizontally.
- **base registry chart** — the formerly shared Helm chart that manifestations depended on; now retired.

## Cross-references

- National Social Registry (NSR) — one of the two current manifestations built on `registry-platform`.
- Farmer Registry — the second current manifestation.
- IAM Service — external dependency for ID and Access Token validation, integrating with Keycloak; referenced as "Identity & Access Management" in OpenG2P docs.
- ID Generator Service — external dependency that generates unique Functional IDs for registrants; configurable per Register via Register Metadata.
- Master Data Service — external dependency providing Partner and Geo Lookup data via API.
- `openg2p-registry-gen2-*` repositories — the set of deprecated predecessor repositories now superseded by `registry-platform`.

## Notes for synthesis

- The deprecation of all six `openg2p-registry-gen2-*` repositories directly impacts entity pages that were written against those repos. Any entity pages for `entity-openg2p-registry-gen2-core`, `entity-openg2p-registry-gen2-apis`, etc. should be updated or redirected to reflect that the canonical source is now `registry-platform`.
- The "no shared base chart" statement contradicts any prior documentation or entity pages describing a shared `openg2p-registry` Helm chart dependency model — this should be flagged as a resolved deprecation, not a contradiction.
- Version mapping between `registry-platform` and manifestation image tags is explicitly acknowledged as incomplete ("still being clarified"); confidence on any version-related claims elsewhere should be downgraded accordingly.
- The constraint that `celery-beat-producers` must run as exactly one POD is operationally significant and should surface in any deployment entity page.
