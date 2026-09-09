---
title: G2P Bridge Architecture — Core and Connectors
type: comparison
slug: comparison-g2p-bridge-architecture
sources:
  - raw/repos/g2p-bridge/README.md
  - raw/repos/g2p-bridge/core/api-docs/generated/openapi.json
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    raw/repos/g2p-bridge/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - concept-disbursement-lifecycle
  - concept-openg2p-modules
  - concept-openg2p-stack
  - entity-g2p-bridge
  - entity-g2p-bridge-connectors
  - source-gitbook-g2p-bridge-readme
  - source-gitbook-g2p-bridge-versions
  - source-gitbook-g2p-bridge-deployment-helm-charts
  - source-gitbook-g2p-bridge-deployment-onboarding-partners
tags:
  - g2p-bridge
  - architecture
  - comparison
  - connectors
  - monorepo
  - disbursement
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/811d31fd753afb59d7125905aac05e7b8188f3dc/README.md
---
## Purpose

This page answers: how do the G2P Bridge core (`g2p-bridge` monorepo) and the connector layer (`g2p-bridge-connectors` sister repo) divide responsibilities, and what is the intended extension mechanism for deployment-specific customisation?

## Cluster

- [[entity-g2p-bridge]] — the versioned, stable Bridge core: Partner API (envelope/disbursement lifecycle, MT940 upload), Bene Portal API (beneficiary self-service), Celery workers (async bank processing), Example Bank (reference bank simulator), Docker images, and Helm chart — all in one consolidated monorepo.
- [[entity-g2p-bridge-connectors]] — the pluggable adapter layer: six connector types (bank, mapper/SPAR, notification, geo-resolver, agency-allocator, warehouse-allocator), each as an independent Python package with an abstract interface and a reference implementation.
- **Example Bank** — a third component within the core monorepo: a reference simulator of a compliant sponsor bank API. Not a connector — it IS the bank-side endpoint that bank connectors call against. Used for development, testing, and demonstrations without a real bank.

## How they fit together

The Bridge core defines abstract connector interfaces and dispatches to them at runtime via config-driven dotted-class-path resolution in env vars. [[entity-g2p-bridge-connectors]] ships reference implementations of those interfaces; a deployment operator chooses to use the reference implementations as-is or replace them with country-specific custom implementations.

The extension mechanism is an image-layer pattern:
1. The Bridge publishes a versioned Celery Docker image.
2. An operator writes a custom connector class implementing the relevant abstract interface.
3. The operator packages it and builds a derived image: `FROM g2p-bridge/celery:<version>` + `pip install <custom-connector>`.
4. The Helm values file for the Celery deployment selects the active implementation via env vars.

The Bridge core code never changes for a connector change. No forking. No PR to the core repo. The active connector set is visible from env vars in the Helm release — auditable by operators.

The connector packages also export their DTOs (request/response types), so a custom connector package can depend on `g2p-bridge-connectors` for the interface contract without depending on the core. This makes interface versioning explicit.

## Distinctions

| Dimension | G2P Bridge Core (`g2p-bridge`) | G2P Bridge Connectors (`g2p-bridge-connectors`) |
|---|---|---|
| Role | Stable platform; defines interfaces; orchestrates disbursement lifecycle | Extension layer; implements interfaces; handles country/bank-specific logic |
| Structure | Consolidated monorepo (API, Celery, Docker, Helm, Example Bank, functional tests) | Sister repo; one Python package per connector type |
| HTTP API | Partner API (~9 POST endpoints) + Bene Portal API (2 POST endpoints) | No HTTP API — Python abstract base classes only |
| Deployment | Full Helm chart (all Bridge services in one chart) | Installed into Celery image at build time; no standalone chart |
| Extension mechanism | Defines connector interfaces | Implements and ships reference implementations |
| PyPI | Not published (local pip install via Docker build context) | Not published |
| Versioning | Semantic versions (e.g., `1.0.0`); develop builds `0.0.0-develop.<n>` | Consumed via git ref pinned in the Celery image build |
| Auth model | Partner API: JWTSignatureValidator (machine-to-machine); Bene Portal: AuthFactory (user) | N/A — library code; no auth surface |

**Example Bank position**: The Example Bank API lives in the core monorepo but represents the opposite side of the bank connector interface — it is the bank endpoint that connectors call, not a connector itself. It exposes 5 POST endpoints (`check_funds`, `block_funds`, `initiate_payment`, `generate_account_statement`, USSD). It is enabled or disabled via the Helm chart flag; it should never be used in production.

**Monorepo consolidation rationale**: Seven previously separate repos (models, API, celery, docker, helm, example bank, functional tests) were merged into one because they were always released together but had separate CI pipelines and version strings, creating coordination overhead. The connector layer was deliberately kept separate so adopters never need to touch the core repo.

## Open questions

- The exact interface signatures (method names, parameter types, return types) for each connector abstract base class are in `g2p-bridge-connectors` source but were not included in the ingested structural files. Point at `raw/repos/g2p-bridge-connectors/README.md` for the current interface table.
- How connector package versioning aligns with Bridge core releases is not documented in ingested sources. If a Bridge core release changes an interface signature, custom connectors must be updated — the migration story is not described.
- The dispatch mechanism for keyed connectors (bank connectors dispatch by sponsor bank code; geo-resolvers dispatch by target registry) uses a `{key: dotted-class-path}` env var map. What happens when a key is not found in the map is not visible from the README summary.
