---
title: Platform & Extensions Model
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-extensions-platform-and-extensions-model
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/platform-and-extensions-model.md
related:
  - entity-openg2p-deployment
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - platform
  - extensions
  - architecture
  - deployment
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 2a3229165737e750585a6dc1252572f5dd57d5f918ba04deb3b2cdaded5a22ff
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/platform-and-extensions-model
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/platform-and-extensions-model.md` in the OpenG2P documentation repository.

## Summary

OpenG2P Registry is architected as an immutable platform (Core, APIs, Celery workers, Staff Portal UI) plus a thin domain extension layer that implementers author per deployment. The platform resolves domain classes at runtime by a register mnemonic drawn from metadata, expecting conventionally-named classes (`G2PRegister{Mnemonic}`, `G2PRegisterSchema{Mnemonic}`, `G2PRegisterDomainService{Mnemonic}`) from the extension. The extension is installed as a single Python wheel under the fixed import alias `openg2p_registry_extensions`, and the same wheel is loaded by both the API containers (which run full initialisation and DB migrations) and the Celery workers (which run a lighter factory-only bootstrap with no migrations). Implementers own only the extension package, Docker image wrappers, and a Helm wrapper chart that points at their images; forking core, APIs, Celery, the UI, or the base Helm chart is explicitly forbidden.

## Key claims

- The platform has six layers: Core, APIs (Staff Portal + Partner FastAPI apps), Celery workers, Staff Portal UI (Next.js), the domain Extension, and Docker + Helm wrappers.
- Only the Extension layer and Docker/Helm wrappers are customised by implementers; Core, APIs, Celery, and the UI are consumed as-is.
- Core resolves domain classes at runtime by a `register_mnemonic` value stored in metadata; the expected class naming convention is `G2PRegister{Mnemonic}`, `G2PRegisterSchema{Mnemonic}`, and `G2PRegisterDomainService{Mnemonic}`.
- The extension is installed under the fixed import alias `openg2p_registry_extensions` via a `pyproject.toml` source mapping; only one extension wheel is permitted per deployment.
- The Staff Portal API loads the extension via `ExtensionsInitializer()` from `openg2p_registry_extensions.app` after core initialisation.
- API containers run DB migrations on container start; Celery workers do not run migrations — they use `G2PRegisterDomainFactory` only with lazy model/service loading.
- API containers must complete migrations successfully before Celery tasks run.
- Beat and worker pods share a single `{variant}-celery` image; the base Helm chart selects the mode via environment variables.
- Domain settings extend core settings from `openg2p_registry_extensions.config`, using the env-var prefix `registry_extensions_`.
- Each domain variant repository follows a standard layout: `{variant}-extension/`, `docker/`, `helm/openg2p-{variant}/`, and path-scoped CI workflows.
- Platform package versions are pinned in Docker service spec files (e.g. `docker/staff-portal-api/develop.txt`); on release, Docker tags, Helm wrapper chart version, and base chart dependency are bumped together.
- Forking core, APIs, Celery, the Staff Portal UI, or the base Helm chart is explicitly prohibited.

## Terminology introduced

- **register mnemonic** — a metadata-stored string used by Core to resolve the correct domain model, schema, and service classes from the extension at runtime.
- **`openg2p_registry_extensions`** — the fixed Python import alias under which any domain extension wheel must install itself.
- **`ExtensionsInitializer()`** — the hook called by the Staff Portal API to bootstrap the extension after core is initialised.
- **`G2PRegisterDomainFactory`** — the lighter bootstrap entry point used by Celery workers (no migrations, lazy load).
- **Docker service spec files** — per-service pip requirement files (e.g. `docker/staff-portal-api/develop.txt`) where platform package versions are pinned.
- **Helm wrapper chart** — a thin Helm chart authored by the implementer that points at their branded Docker images and sets chart values; it depends on the upstream base chart.
- **db-seed Job** — a Kubernetes Job that seeds `meta_data` SQL into Postgres as part of deployment.

## Cross-references

- OpenG2P Registry Core (`openg2p-registry` core package)
- OpenG2P Registry APIs (Staff Portal API, Partner API — FastAPI applications)
- OpenG2P Registry Celery workers
- OpenG2P Registry Staff Portal UI (Next.js)
- Extensions contract page (`extensions-contract.md`) — defines required classes and hooks
- Postgres (data store for registry)
- Kubernetes / Helm (deployment target)

## Notes for synthesis

- The source explicitly names the five layers but does not enumerate which specific domain variants (e.g. farmer, national social) exist — variant names appear only as `{variant}` placeholders; synthesis should cross-reference entity pages for concrete variant names.
- The statement "only one extension wheel per deployment" is architecturally significant — it implies a single-tenant-per-cluster model for domain variants; synthesis should flag if any other source contradicts this.
- The Celery startup table notes that Celery workers do **not** run migrations, which creates a sequencing dependency on API container readiness — worth capturing in any flow or deployment entity page.
- The `meta_data SQL` seeded via a db-seed Job is central to the mnemonic-based runtime loading model; the source does not detail the schema of that metadata table — a gap worth tracking.
