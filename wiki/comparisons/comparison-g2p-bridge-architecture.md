---
title: G2P Bridge Architecture
type: comparison
slug: comparison-g2p-bridge-architecture
sources:
  - raw/repos/g2p-bridge/README.md
  - raw/repos/g2p-bridge/core/api-docs/generated/openapi.json
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - entity-g2p-bridge
  - entity-g2p-bridge-connectors
  - concept-openg2p-modules
  - concept-partner-signing
  - concept-openg2p-stack
tags:
  - bridge
  - disbursement
  - connectors
  - celery
  - mt940
  - spar
  - payments
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/811d31fd753afb59d7125905aac05e7b8188f3dc/README.md
---
## Purpose

This page answers: what are the components of G2P Bridge, how do they divide responsibilities, and how does a country deploying Bridge customise it for a specific bank, payment network, or notification channel?

## Cluster

- **[[entity-g2p-bridge]]** — the stable, versioned core platform. Owns disbursement envelope and payment lifecycle, MT940 reconciliation, async Celery orchestration, and all API surfaces. Adopters do not fork this; they consume it as a published Docker image.
- **[[entity-g2p-bridge-connectors]]** — the deployment-variant layer. Provides pluggable adapter implementations for bank, mapper (SPAR), notification, geo-resolver, agency allocator, and warehouse allocator. Reference implementations ship here; adopters extend them or replace them without touching core.

## How they fit together

The Bridge core defines connector interfaces as abstract Python base classes. The connector repo provides reference implementations. At deploy time, the adopter's Celery image is a thin derived image that `pip install`s the selected connector packages on top of the standard Bridge Celery image. Active connectors are selected via environment variables (dotted class paths). The bridge core reads the env var at startup, imports the class, and dispatches calls to it at runtime. This means:

1. PBMS submits a disbursement envelope via `POST /create_disbursements` (Bridge Partner API, gated by signed JWT)
2. Celery workers process the envelope asynchronously — calling the bank connector to block funds, then initiate payment
3. The mapper connector (`SPARMapper`) resolves beneficiary IDs to financial account addresses via SPAR
4. The notification connector (`NovuNotifier`) sends status updates to beneficiaries
5. After settlement, the PBMS uploads an MT940 bank statement file; Celery workers parse and reconcile
6. Reconciliation status is readable via the Partner API status endpoints

The example bank (bundled in the core monorepo, enabled/disabled via Helm values) is a working reference implementation of the bank API contract — useful for demos and testing without a real bank. See [[source-gitbook-g2p-bridge-deployment-deployment-of-example-bank]].

The Beneficiary Portal API is a separate FastAPI application in the same monorepo, using standard user auth (not partner JWT). It surfaces disbursement history to individual beneficiaries.

## Distinctions

| Aspect | Bridge Core | Bridge Connectors |
|---|---|---|
| Versioning | Stable semver; released as Docker images and Helm chart | Installed at image build time; version tracks connector package tag |
| Modification required for adoption | None — consume as-is | Yes — write a connector class implementing the abstract interface |
| Owned state | DisbursementEnvelope, Disbursement, DisbursementBatchControl, AccountStatement | None — connectors are stateless adapters |
| API surfaces | Partner API, Bene Portal API, Example Bank API | None (Python package, no HTTP surface) |
| Auth model | Partner JWT (inbound), PKCS#12 signed (outbound to SPAR) | Inherits from core Celery worker calling context |

Dispatch mechanism: bank and geo connectors use keyed dispatch (a `{bank_code: class_path}` env var); all other connectors use a single configured implementation (one env var per connector type).

## Open questions

- The relationship between the Bridge core's Celery task definitions and the connector interfaces is not fully documented — specifically, whether connectors are called synchronously within Celery tasks or if they themselves schedule sub-tasks.
- How the G2P Bridge integrates with physical cash distribution (agency allocator, warehouse allocator) is described at the feature level ([[source-gitbook-g2p-bridge-features-cash-goods-and-services]]) but not at the connector API level in the ingested structural files.
- The `NovuNotifier` reference implementation consumes Novu as a notification platform — no documentation on the Novu deployment model in relation to Bridge exists in the ingested sources (only a standalone Novu deployment guide: [[source-gitbook-deployment-deployment-guide-deployment-of-novu]]).
