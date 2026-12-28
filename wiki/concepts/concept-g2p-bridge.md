---
title: G2P Bridge — Disbursement Subsystem
type: concept
slug: concept-g2p-bridge
sources:
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/bene-360-api/README.md
related:
  - entity-g2p-bridge-connectors
  - entity-bene-360-api
  - concept-openg2p-modules
  - concept-openg2p-platform
  - concept-openg2p-stack
tags:
  - g2p-bridge
  - disbursement
  - payments
  - dpi
  - celery
  - spar
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/bene-360-api/blob/08e7e34d2e0139ba148f450f70b9d677ba58a9d8/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

G2P Bridge is a standalone Digital Public Infrastructure (DPI) component that sits between upstream Social Protection Systems (and other G2P bulk benefit systems) and downstream Disbursement Service Providers (DSPs). It standardises the dispatch of benefits — digital cash, physical cash via field agents, goods, services, and combinations — across multiple payment rails. The Bridge is designed never to be forked by adopters: a standard, versioned core handles the disbursement pipeline state machine; all variation (bank integration, ID-to-account mapping, notification provider, geographic/agency/warehouse allocation) lives in separate connector packages selected entirely by configuration.

## Where it appears

**Connector layer:**
- [[entity-g2p-bridge-connectors]] — six Python connector packages: `bank-connectors` (bank integration), `mapper-connectors` (ID-to-account via SPAR), `notification-connectors` (Novu), `geo-resolver` (geographic allocation), `agency-allocator`, `warehouse-allocator`. Adopters implement the interface ABCs and deploy a derived image; the Bridge core is never modified.

**Core documentation:**
- [[source-gitbook-g2p-bridge-readme]] — standalone DPI component; upstream callers are PBMS and other Social Protection Systems; downstream targets are DSPs (banks, MFIs, mobile money operators).
- [[source-gitbook-g2p-bridge-features-cash-goods-and-services]] — five commodity types: digital cash, physical cash via field agents, goods, services, combinations.
- [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]] — fully asynchronous processing via Celery; `create_disbursements` REST API accepts batches; Celery workers handle processing stages independently.
- [[source-gitbook-g2p-bridge-deployment-helm-charts]] — single `openg2p-bridge` Helm chart deploys: Partner API (FastAPI/Gunicorn), Beneficiary Portal API, Celery Beat scheduler, Celery workers, Redis (Celery broker), PostgreSQL (Bridge-owned), Example Bank simulator.
- [[source-gitbook-g2p-bridge-development-technology-stack]] — Python 3.12, FastAPI, Celery with Redis broker, PostgreSQL, SQLAlchemy.
- [[source-gitbook-g2p-bridge-versions]] — version catalogue; `openg2p-bridge` (current) vs. `openg2p-g2p-bridge` (legacy, incompatible). Formal releases from `openg2p-bridge-1.0.0`.

**Testing:**
- [[source-gitbook-g2p-bridge-development-testing-regression-sanity-suite]] — L0 smoke, L1 contract, L2 end-to-end (cash flow + business-rule negatives + MT940 reconciliation). Runs against a live deployed Bridge.
- [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]] — G2P Bridge API penetration test + retest (June 2025); 7 initial vulnerabilities (1 high, 6 medium), all resolved.

**Schema contract:**
- [[entity-bene-360-api]] — the `bridgeProcessing[]` section of the Beneficiary 360 schema models the G2P Bridge's disbursement envelope data as a flat top-level array (not nested inside `programs[]`) to avoid duplicating per-envelope data per beneficiary. Workflow types are a discriminated union: `GoodsWorkflow`, `DigitalCashWorkflow`, `PhysicalCashWorkflow`.

**Analytics:**
- [[source-gitbook-g2p-bridge-deployment-dashboards]] — five Superset monitoring dashboards: disbursements, failures, reconciliation, SPAR mappings, Example Bank simulator activity. Uploaded manually (decoupled from Helm chart).

## Variants and decisions

**No-fork architecture**: The Bridge core is consumed as a library. Adopters build a minimal `FROM openg2p/openg2p-bridge-celery:<version>` Dockerfile installing only their connector package. The standard Helm chart is used as-is, with only the Celery `image.tag` overridden.

**Keyed vs. single-impl dispatch**: Bank and geo-resolver connectors use a `{key: dotted-class-path}` map enabling one deployment to support multiple banks or registries simultaneously. Mapper, notification, agency, and warehouse connectors use a single configured class.

**Example Bank simulator**: Bundled in the Helm chart (`example-bank/` folder) for demos and testing without a real bank. Enabled/disabled via chart values. See [[source-gitbook-g2p-bridge-deployment-deployment-of-example-bank]].

**Gap — core entity page**: The G2P Bridge monorepo (the core `g2p-bridge` repository containing the FastAPI server, Celery tasks, and PostgreSQL schema) has not been ingested as an entity page. The [[entity-g2p-bridge-connectors]] page covers the connector layer only. The core Bridge's data model, state machine (disbursement envelope → batch control → funds check/block/disburse → reconciliation), and full API surface are not yet represented in the wiki.

## Related concepts

- [[entity-g2p-bridge-connectors]]
- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-releases]]
