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
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: bf5e65c30623cd8b068ab6bf9f61f90b0d1b935a2a6f24cbbdf5dab055211cec
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/connectors-and-extensibility
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/connectors-and-extensibility.md`, describing the connector extensibility architecture of the G2P Bridge platform.

## Summary

The G2P Bridge achieves deployment-time variability — different sponsor banks, notifiers, mappers, and in-kind allocators — through a pluggable connector model that keeps the core platform immutable. The platform (`g2p-bridge` repo) and the reference connector implementations (`g2p-bridge-connectors` repo) are split so adopters can supply their own connectors without forking core. Connectors are baked into the published Celery base image via git ref at build time, and selected at runtime by config-driven factory dispatch (environment variables naming dotted-class paths). Adopters build a thin derived image (`FROM <celery image>` + their connector package) and override only a config env var — no code changes anywhere in the platform. The exact connectors commit baked into each image is recorded as an OCI label and a PEP 610 `direct_url.json`, making every build reproducible and auditable.

## Key claims

- The Bridge has six connector types: bank, mapper (ID→FA), notification, geo resolver, agency allocator, and warehouse allocator.
- All platform code (disbursement engine, APIs, Celery pipeline, data model) is identical across deployments; only connectors vary.
- Before the split, connectors lived in `extensions/` inside `g2p-bridge`; adopters had to fork the entire repo to change a connector, making upstream merges and support impractical.
- The `g2p-bridge` platform repo is never forked by adopters; `g2p-bridge-connectors` is safe to fork or copy.
- The Celery image installs connectors from `g2p-bridge-connectors` by git ref (e.g. `develop`) at build time; CI resolves the ref to a commit SHA and passes that SHA as the build arg, making the build reproducible.
- Single-implementation connectors are selected via a `…_IMPL` env var; keyed connectors (bank, geo) use a `…_IMPLS` JSON map dispatching by key (e.g. sponsor bank code, target registry name).
- The connectors commit SHA is stamped as OCI label `org.openg2p.pin.g2p-bridge-connectors-ref` and also available as PEP 610 `direct_url.json` inside the image.
- The adopter integration contract is: implement the interface → install onto the base image → name the class in config → deploy with the standard Helm chart overriding only the Celery image tag.

## Terminology introduced

- **connector** — a pluggable implementation of one integration point (bank, mapper, notifier, geo resolver, agency allocator, warehouse allocator) that legitimately varies per deployment.
- **Initializer** — a per-connector-package object that registers the configured implementation into the framework's component lookup at startup.
- **factory** — a per-connector-package object that returns whichever implementation was registered, looked up by interface (single-impl) or dispatch key (keyed).
- **keyed connector** — a connector type (bank, geo) where multiple implementations coexist, each registered under a string key (e.g. sponsor bank code); the factory dispatches by key at runtime.
- **`…_IMPL` / `…_IMPLS`** — environment variable naming conventions for selecting a connector implementation (single class path vs. JSON key→class-path map).
- **extend-the-base-image pattern** — the adopter deployment model: `FROM <celery image>` + `pip install <their connector>` + config override, never touching core.
- **`org.openg2p.pin.g2p-bridge-connectors-ref`** — OCI image label recording the exact connectors commit SHA baked into a published Celery image.
- **PEP 610 `direct_url.json`** — pip's VCS-install record inside the image, carrying the same connectors commit SHA as the OCI label.

## Cross-references

- G2P Bridge platform (`g2p-bridge` repo)
- G2P Bridge connectors (`g2p-bridge-connectors` repo)
- Example Bank (reference bank connector bundled with the platform)
- SPAR mapper (reference ID→FA mapper in the connectors repo)
- Novu notifier (reference notification connector)
- Farmer geo resolver (reference geo resolver)
- `openg2p-fastapi-common` (framework dependency installed by the same git-ref mechanism)
- G2P Bridge Helm chart
- Bank Connector Interface Guide (Tech Guides section)

## Notes for synthesis

- The motivation for the platform/connector split is explicitly documented here (prior fork-the-world problem); this rationale should be carried into the entity page for G2P Bridge.
- The config env var names and their default implementations are enumerated in a table — useful for the entity page's deployment shape / configuration surface section, but should be pointed at rather than duplicated.
- The OCI label and PEP 610 traceability mechanism is a non-obvious operational detail worth surfacing in the entity page's deployment shape section.
- No mention of how connector interface versioning or breaking changes are managed when the platform version advances — a gap worth tracking.
