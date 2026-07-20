---
title: G2P Bridge Connectors
type: entity
slug: entity-g2p-bridge-connectors
commit_sha: 811d31fd753afb59d7125905aac05e7b8188f3dc
sources:
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - entity-g2p-bridge
tags:
  - bridge
  - connectors
  - payments
  - extensibility
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/811d31fd753afb59d7125905aac05e7b8188f3dc/README.md
---
## Purpose

`g2p-bridge-connectors` is the deployment-variant layer for the G2P Bridge platform. Where the Bridge core handles disbursement orchestration, cycle management, and Celery job scheduling, the connector layer handles the parts that differ per country or deployment: which bank to call, how to resolve a beneficiary ID to a payment account (via a mapper/SPAR), how to send notifications, how to geolocate a beneficiary, and how to route cash-in-kind through an agency or warehouse. Each connector type is a separate Python package exposing an abstract interface; this repo ships the reference implementations that any adopter can use as-is or replace without touching core.

## Public surface

No HTTP API. The public surface is a set of Python abstract base classes (interfaces) and their reference implementations, one package per connector type:

- **bank-connectors** — `BankConnectorInterface`, dispatched by sponsor bank code (keyed map). Reference impl: `ExampleBankConnector`.
- **mapper-connectors** — `MapperInterface`, single configured implementation. Reference impl: `SPARMapper` (calls SPAR for ID→account resolution).
- **notification-connectors** — `NotificationInterface`, single configured implementation. Reference impl: `NovuNotifier`.
- **geo-resolver** — `GeoResolver`, dispatched by target registry (keyed map). Reference impl: `FarmerGeoResolverImpl`.
- **agency-allocator** — `AgencyAllocator`, single configured implementation. Reference impl: `AgencyAllocatorRefImpl`.
- **warehouse-allocator** — `WarehouseAllocator`, single configured implementation. Reference impl: `WarehouseAllocatorRefImpl`.

Each package also exports the DTOs (request/response types) that callers and implementors share, so custom connector packages can depend on this repo for the interface contract without depending on core.

The dispatch mechanism is config-driven: keyed connectors (`bank`, `geo`) read a `{key: dotted-class-path}` env var (`…_IMPLS`) and dispatch by bank code or target registry; single-impl connectors read a single dotted class path (`…_IMPL`). Registering a new implementation is purely additive — no code changes to core or this repo.

## Data model

No owned database schema. Connectors are stateless adapters that translate Bridge-internal DTOs into calls to external systems (bank APIs, SPAR, Novu) and return typed responses. All persistent state lives in the Bridge core's data store.

## Rationale

The Bridge core is designed as a standard, versioned, open-source product that program operators are expected to consume unmodified. The connector split exists precisely so adopters never need to fork core to integrate a national bank, a country-specific registry, or an alternative notification service. The three-layer extension model (interface in core → reference impl here → custom impl as a derived image layer) makes the extension surface explicit and auditable: the only thing an adopter needs to write is the class implementing the abstract interface, packaged and pip-installed atop the standard Celery image.

The choice of config-driven dispatch (dotted class paths resolved at startup) rather than a plugin registry or entry-point mechanism keeps the factory logic simple and makes the active connector set visible from env vars alone — important for auditability in G2P deployments.

## State and lifecycle

Not applicable — connectors carry no lifecycle state.

## Dependencies

**Internal (OpenG2P):**
- G2P Bridge core — the core defines the connector interfaces; this repo implements them. The Celery image pulls connectors at build time via `G2P_BRIDGE_CONNECTORS_REF`.
- SPAR — consumed by `SPARMapper` to resolve beneficiary IDs to payment accounts.
- Farmer Registry — consumed by `FarmerGeoResolverImpl` to resolve geo data for farmer-targeted disbursements.

**External:**
- Novu — notification delivery platform, consumed by `NovuNotifier`.
- Sponsor bank APIs — consumed by bank connector implementations (each bank's API differs; `ExampleBankConnector` is a stub/reference).

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — the `SPARMapper` connector is the component that performs ID-to-account lookup in this flow; Bridge core calls it during payment preparation.
- Bridge disbursement → bank connector → sponsor bank — no flow page exists yet.
- Bridge notification dispatch → notification connector → Novu — no flow page exists yet.

## Deployment shape

Not deployed as a standalone service. Connector packages are installed into the Bridge's Celery worker image. The recommended pattern is a thin derived image:

```
FROM registry.gitlab.com/openg2p/g2p-bridge/g2p-bridge/celery:<version>
COPY <connector-package> /conn
RUN pip install /conn
```

Active implementations are selected via env vars in the Helm values file for the Celery deployment; all other Bridge images (API, scheduler, etc.) remain the standard unmodified builds. This means a connector upgrade is a Celery image tag bump, not a platform release.

## Where to read deeper

- `raw/repos/g2p-bridge-connectors/README.md` — full interface table, config env vars with defaults, step-by-step guide to writing and deploying a custom connector.
