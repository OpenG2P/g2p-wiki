---
title: Shared Platform Services
type: comparison
slug: comparison-shared-services
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/commons/README.md
  - raw/repos/commons/charts/openg2p-commons-base/Chart.yaml
  - raw/repos/catalogue-customisations/README.md
  - raw/repos/catalogue-customisations/helm/commons-services-values.yaml
related:
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - concept-iam-rbac
  - concept-approval-workflow
  - concept-approval-workflow-engine
  - concept-audit-trail
  - concept-openg2p-security
  - entity-audit-manager
  - entity-awe
  - entity-commons
  - entity-catalogue-customisations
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
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/README.md
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/helm/commons-services-values.yaml
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Purpose

This page describes the supporting services that underpin the OpenG2P platform and are shared across domain modules (Registry, PBMS, SPAR, G2P Bridge). These services are not part of the delivery chain themselves — they provide identity, audit, workflow, reference data, ID, and notification functions that individual modules consume rather than own.

## Cluster

Entities confirmed in this synthesis batch:

- [[entity-commons]] — shared infrastructure deployment layer; two Helm charts (`openg2p-commons-base` and `openg2p-commons-services`) delivering PostgreSQL, Kafka, Redis (×2 always-on + optional beneficiary-profile Redis), Garage (S3-compatible), SoftHSM, Keycloak, and Novu with 12 bundled notification email templates; the release name `commons` is locked by chart annotation so downstream DNS names (`commons-postgresql`, `commons-kafka`, etc.) never break silently.
- [[entity-audit-manager]] — centralised audit event sink; all platform services submit CloudEvents here; async Kafka buffer (HTTP → in-process asyncio queue → Kafka → PostgreSQL); 7-year retention via monthly PostgreSQL partitioning; five endpoints under `/v1/auditmanager/`; dead-letter queue for failed events.
- [[entity-awe]] — approval workflow engine; deployed as **one shared instance per environment** (dedicated per module is optional); owns policy versioning (DRAFT → ACTIVE), multi-stage approval with configurable quorum, signed webhook callbacks, and a nine-entity audit data model; six REST controller groups under `/v1/awe/`.
- [[entity-catalogue-customisations]] — UI overlay layer for the Master Data Service (catalogue) admin interface; build-only repo (no runtime service); overlay-without-forking pattern that lets a deployment inject UI customisations without touching the upstream `master-data-service` repo; `ui-protected-paths.txt` prevents overriding security-critical UI components.

Entities referenced in this cluster but **not present in this synthesis batch** (content sourced from prior wiki pages; treat as lower-confidence):

- entity-id-generator — pre-generated unique ID pools; independent pool per ID type (farmer, household, national ID, etc.); registry modules claim IDs at enrollment.
- entity-master-data-service — shared geo hierarchy (country → region → district → block → village) and domain reference data; consumed by all registries, PBMS, G2P Bridge, and SPAR.
- entity-keycloak-init — one-shot IAM bootstrapping Job; creates Keycloak realms, clients, roles, and seed users; runs once per Helm release revision.
- entity-iam — authentication backbone; three portal APIs (staff, agent, beneficiary) sharing one `iam-core` library; owns OIDC provider config, session storage, and staff portal application catalog.

## How they fit together

These services form two logical sublayers based on runtime behaviour and deployment origin.

**Infrastructure layer — deployed by `openg2p-commons-base`, always long-lived:**

[[entity-commons]] provisions PostgreSQL, Kafka, two Redis instances, Garage, SoftHSM, and Keycloak as the shared substrate. The two-Redis design (`redis` for application cache, `redis-auth` for auth/session tokens) prevents auth-token evictions from colliding with application cache management. Both Redis instances are always-on with no `condition:` gate, reflecting the platform's reliance on session and auth token caching everywhere. An optional third Redis instance (`redis-bene-profile`) is conditionally enabled for beneficiary profile caching.

SoftHSM is sourced from `mosip.github.io/mosip-helm` rather than the OpenG2P Helm registry, signalling deliberate MOSIP ecosystem alignment for PKCS#11-compatible signing operations. Garage (a lightweight Rust-based S3-compatible store) is chosen over cloud-managed S3 to support on-premise and air-gapped deployments without cloud-provider dependencies.

The fixed release name `commons` is a load-bearing constraint: downstream application charts resolve in-cluster service names like `commons-postgresql` and `commons-kafka`. Renaming the release breaks all cross-chart DNS references. The `catalog.cattle.io/release-name: "commons"` annotation enforces this in Rancher. See [[source-gitbook-deployment-openg2p-commons-helm-chart]] for the full two-chart deployment structure.

**Notification vocabulary bundled at infrastructure time:**

The Novu notification service provisioned by `commons-base` is populated by 12 HTML email templates bundled inside the chart, split across two workflows:

- **Approval workflow (staff/approver-facing, 7 templates):** approval-stage-started, approval-stage-escalated, approval-task-expired, approval-task-reassigned, approval-request-approved, approval-request-rejected, approval-request-cancelled
- **Self-service citizen workflows (5 templates):** change-request-created, change-request-approved, change-request-rejected, intake-form-submission-created, intake-form-submission-approved

All templates share the OpenG2P brand identity (logo, orange accent) and deep-link to the staff portal via `{{payload.staff_portal_base_url}}`. Keeping templates inside the commons chart — rather than in each application module — enforces a single visual identity and means template changes require a commons chart upgrade.

**Cluster-wide vs. per-module deployment pattern:**

[[entity-audit-manager]] is a shared service: all modules post CloudEvents to it. [[entity-awe]] is shared too: one instance per environment, installed by `commons-services`, serves all modules, which prefix their `policy_key` values to avoid collisions. A dedicated AWE per module is possible but not the default.

**Audit write decoupling:**

[[entity-audit-manager]]'s fire-and-forget design (HTTP 202 on receipt, in-process asyncio queue, Kafka buffer, async PostgreSQL write) keeps audit writes off every caller's hot path. The in-process queue means the HTTP handler returns 202 with zero network I/O; Kafka is the durable boundary — once an event is on Kafka, it survives pod restarts. The `at-least-once delivery + idempotent insert` pattern (keyed on `id` + `occurred_at`) closes the gap. The HPA ceiling is architecturally coupled to Kafka partition count: each replica runs one consumer, and Kafka assigns at most one partition per consumer in the group.

## Distinctions

| Service | Deployment pattern | Per-module or cluster-wide | State owned |
|---|---|---|---|
| [[entity-commons]] | Helm release (name locked to `commons`), must precede all others | Cluster-wide | None — provisions other services |
| [[entity-audit-manager]] | Independent Helm chart | Cluster-wide | CloudEvent rows in time-partitioned PostgreSQL; DLQ |
| [[entity-awe]] | One instance per environment (dedicated per module optional) | Shared | Policies, requests, tasks, decisions, events, webhook deliveries, audit actions |
| [[entity-catalogue-customisations]] | Build-time Docker image; deployed via `openg2p-commons-services` values override | Cluster-wide | None — UI build layer only |
| entity-id-generator | Independent service | Cluster-wide (pool per ID type) | Pre-generated ID pools in PostgreSQL |
| entity-master-data-service | Independent service | Cluster-wide | Geo hierarchy + domain reference data |
| entity-keycloak-init | One-shot Kubernetes Job | Per-release | None — bootstraps Keycloak then exits |
| entity-iam | FastAPI service(s) | Cluster-wide | OIDC config, session storage, application catalog |

**[[entity-catalogue-customisations]]** is the only entry that is not a runtime service. Its output is a Docker image that replaces one image block (`masterData.masterDataUi.image`) in the `openg2p-commons-services` Helm values. The `ui-protected-paths.txt` file enforces a hard boundary that prevents customisations from inadvertently replacing sign-in pages, CSRF handlers, or API proxy configuration. The `ui-source.json` pin gives deployment teams explicit control over when they absorb a new upstream catalogue UI version.

**[[entity-awe]]** uses three mechanisms that distinguish it from simpler workflow services:

1. **Policy versioning with request pinning** — a request is pinned to the policy version active at submission. In-flight requests continue against the old rules even after a new version activates, which is a correctness guarantee important when approval rules change mid-batch.
2. **Keycloak-native approver resolution** — policy rules reference Keycloak role names, group names, and usernames directly. AWE resolves them at task-creation time against the Keycloak admin API via a dedicated `awe-admin-resolver` service account with `view-users`, `view-clients`, and `query-groups` realm-management roles. Policy authors think in IAM vocabulary, and approver lists stay current as group membership changes.
3. **Signed webhook callbacks rather than polling** — caller services register a `callback_url` at submission; AWE dispatches signed HTTP POSTs as state changes occur, with exponential backoff and a configurable maximum attempt count. The admin UI surfaces delivery history for integration debugging.

**[[entity-audit-manager]]** partition management is O(1) and lock-free: a background loop pre-creates a configurable number of future partitions and drops partitions older than the retention threshold (default 84 months = 7 years). This avoids the operationally untenable `DELETE` on an unpartitioned table at multi-year audit-log volumes.

## Open questions

- Entity pages for entity-id-generator, entity-master-data-service, entity-keycloak-init, and entity-iam were not present in this synthesis batch. The cluster entries for those services are sourced from the prior wiki page and should be verified when their entity pages are next synthesised.
- The `openg2p-commons-services` chart content (Superset, eSignet, IAM Service, Audit Manager wiring) was not directly available in this batch — only `openg2p-commons-base` structural files were ingested for [[entity-commons]]. The application-services layer of commons is documented at a high level in [[source-gitbook-deployment-openg2p-commons-helm-chart]] but not through entity-level synthesis.
- [[entity-catalogue-customisations]]'s `ui-source.json` pins the upstream `master-data-service` UI ref. When the catalogue releases a UI update, the deployment team must manually bump this pin. No CI automation for upstream UI version tracking is described in the source files.
- [[entity-awe]]'s soft-import of the Novu connector means AWE functions without it, but no documentation describes the fallback behaviour (silent no-op vs. logged warning vs. partial failure) when Novu is unavailable and an email notification is triggered.
