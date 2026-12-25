---
title: 'G2P Bridge: Connectors & Extensibility'
type: source
slug: >-
  source-gitbook-products-g2p-bridge-design-specifications-connectors-and-extensibility
sources:
  - >-
    gitbook/products/g2p-bridge/design-specifications/connectors-and-extensibility.md
related: []
tags:
  - g2p-bridge
  - connectors
  - extensibility
  - architecture
  - deployment
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 33ff541887c25a5e9f86e5491ff11f9d50ab00afed070d60a0cf4cd1b330c22b
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/design-specifications/connectors-and-extensibility
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/connectors-and-extensibility.md`, part of the G2P Bridge design specifications section.

## Summary

The G2P Bridge achieves deployment-specific variation through a two-repo split: the core platform (`g2p-bridge`) is immutable and never forked, while all variable integrations (bank connectors, ID→FA mapper, notifier, geo/agency/warehouse allocators) live in a separate `g2p-bridge-connectors` repo that adopters can freely fork or copy. Connectors are selected at runtime entirely via config env vars — no code changes required in core or the connectors repo. Adopters build a derived Docker image by layering their connector package onto the published Celery base image, then point Helm values at their image tag; everything else stays standard. Each published Celery image records the exact connectors commit SHA it was built from as OCI image labels, making builds reproducible and auditable without running the image.

## Key claims

- The `g2p-bridge` repo contains the platform (core models, partner API, bene-portal API, Celery workers, Helm chart, Docker builds) and is owned exclusively by OpenG2P — adopters must not fork it.
- The `g2p-bridge-connectors` repo contains six connector packages: bank, mapper (ID→FA), notification, geo resolver, agency allocator, and warehouse allocator; adopters may fork or copy this repo freely.
- Previously, connectors lived inside `g2p-bridge` in an `extensions/` folder; adopters had to fork the whole platform repo to change a connector, making upstream fixes hard to absorb.
- The Celery image installs reference connectors from `g2p-bridge-connectors` by git ref at build time (via `ARG G2P_BRIDGE_CONNECTORS_REF`), baking them in; adopters extend this image by adding a layer with their own connector package.
- Connector selection is entirely config-driven: single-implementation connectors read a `…_IMPL` dotted-path env var; keyed connectors (bank, geo) read a `…_IMPLS` map of `{key: dotted-path}` and the factory dispatches by key.
- The six connectors and their env vars are: `G2P_BRIDGE_BANK_CONNECTORS_IMPLS`, `G2P_BRIDGE_MAPPER_CONNECTORS_IMPL`, `G2P_BRIDGE_NOTIFICATION_CONNECTORS_IMPL`, `G2P_BRIDGE_GEO_RESOLVER_IMPLS`, `G2P_BRIDGE_AGENCY_ALLOCATOR_IMPL`, `G2P_BRIDGE_WAREHOUSE_ALLOCATOR_IMPL`.
- The reference implementations bundled in `g2p-bridge-connectors` are: Example Bank connector, SPAR mapper, Novu notifier, FarmerGeoResolverImpl, AgencyAllocatorRefImpl, WarehouseAllocatorRefImpl.
- Each published Celery image records the exact connectors commit SHA via OCI label `org.openg2p.pin.g2p-bridge-connectors-ref`; per-package PEP 610 `direct_url.json` files inside the image carry the same SHA.
- The four-step adopter workflow is: implement the interface in a small package, build a derived image (`FROM` the base Celery image + `pip install` the connector), select it via env var, deploy with the standard Helm chart overriding only the Celery `image.tag`.

## Terminology introduced

- **Connector** — a pluggable integration component in G2P Bridge that varies per deployment (bank, mapper, notifier, allocators); isolated from core platform code.
- **g2p-bridge** — the immutable platform repo; never forked by adopters.
- **g2p-bridge-connectors** — the connector packages repo; freely forkable by adopters.
- **`…_IMPL` / `…_IMPLS`** — env var naming convention for selecting single vs. keyed connector implementations.
- **Extend-the-base-image pattern** — adopter deployment model: `FROM` published Celery image + add connector layer only; no platform modification.
- **OCI image label pinning** — recording dependency commit SHAs as image labels at build time for reproducibility and auditability.
- **PEP 610 `direct_url.json`** — pip metadata file that records the exact VCS commit a package was installed from.
- **Keyed connector** — a connector type (bank, geo) where multiple implementations can coexist and the factory dispatches by a runtime key (e.g., sponsor bank code or target registry name).

## Cross-references

- G2P Bridge platform (core disbursement engine, Celery pipeline, partner API, bene-portal API)
- G2P Bridge Helm chart
- SPAR (referenced as the default ID→FA mapper implementation)
- Novu (referenced as the default notification implementation)
- openg2p-fastapi-common (peer git-ref dependency pulled into the Celery image)
- Bank Connector Interface Guide (referenced under Tech Guides)
- Example Bank (bundled reference bank connector)

## Notes for synthesis

- The geo and agency/warehouse allocators are described as being for "in-kind flows" — this hints at a non-cash disbursement path in Bridge that the entity page should capture if not already present.
- The source is clear and internally consistent; no contradictions detected.
- The `G2P_BRIDGE_GEO_RESOLVER_IMPLS` default (`{"farmer": "…FarmerGeoResolverImpl"}`) suggests the in-kind path is currently scoped to a farmer/agricultural programme — worth flagging as a domain assumption in the entity page.
- Connector selection is described as needing "no code edit — not in core, not even in the connectors repo" when adding a new implementation, which is a strong extensibility claim worth surfacing in the entity rationale.

## Links in the source

- [g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [g2p-bridge-connectors](https://github.com/OpenG2P/g2p-bridge-connectors)
