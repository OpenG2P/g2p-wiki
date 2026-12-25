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
  - repository-structure
  - architecture
  - ci
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: d00ba371ccffee18a23d06a2199de18d082be1906e3516feaaa502a568258575
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/design-specifications/physical-organization
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/physical-organization.md`, documenting the physical source code layout of the `g2p-bridge` monorepo.

## Summary

The G2P Bridge source code is consolidated into a single GitHub repository (`OpenG2P/g2p-bridge`), replacing what were previously seven separate repositories. Each former repo becomes a top-level folder ([`core/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/core), [`example-bank/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/example-bank), [`docker/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/docker), [`deployment/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment), [`test/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/test)) with its internal structure preserved. The `openg2p-g2p-bridge-` prefix is stripped from folder and file names but intentionally retained in Python package names, Docker image names, and Helm chart names. Pluggable connectors (bank, mapper, notification, geo, agency, warehouse) were extracted into a separate repository (`g2p-bridge-connectors`) so the platform repo stays stable and adopters can extend without forking. CI runs on GitHub Actions, publishing images to GitLab Container Registry and the Helm chart to `openg2p/charts`; Python packages are not published to PyPI.

## Key claims

- Seven previously separate repositories were merged into the single `OpenG2P/g2p-bridge` monorepo.
- The [`core/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/core) folder contains five components: `models` (library), `partner-api`, `bene-portal-api`, `celery-beat-producers`, and `celery-workers`.
- `celery-beat-producers` must run as a **single replica**; all other service pods may scale horizontally.
- The beat producer and workers ship as a single Docker image (`openg2p/openg2p-bridge-celery`); the Helm chart selects the run mode (beat vs worker) via configuration.
- The [`deployment/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment) folder contains one consolidated Helm chart (`charts/openg2p-bridge`) that covers Bridge plus the Example Bank, toggled by `exampleBank.enabled`.
- Pluggable connectors were moved to a separate repo (`g2p-bridge-connectors`) and are pulled into the Celery image at build time by git ref (`G2P_BRIDGE_CONNECTORS_REF`).
- The Example Bank ([`example-bank/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/example-bank)) is a reference simulator only — not for production use; it self-seeds a treasury account on migrate.
- CI uses a central shared OpenG2P Helm & Docker packaging pipeline; per-image `docker-build-*` and `helm-publish` Actions are retired.
- External OpenG2P libraries (`openg2p-fastapi-common`, `openg2p-spar-models`) are overridable via git-ref build args.
- The [`test/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/test) folder contains the `sanity/` regression suite covering API, e2e cash flow, business-rule negatives, and MT940 reconciliation-error checks.

## Terminology introduced

- **monorepo** — the single `g2p-bridge` repository that consolidated seven prior repos.
- **partner-api** — FastAPI service handling disbursement instructions from upstream systems (e.g. PBMS), secured via in-process local JWS partner signature validation.
- **bene-portal-api** — FastAPI service for the OpenG2P Beneficiary Portal, secured via identity provider access token.
- **celery-beat-producers** — single-replica pod that emits periodic Celery task beats.
- **celery-workers** — horizontally scalable pod executing Celery tasks (balance check, block funds, payment initiation, MT940 reconciliation, in-kind geo/warehouse/agency tasks).
- **Example Bank** — reference Sponsor Bank simulator for demos and end-to-end testing; not production-grade.
- **g2p-bridge-connectors** — separate repository housing pluggable connector implementations (bank, mapper, notification, geo, agency, warehouse).
- **G2P_BRIDGE_CONNECTORS_REF** — build argument controlling which git ref of `g2p-bridge-connectors` the Celery image pulls at build time.
- **openg2p-g2p-bridge-celery** — the shared Docker image for both beat producer and celery worker roles.
- **sanity suite** — regression test collection in `test/sanity/` covering API, full e2e cash flow, business-rule negatives, and MT940 reconciliation errors.

## Cross-references

- G2P Bridge core platform (`OpenG2P/g2p-bridge` repository)
- G2P Bridge Connectors (`OpenG2P/g2p-bridge-connectors` repository)
- OpenG2P PBMS (referenced as an upstream partner system calling partner-api)
- OpenG2P Beneficiary Portal (consumer of bene-portal-api)
- `openg2p-fastapi-common` and `openg2p-spar-models` (external OpenG2P libraries used as build dependencies)
- OpenG2P central Helm & Docker packaging pipeline (shared CI infrastructure)
- `openg2p/charts` Helm registry (chart publication target)
- GitLab Container Registry (Docker image publication target)
- Connectors & Extensibility design spec (referenced for connector architecture detail)
- Versions page and Helm & Docker Versioning Strategy doc (referenced for CI versioning detail)

## Notes for synthesis

- The single-replica constraint on `celery-beat-producers` is a meaningful operational fact that entity and deployment pages should carry.
- The connector extraction into `g2p-bridge-connectors` is a deliberate extensibility design decision — adopters extend via that repo rather than forking the platform repo. Worth capturing in rationale for the entity page.
- Python packages are intentionally **not** on PyPI; this is a non-obvious deployment fact relevant to anyone trying to consume the library independently.
- The naming convention (prefix stripped in folders/files, retained in Python/Docker/Helm names) is a potential source of confusion for new contributors and worth a note in any entity page.

## Links in the source

- [g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [g2p-bridge-connectors](https://github.com/OpenG2P/g2p-bridge-connectors)
