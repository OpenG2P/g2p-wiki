---
title: Shared Platform Services
type: comparison
slug: comparison-shared-services
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/id-generator/docs/functional-specs.md
  - raw/repos/id-generator/docs/technical-architecture.md
  - raw/repos/master-data-service/README.md
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/awe/README.md
  - raw/repos/iam-service/docs/staff-portal-sso-login-flow.md
related:
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - concept-iam-rbac
  - concept-approval-workflow
  - concept-openg2p-security
  - entity-audit-manager
  - entity-id-generator
  - entity-master-data-service
  - entity-keycloak-init
  - entity-awe
  - entity-iam-service
  - source-gitbook-deployment-openg2p-commons-helm-chart
tags:
  - shared-services
  - commons
  - audit
  - id-generator
  - master-data
  - keycloak
  - iam
  - awe
  - infrastructure
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/master-data-service/blob/6daf634a199e62ecf99338f1e024b1f71474f026/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/docs/staff-portal-sso-login-flow.md
---
## Purpose

This page describes the supporting services that underpin the OpenG2P platform and are shared across domain modules (Registry, PBMS, SPAR, G2P Bridge). These services are not part of the delivery chain themselves — they provide identity, audit, workflow, data, and ID functions that individual modules consume rather than own.

## Cluster

- [[entity-audit-manager]] — centralised audit event sink; all platform services submit CloudEvents here; 7-year retention via monthly PostgreSQL partitioning
- [[entity-id-generator]] — pre-generated unique ID pools; independent pool per ID type (farmer, household, national ID, etc.); registry modules claim IDs at enrollment
- [[entity-master-data-service]] — shared geo hierarchy (country → region → district → block → village) and partner reference data; consumed by registries, PBMS, G2P Bridge, and SPAR
- [[entity-keycloak-init]] — one-shot IAM bootstrapping Job; creates Keycloak realms, clients, roles, and seed users; runs once per Helm release revision
- [[entity-iam-service]] — authentication backbone; three portal APIs (staff, agent, beneficiary) sharing one `iam-core` library; owns OIDC provider config, session storage, and staff portal application catalog
- [[entity-awe]] — approval workflow engine; deployed once per environment (via commons-services); consumed by multiple modules for change-request and policy-change approval flows

## How they fit together

These services form two logical sublayers based on runtime behaviour:

**Infrastructure bootstrapping** (Kubernetes Jobs, not long-lived services):
[[entity-keycloak-init]] runs once per Helm release revision to create Keycloak entities. Each module's `iam-register` hook job calls [[entity-iam-service]] at post-install time to self-register its permission catalog. Both are ephemeral: they start, do their work, and exit. Their outputs (Keycloak clients, IAM permission rows) persist in external systems.

**Runtime shared services** (long-lived, always running):
[[entity-audit-manager]], [[entity-id-generator]], [[entity-master-data-service]], [[entity-iam-service]], and [[entity-awe]] are persistent services that individual modules call at runtime. Their deployment is managed centrally — either by the `openg2p-commons` Helm chart (infrastructure tier) or by `commons-services` (shared application tier). See [[source-gitbook-deployment-openg2p-commons-helm-chart]] for the two-chart commons structure.

No shared service calls another shared service in a dependency cycle. [[entity-audit-manager]] is a leaf (nothing in the platform calls the Audit Manager as a dependency; only other services submit events to it). [[entity-id-generator]] is similarly a leaf. [[entity-iam-service]] is depended on by all portals. [[entity-awe]] is depended on by registries and Consent Manager.

## Distinctions

| Service | Core function | Primary callers | Key design choice |
|---|---|---|---|
| Audit Manager | Append-only audit event persistence | All platform services | 202-first + Kafka buffer; monthly partitions for 7-year retention; HPA capped by Kafka partition count |
| ID Generator | Pre-generated unique ID pool dispensing | Registries (NSR, Farmer, Social) | Table-per-ID-type; `FOR UPDATE SKIP LOCKED`; background replenishment; Verhoeff checksum + 10 filter rules |
| Master Data Service | Geo hierarchy + partner reference data | Registries, PBMS, Bridge, SPAR | Cached POST endpoints (MD5-keyed body hash via fastapi_cache); read-only from caller perspective; out-of-band data loading |
| IAM Service | Auth backbone (OIDC + RBAC) + staff portal catalog | All portals (staff, agent, bene) | Self-registration pattern; server-side sessions for revocable logout; three separate portal API apps sharing iam-core |
| Keycloak Init | IAM bootstrapping (realms, clients, roles) | (one-shot at install; no runtime callers) | Idempotent create-if-absent; versioned Job name per Helm revision; client secrets preserved with `resource-policy: keep` |
| AWE | Configurable multi-stage human approval | Registries (change requests), Consent Manager (policy widening) | One per environment; versioned policies; webhook callbacks; UserDelegation; SLA breach escalation |

**Audit Manager's HPA constraint** is worth noting: `maxReplicas` must not exceed the Kafka topic's partition count (default 12). Each replica is both an HTTP ingest worker and a Kafka consumer; excess replicas over the partition count become idle consumers with no assigned partitions. The constraint is documented in the chart but not automatically enforced — operators must manage this.

**ID Generator's pool exhaustion** is a terminal state per ID type: HTTP 410 is returned when the effective post-filter ID space is exhausted (no warning threshold; the transition from operational to exhausted is abrupt). The ID space is finite — estimated at 15–60% of the raw numeric range depending on digit length, after Verhoeff checksum and 10 filter passes.

**Master Data Service write surface**: No write endpoints are exposed. Data is loaded by out-of-band process (ETL, direct DB population, or the registry db-seed jobs which write geo seeds into the master data DB). This means the service has no way to receive record updates via API — a deployment-time consideration for operators managing reference data freshness.

## Open questions

- Which services actually call [[entity-audit-manager]] in production? The Audit Manager only exposes an ingest API; its callers are not visible from its own source. The only confirming evidence that other modules submit audit events is the existence of the service and the platform-level intent — no structural source lists specific callers.
- The `openg2p-commons` chart source is in [[entity-charts]] which has only a generic README in the ingested structural files. The exact composition of the two commons charts (which services are in `openg2p-commons-base` vs the second chart) is documented in [[source-gitbook-deployment-openg2p-commons-helm-chart]] but not derivable from entity sources alone.
- Whether PBMS and G2P Bridge submit audit events to [[entity-audit-manager]] or manage their own audit trails is not confirmed in ingested entity sources. PBMS is built on Odoo (which has its own audit logging); G2P Bridge has no visible Audit Manager integration in its entity page.
- [[entity-master-data-service]] exposes no write endpoints; how the geo hierarchy is initially loaded and kept current in production deployments is not documented in the structural sources.
