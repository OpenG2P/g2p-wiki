---
title: 'G2P Bridge: Physical Organization of the Monorepo'
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-physical-organization
sources:
  - gitbook/products/g2p-bridge/design-specifications/physical-organization.md
related: []
tags:
  - g2p-bridge
  - monorepo
  - architecture
  - deployment
  - ci
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 31df2fea6df71fe3d0701d7a246360e2e629cd048b448166db993562c8b3542d
source_urls:
  - >-
    https://docs.openg2p.org/products/g2p-bridge/design-specifications/physical-organization
---
## Origin

GitBook documentation page at `gitbook/products/g2p-bridge/design-specifications/physical-organization.md`, part of the G2P Bridge design specifications section.

## Summary

The G2P Bridge source code is consolidated into a single monorepo at `github.com/OpenG2P/g2p-bridge`, merging what were previously seven separate repositories into five top-level folders ([`core/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/core), [`example-bank/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/example-bank), [`docker/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/docker), [`deployment/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment), [`test/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/test)). The `openg2p-g2p-bridge-` prefix was stripped from folder and file names but intentionally preserved in Python package names, Docker image names, and Helm `Chart.yaml` names. Pluggable connectors (bank, mapper, notification, geo, agency, warehouse) were extracted to a separate `g2p-bridge-connectors` repo to allow adopters to extend without forking. CI runs via GitHub Actions using OpenG2P's central Helm and Docker packaging pipeline; Python packages are not published to PyPI and connectors are pulled by git ref at image build time.

## Key claims

- The G2P Bridge is a monorepo at `github.com/OpenG2P/g2p-bridge`; seven previously separate repositories are now folders within it.
- The `openg2p-g2p-bridge-` prefix is stripped from folder/file names inside the repo but kept intact in Python package names (e.g., `openg2p_g2p_bridge_models`), Docker image names, and Helm `Chart.yaml` names.
- [`core/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/core) contains five components: `partner-api`, `bene-portal-api`, `celery-beat-producers`, `celery-workers`, and `models` (shared library).
- `partner-api` serves partner/upstream systems (e.g., PBMS) over FastAPI REST and uses **in-process local JWS** for partner signature validation — not an external auth service.
- `bene-portal-api` serves the OpenG2P Beneficiary Portal and is secured via an access token from an identity provider.
- `celery-beat-producers` must run as a **single replica** (not horizontally scaled); `celery-workers` are horizontally scalable.
- The Celery beat producer and workers ship in a **single Docker image** (`openg2p/openg2p-bridge-celery`); the Helm chart distinguishes beat vs. worker by configuration.
- [`example-bank/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/example-bank) contains a fictitious Sponsor Bank simulator used only for demos — it is explicitly **not for production**.
- [`deployment/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment) holds a single consolidated Helm chart `charts/openg2p-bridge` that includes both Bridge and Example Bank, with the Example Bank toggled via `exampleBank.enabled`.
- [`test/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/test) contains a `sanity/` regression suite covering API, full e2e cash flow, business-rule negatives, and MT940 reconciliation-error checks.
- Connectors (bank, mapper, notification, geo, agency, warehouse) live in `github.com/OpenG2P/g2p-bridge-connectors`, not in the main repo; they are pulled by `G2P_BRIDGE_CONNECTORS_REF` at Docker image build time.
- Python packages are **not published to PyPI**; images build core from local source and connectors from git ref.
- Images are published to Docker Hub under `openg2p/openg2p-bridge-*`; the Helm chart is published to the shared OpenG2P Helm repository.

## Terminology introduced

- **partner-api** — the FastAPI service pod through which upstream partner systems (e.g., PBMS) submit disbursement instructions to the Bridge.
- **bene-portal-api** — the FastAPI service pod serving the OpenG2P Beneficiary Portal.
- **celery-beat-producers** — the single-replica pod responsible for emitting periodic Celery beat tasks.
- **celery-workers** — horizontally scalable pods that execute beat tasks (balance checks, fund blocking, payment initiation, MT940 reconciliation, in-kind geo/warehouse/agency tasks).
- **example-bank** — a fictitious Sponsor Bank simulator bundled in the repo for demos only; explicitly not production software.
- **g2p-bridge-connectors** — a separate repository hosting pluggable connectors (bank, mapper, notification, geo, agency, warehouse) that extend Bridge without forking the platform repo.
- **G2P_BRIDGE_CONNECTORS_REF** — the Docker build argument controlling which git ref of connectors is bundled into the Celery image.
- **in-process local JWS** — the partner signature validation mechanism used by `partner-api`, executed in-process rather than delegated to an external auth service.
- **exampleBank.enabled** — the Helm values toggle that includes or excludes the Example Bank from a Bridge deployment.

## Cross-references

- G2P Bridge (main platform module)
- PBMS (Program and Benefit Management System) — referenced as an example upstream partner system calling `partner-api`
- OpenG2P Beneficiary Portal — served by `bene-portal-api`
- g2p-bridge-connectors repository
- OpenG2P Helm repository
- Helm & Docker Versioning Strategy and CI (separate design specification page)
- Partner APIs → Authentication section (separate design specification page)
- Connectors & Extensibility (separate design specification page)

## Notes for synthesis

- The document states seven separate repos were consolidated but only five folders are described in the layout table; the seventh may be accounted for by the split of `openg2p-g2p-bridge-deployment` + `openg2p-g2p-bridge-example-bank-deployment` both mapping to the single [`deployment/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment) folder (noted in the Origin repo column).
- The in-process JWS authentication for `partner-api` is architecturally notable and differs from the IdP token approach used by `bene-portal-api`; synthesis of an entity page should surface this contrast clearly.
- The single-replica constraint on `celery-beat-producers` is an operational requirement that should be captured in deployment documentation and any entity page for G2P Bridge.
- The separation of connectors into `g2p-bridge-connectors` is an explicit extensibility decision; the rationale (platform stays standard and versioned; adopters extend without forking) should be carried in the entity page rationale section.

## Links in the source

- [g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [g2p-bridge-connectors](https://github.com/OpenG2P/g2p-bridge-connectors)
