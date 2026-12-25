---
title: G2P Bridge Connectors
type: entity
slug: entity-g2p-bridge-connectors
commit_sha: 2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b
sources:
  - raw/repos/g2p-bridge-connectors/README.md
related: []
tags:
  - bridge
  - connectors
  - disbursement
  - python
  - pluggable
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
input_hash: f59be23c6737e92a4073dbf9baef3ef9c2a59f0a198fc48ea3a51e2a6f3024fc
---
## Purpose

`g2p-bridge-connectors` is the reference connector library for the OpenG2P G2P Bridge — a collection of six independently-packaged Python connectors that implement the Bridge's extension points for bank integration, ID-to-account mapping, beneficiary notification, geographic resolution, agency allocation, and warehouse allocation. Its defining characteristic is that it is **the place deployment variation lives**: the Bridge core product is static and versioned, while everything that differs from one country or institution to another is expressed as a connector implementation here, selected entirely by configuration at deploy time.

## Public surface

This repo does not expose HTTP endpoints. Its public surface is six Python abstract interfaces that adopters implement, and six reference implementations the Bridge ships with by default:

| Package | Interface | Reference impl | Dispatch key |
|---|---|---|---|
| `bank-connectors` | `BankConnectorInterface` | `ExampleBankConnector` | sponsor bank code |
| `mapper-connectors` | `MapperInterface` | `SPARMapper` | config (single) |
| `notification-connectors` | `NotificationInterface` | `NovuNotifier` | config (single) |
| `geo-resolver` | `GeoResolver` | `FarmerGeoResolverImpl` | target registry |
| `agency-allocator` | `AgencyAllocator` | `AgencyAllocatorRefImpl` | config (single) |
| `warehouse-allocator` | `WarehouseAllocator` | `WarehouseAllocatorRefImpl` | config (single) |

Connectors fall into two dispatch patterns: **keyed** (bank, geo) where a `{key: dotted-class-path}` map lets one deployment support multiple banks or registries simultaneously, and **single-impl** (mapper, notification, agency, warehouse) where one configured class handles all calls. Adopters writing custom connectors depend on these packages for the interface ABCs and their DTOs; they never need to touch the Bridge core or this repo's factory code. Full interface signatures are in the per-package source under `raw/repos/g2p-bridge-connectors/`.

## Data model

These packages own no database tables. Their shared data contracts are DTO classes (e.g. `CheckFundsResponse`, `BlockFundsResponse`) defined alongside the interface ABCs in each package. These DTOs are the wire format between the Bridge Celery tasks and whatever external system the connector wraps. The absence of a data model is intentional: connectors are stateless translators; state lives in the Bridge core's tables.

## Rationale

The README states the design rationale explicitly: the G2P Bridge core is a **standard, versioned, open-source product** and must not be forked by adopters. At the same time, every real deployment requires at minimum a different bank integration, and often a different notification provider, ID mapper, or geo resolver. The solution is to isolate all variation into connector packages that live outside core and are layered onto the published Bridge image at build time.

Three properties make this work in practice:
- **Core consumed as a library** — the Bridge Celery image pulls connector packages from this repo by git ref (`G2P_BRIDGE_CONNECTORS_REF`), so core is never modified.
- **Config-driven selection** — factories resolve the active implementation from env vars (`…_IMPL` / `…_IMPLS`), so swapping a connector is an env var change, not a code change.
- **Additive extension** — a custom connector is a separate package layered onto the published image via a two-line `FROM` Dockerfile; it does not require editing core or this repo.

## State and lifecycle

No state machine. Connectors are instantiated at Celery worker startup and remain live for the worker's lifetime. The factory pattern means that if `…_IMPL` / `…_IMPLS` env vars change, the new implementation takes effect on next worker restart. There is no hot-reload or dynamic connector switching within a running process.

## Dependencies

**Internal (OpenG2P):**
- G2P Bridge core (`g2p-bridge`) — defines the Celery tasks that call into these connectors; this repo's packages are dependencies of the Bridge Celery image
- SPAR — the `SPARMapper` reference implementation resolves ID-to-account mappings via the SPAR Address Resolution service

**External:**
- **Novu** — notification delivery platform; `NovuNotifier` wraps the Novu API
- **Sponsor banks** — `ExampleBankConnector` illustrates the interface; production deployments replace it with bank-specific implementations
- **Python / pip** — packages are standard Python wheels; no special runtime beyond CPython

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — Bridge → SPAR Address Resolution Flow; the `SPARMapper` connector in this repo is the component that calls SPAR during ID-to-account lookup
- Bank funds check and block flow — Bridge Celery tasks call `BankConnectorInterface.check_funds` / `block_funds` / `disburse_funds` for each payment batch — no flow page exists yet
- Beneficiary notification flow — `NotificationInterface` is called post-disbursement to alert beneficiaries — no flow page exists yet

## Deployment shape

The connectors ship as Python packages, not as independent services. At build time, the Bridge Celery image installs them from this repo at the git ref pinned in `G2P_BRIDGE_CONNECTORS_REF`. Adopters who need a custom connector build a **derived image**: a minimal `FROM openg2p/openg2p-bridge-celery:<version>` Dockerfile that installs only their connector package and sets the relevant `…_IMPL` env var. All other Bridge services (API, scheduler, DB migrations) continue using the standard, unmodified images. The standard Bridge Helm chart is used as-is, with only the Celery `image.tag` overridden.

## Where to read deeper

- [`raw/repos/g2p-bridge-connectors/README.md`](https://github.com/OpenG2P/g2p-bridge-connectors/blob/develop/README.md) — connector table, config env vars, step-by-step custom connector guide, and design rationale; the most complete structural document available
- G2P Bridge core repo (`g2p-bridge`) — defines the Celery task signatures that invoke these interfaces and owns the `Initializer` / factory infrastructure
- Per-package source under `raw/repos/g2p-bridge-connectors/<package>/` — interface ABCs and DTO definitions (not present in current ingest; worth pulling for the full method signatures)
