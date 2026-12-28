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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 50307d63f0e6414ec1ca48846a9944dfec1ede197e023aa65812317b3ab6102a
source_urls:
  - >-
    https://docs.openg2p.org/products/g2p-bridge/design-specifications/connectors-and-extensibility
---
## Origin

GitBook documentation page at `gitbook/products/g2p-bridge/design-specifications/connectors-and-extensibility.md`, part of the G2P Bridge design specifications section.

## Summary

The G2P Bridge separates its immutable platform core from pluggable connectors via a two-repository split: `g2p-bridge` (the platform — core, APIs, Celery pipeline, Helm chart) and `g2p-bridge-connectors` (interfaces, DTOs, factories, and reference implementations). Adopters never fork the core; instead, they implement a connector interface in their own package, build a thin derived Docker image on top of the published Celery base image, and select their implementation via config environment variables. Six connector types exist — bank, mapper (ID→FA), notification, geo resolver, agency allocator, and warehouse allocator — each selected either by a single `…_IMPL` dotted-path env var or a keyed `…_IMPLS` map. The exact connectors commit baked into any image is recorded as an OCI label and in pip's PEP 610 `direct_url.json`, making image provenance fully traceable.

## Key claims

- The only legitimately deployment-varying parts of the Bridge are the connectors; the disbursement engine, APIs, Celery pipeline, and data model are identical across deployments.
- Previously connectors lived inside `g2p-bridge` under `extensions/`; adopters had to fork the whole repo to change a connector, making them unsupportable.
- The split to two repos was motivated by three goals: keep core standard and tightly versioned; make connectors the only variable; let adopters build a thin overlay image rather than a fork.
- The Bridge's Celery image installs connectors by git ref at build time (via `pip install git+…`), baking them in; this image becomes the base image for adopters.
- Connector selection is config-driven, not code-driven — a factory + Initializer pattern registers the implementation named in config, so adding a new connector requires no code edit to core or the connectors repo.
- Single-implementation connectors use `…_IMPL`; keyed (multi-tenant) connectors use `…_IMPLS` with a `{key: dotted-path}` map dispatching by key (e.g. sponsor bank code or target registry name).
- Six connector types: bank, mapper, notification, geo resolver, agency allocator, warehouse allocator.
- Default reference implementations: SPAR mapper (`SPARMapper`), Novu notifier (`NovuNotifier`), `ExampleBankConnector`, and reference impls for geo/agency/warehouse.
- The connectors commit SHA is frozen at image build time, stamped as OCI label `org.openg2p.pin.g2p-bridge-connectors-ref`, and duplicated in pip's `direct_url.json` inside the image.
- The adopter contract is exactly: implement the interface → install your package onto the base image → name it in config → deploy with the standard Helm chart overriding only the Celery image tag.

## Terminology introduced

- **connector** — a pluggable integration component for the Bridge (bank, mapper, notifier, geo/agency/warehouse allocator); the only deployment-variable part of the platform.
- **g2p-bridge** — the platform repo containing core, APIs, Celery beat/workers, Docker builds, and Helm chart; never forked by adopters.
- **g2p-bridge-connectors** — the separate repo holding connector interfaces, DTOs, config-driven factories, and reference implementations; freely forked/copied by adopters.
- **Initializer** — per-connector class that registers the configured implementation with the framework's interface-based component lookup at startup.
- **factory** — per-connector class that returns whichever implementation was registered; core always goes through the factory, never references a concrete class.
- **`…_IMPL`** — env var pattern for single-implementation connectors; value is a dotted Python class path.
- **`…_IMPLS`** — env var pattern for keyed connectors; value is a JSON map of `{dispatch-key: dotted-class-path}`.
- **extend-the-base-image pattern** — adopter builds `FROM <celery image>` and adds only their connector layer; never modifies the platform.
- **OCI image label** — `org.openg2p.pin.g2p-bridge-connectors-ref` records the connectors commit SHA baked into a published image.
- **PEP 610 / direct_url.json** — pip metadata inside the image that also records the exact connector commit SHA.
- **Example Bank** — bundled demo bank connector shipped with the Bridge for testing; the reference bank implementation.
- **SPAR mapper** — reference ID→FA mapper implementation using the SPAR registry.
- **Novu notifier** — reference notification connector using the Novu notification platform.

## Cross-references

- G2P Bridge platform (core disbursement engine, partner API, beneficiary portal API, Celery pipeline)
- g2p-bridge-connectors repository
- SPAR (ID→FA mapper reference implementation)
- Novu (notification connector reference implementation)
- openg2p-fastapi-common (shared framework library, also pinned by git ref in the same image)
- Helm chart for G2P Bridge deployment
- Bank Connector Interface Guide (Tech Guides section)
- In-kind flows (geo resolver, agency allocator, warehouse allocator connectors)

## Notes for synthesis

- The rationale for the two-repo split is explicitly documented and historically grounded (the old `extensions/` folder problem); this is valuable for the entity rationale section.
- The factory + Initializer pattern is a concrete extensibility mechanism worth capturing in an entity page — it explains how zero-code-change connector swap works.
- The keyed vs. single-impl connector distinction is non-obvious and worth surfacing: keyed connectors support multi-bank or multi-registry deployments from a single image.
- The image provenance mechanism (OCI labels + direct_url.json) is unusually thorough and worth noting in deployment shape.
- The source is silent on how the Helm chart passes the `…_IMPL`/`…_IMPLS` env vars — worth flagging as a gap for the entity page.
- The connector interface method contracts (e.g. `check_funds`, `block_funds`, `initiate_payment` for bank connectors) are referenced but described in a separate Tech Guides document, not here.

## Links in the source

- [g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [g2p-bridge-connectors](https://github.com/OpenG2P/g2p-bridge-connectors)
