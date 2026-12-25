---
title: G2P Bridge Architecture — Core vs Connectors
type: comparison
slug: comparison-g2p-bridge-architecture
sources:
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - entity-g2p-bridge
  - entity-g2p-bridge-connectors
  - concept-openg2p-modules
  - concept-partner-signing
  - concept-openg2p-deployment
  - concept-openg2p-stack
  - concept-disbursement-lifecycle
  - source-gitbook-g2p-bridge-readme
  - source-gitbook-g2p-bridge-features-readme
  - source-gitbook-g2p-bridge-deployment-helm-charts
  - source-gitbook-g2p-bridge-deployment-onboarding-partners
  - source-gitbook-g2p-bridge-deployment-partner-signing-key
  - source-gitbook-g2p-bridge-development-technology-stack
  - source-gitbook-g2p-bridge-versions
tags:
  - bridge
  - connectors
  - architecture
  - disbursement
  - spar
  - bank
  - payment
created: 2026-09-13T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Purpose

This page answers: how do G2P Bridge core and G2P Bridge Connectors divide responsibilities, and how does a deployer customise a Bridge deployment for a national bank or local SPAR without forking the versioned platform? The core-side description draws on existing entity page and gitbook source summaries; entity-g2p-bridge was not in this synthesis batch.

## Cluster

- [[entity-g2p-bridge]] — the versioned, stable core platform: disbursement envelope and lifecycle management, async Celery processing, MT940 reconciliation, and three API surfaces (Partner API for PBMS callers, Bene Portal API for beneficiaries, Example Bank API as a bank-contract reference). Adopters do not fork this repo.
- [[entity-g2p-bridge-connectors]] — the deployment-variant layer: six independently-packaged Python connectors implementing the Bridge's extension points for bank integration, SPAR/mapper ID resolution, notifications, geo resolution, agency allocation, and warehouse allocation. Adopters extend or replace these without touching core.

## How they fit together

The Bridge core defines connector interfaces as abstract Python base classes. `g2p-bridge-connectors` ships six reference implementations packaged as separate Python wheels. The Celery worker image is the integration point: a standard Bridge Celery image is extended per deployment with chosen connector packages installed via pip. Active implementations are selected by environment variable (dotted class path, e.g. `BANK_CONNECTOR_IMPLS={"EXAMPLE_BANK": "openg2p_g2p_bridge_connectors.bank.ExampleBankConnector"}`), not by code changes. Custom connectors depend only on the interface package from this repo, not on Bridge core.

```
PBMS  →  Bridge Partner API  (programme JWT + JWS signature auth)
                ↓
        Bridge Celery Beat   (scheduler)
                ↓
        Bridge Celery Worker (payment orchestration)
          ↙          ↓              ↘
BankConnector   SPARMapper    NotificationConnector
     ↓               ↓                  ↓
Sponsor Bank   SPAR (ID→Account)       Novu
```

Bridge signs its own outbound SPAR resolve requests using a PKCS#12 keypair loaded by the `SPARMapper` connector — see [[concept-partner-signing]]. Reconciliation closes the loop: after the bank processes a batch, the PBMS uploads an MT940 bank statement to Bridge via `POST /upload_mt940`, which triggers async reconciliation via a Celery task.

Connectors fall into two dispatch patterns:

- **Keyed** (`bank`, `geo`): a `{key: dotted-class-path}` map lets one deployment support multiple banks or registries simultaneously. The dispatcher selects the implementation by sponsor bank code or target registry name.
- **Single-impl** (`mapper`, `notification`, `agency`, `warehouse`): one configured class handles all calls.

Registering a new implementation is purely additive — no code changes to core or the connectors repo. See [[source-gitbook-g2p-bridge-deployment-onboarding-partners]] for the partner-side key management required alongside any connector deployment.

## Distinctions

| Dimension | G2P Bridge Core | G2P Bridge Connectors |
|---|---|---|
| **Versioning** | Stable tagged releases; adopters consume by Docker tag | Reference implementations; adopters fork or write derived packages |
| **Extension model** | Not forked | Derived Docker image: `pip install <custom-connector>` atop the standard Celery image |
| **Source location** | `g2p-bridge` monorepo | `g2p-bridge-connectors` sister repo |
| **Deployment unit** | Three processes: Bridge API, Celery Beat, Celery Worker | Installed into Celery Worker image only |
| **Config surface** | `values.yaml`: envelope/disbursement config, auth, DB, Redis | Environment variables: dotted class paths per connector type |
| **Auth model** | Partner API: `JWTSignatureValidator`; Bene Portal: `AuthFactory` user auth | No auth — internal Celery task calls only |
| **PyPI publication** | Not published | Not published |
| **Statefulness** | Owns all disbursement lifecycle tables | Stateless translators; DTOs are the wire format; no tables |

## Open questions

- **Custom mapper replacing SPAR**: The `SPARMapper` connector is the reference SPAR integration. The `MapperInterface` abstract base class exists specifically to allow a deployer to substitute a different ID-to-account resolution service (e.g., a national ID registry or a custom account mapper) without touching Bridge core. Whether any production deployment has done so is not visible in the source materials.

- **Multiple mapper implementations**: The mapper connector uses the single-impl dispatch pattern — only one configured implementation handles all calls. It is unclear whether the Bridge supports simultaneous use of two ID-to-account resolution services (e.g., SPAR for one programme, a national mapper for another) within a single Celery worker, or whether this would require separate Bridge deployments.

- **Connector versioning contract**: The interfaces are defined in this repo and consumed by both the reference implementations and custom connector packages. The source materials do not specify whether breaking changes to an interface require a major version bump or simply a simultaneous update to all known consumers. The Python-wheel-based distribution means there is no formal published contract analogous to a versioned API spec.

- **Geo resolver target registry configuration**: The `GeoResolver` uses the keyed dispatch pattern with `target registry` as the key. The source materials show `FarmerGeoResolverImpl` as the reference. How the target-registry key maps to a specific geo resolver implementation — and whether a deployment with no Farmer Registry would configure a no-op implementation or simply omit the env var — is not documented in the available sources.
