---
title: G2P Bridge Architecture — Core vs Connectors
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
  - concept-openg2p-deployment
  - concept-openg2p-stack
tags:
  - bridge
  - connectors
  - architecture
  - disbursement
  - spar
  - bank
  - payment
  - monorepo
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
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

This page answers: how do G2P Bridge core and G2P Bridge Connectors divide responsibilities, and how does a deployer customise a Bridge deployment for a national bank or local SPAR without forking the versioned platform?

## Cluster

- [[entity-g2p-bridge]] — the versioned, stable core platform: disbursement envelope and disbursement lifecycle management, async Celery processing, MT940 reconciliation, and three API surfaces (Partner API for PBMS callers, Bene Portal API for beneficiaries, Example Bank API as a bank-contract reference). Adopters do not fork this repo.
- [[entity-g2p-bridge-connectors]] — the deployment-variant layer: Python abstract base classes (interfaces) and reference implementations for bank integration, SPAR/mapper ID resolution, notifications, geo resolution, agency allocation, and warehouse allocation. Adopters extend or replace these without touching core.

## How they fit together

The Bridge core defines connector interfaces as abstract Python base classes. The `g2p-bridge-connectors` repo ships reference implementations. The Celery worker image is the integration point: the standard Bridge Celery image is extended per deployment with chosen connector packages installed via pip. Active implementations are selected by environment variable (dotted class path, e.g. `BANK_CONNECTOR_IMPLS={"EXAMPLE_BANK": "openg2p_g2p_bridge_connectors.bank.ExampleBankConnector"}`), not by code. Custom connectors depend only on the interface package from this repo, not on Bridge core.

```
PBMS  →  Bridge Partner API  (programme JWT auth)
                ↓
        Bridge Celery Beat   (scheduler)
                ↓
        Bridge Celery Worker (payment orchestration)
          ↙          ↓              ↘
BankConnector   SPARMapper    NotificationConnector
     ↓               ↓                  ↓
Sponsor Bank   SPAR (ID→Account)       Novu
```

Bridge also signs its own outbound SPAR resolve requests using a PKCS#12 keypair loaded by the `SPARMapper` connector — see [[concept-partner-signing]]. Reconciliation closes the loop: after the bank processes a batch, the PBMS uploads an MT940 bank statement to Bridge via `POST /upload_mt940`, which triggers async reconciliation via a Celery task.

Keyed connectors (bank, geo) dispatch by a config-supplied key (sponsor bank code, target registry name); single-impl connectors read a single dotted class path. Registering a new implementation is purely additive — no code changes to core or the connectors repo.

## Distinctions

| Dimension | G2P Bridge Core | G2P Bridge Connectors |
|---|---|---|
| **Versioning** | Stable, tagged releases; adopters consume by Docker tag | Reference implementations; adopters fork or write derived packages |
| **Extension model** | Not forked | Derived Docker image: `pip install <custom-connector>` atop the standard Celery image |
| **Source location** | `g2p-bridge` monorepo (7 previously separate repos consolidated) | `g2p-bridge-connectors` sister repo |
| **PyPI publication** | Not published (Docker image extension model) | Not published |
| **Deployment unit** | Three processes: Bridge API, Celery Beat, Celery Worker | Installed into Celery Worker image only |
| **Config surface** | `values.yaml`: envelope/disbursement config, auth, DB, Redis | Environment variables: dotted class paths per connector type |
| **Auth model** | Partner API: `JWTSignatureValidator`; Bene Portal: `AuthFactory` user auth | No auth — internal Celery task calls only |

## Open questions

- The `SPARMapper` connector is the reference SPAR integration. Could a deployer swap in a custom mapper that calls a national ID registry instead of SPAR? The interface contract (`MapperInterface`) suggests yes, but the implications for the Bridge → SPAR signing keypair are not documented.
- The `GeoResolver` dispatches by target registry (e.g., `FarmerGeoResolverImpl` for Farmer Registry). How is geo resolution used downstream in the disbursement flow — does it affect bank routing logic, or is it informational metadata carried in the disbursement record?
- The Example Bank API surface (5 POST endpoints) represents the API a compliant sponsor bank must expose. Is there a formal versioned API contract that banks use for certification, or is the example bank the de-facto specification?
- The monorepo consolidation note says seven repos were merged. Are there still any external consumers depending on the old individual repo URLs, and has the old GitHub location been deprecated in favour of GitLab?
