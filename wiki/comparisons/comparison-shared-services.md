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
  - master-data
  - keycloak
  - iam
  - awe
  - infrastructure
created: 2026-09-08T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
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
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Purpose

This page describes the supporting services that underpin the OpenG2P platform and are shared across domain modules (Registry, PBMS, SPAR, G2P Bridge). These services are not part of the delivery chain themselves — they provide identity, audit, workflow, reference data, and notification functions that individual modules consume rather than own.

## Cluster

Entities confirmed in this synthesis batch:

- **[[entity-commons]]** — shared infrastructure deployment layer; two Helm charts (`openg2p-commons-base` and `openg2p-commons-services`) delivering PostgreSQL, Kafka, Redis (×2 always-on + optional beneficiary-profile Redis), Garage (S3-compatible object storage), SoftHSM, Keycloak, and Novu with 12 bundled notification email templates; the release name `commons` is locked by chart annotation (`catalog.cattle.io/release-name: "commons"`) so downstream DNS names (`commons-postgresql`, `commons-kafka`, etc.) never break silently.
- **[[entity-audit-manager]]** — centralised audit event sink; all platform services submit CloudEvents here; async Kafka buffer (HTTP → in-process asyncio queue → Kafka → PostgreSQL); 7-year retention via monthly PostgreSQL partitioning; five endpoints under `/v1/auditmanager/`; dead-letter queue for failed events.
- **[[entity-awe]]** — approval workflow engine; deployed as one shared instance per environment via `commons-services` (dedicated per module is architecturally possible but not the default); owns policy versioning (DRAFT → ACTIVE), multi-stage approval with configurable quorum, signed webhook callbacks, and a nine-table data model; six REST controller groups under `/v1/awe/`.
- **[[entity-catalogue-customisations]]** — UI overlay layer for the Master Data Service (catalogue) admin interface; build-only repo (no runtime service); overlay-without-forking pattern that lets a deployment inject UI customisations without touching the upstream `master-data-service` repo; `ui-protected-paths.txt` prevents overriding security-critical UI components.

Entities referenced in this cluster but **not present in this synthesis batch** (treat as lower-confidence):

- `entity-id-generator` — pre-generated unique ID pools; independent pool per ID type (farmer, household, national ID, etc.); registry modules claim IDs at enrolment time.

## How they fit together

The commons charts establish the deployment order and dependency graph for the entire platform:

```
commons-base  (infrastructure layer, deployed first)
  → PostgreSQL, Kafka, Redis ×2 always-on + optional redis-bene-profile,
    Garage (S3), SoftHSM, Keycloak (with keycloak-init seed job), Novu

commons-services  (application layer, deployed second)
  → Superset, eSignet, IAM Service, Audit Manager, AWE, ID Generator, ...
  → Catalogue Customisations image wired in here (masterData.masterDataUi.image)
```

**DNS name coupling**: the commons release name is locked to `commons` by the Helm chart annotation. Application charts resolve in-cluster service names like `commons-postgresql`, `commons-kafka`, `commons-redis`, `commons-keycloak` by convention. Renaming the release would silently break all cross-chart DNS references — this is a known, load-bearing constraint operators must understand before attempting a multi-environment name differentiation strategy.

**Audit Manager's Kafka coupling**: Audit Manager connects to `commons-kafka` in the same namespace. The HPA ceiling is architecturally coupled to Kafka partition count: each replica runs one consumer, and Kafka assigns at most one partition per consumer in the group. Setting `maxReplicas` above the Kafka partition count wastes pods without increasing throughput.

**AWE's shared ownership model**: AWE is deployed once and serves all caller modules (Registry, PBMS, etc.). Each module must prefix its `policy_key` values (`registry.*`, `pbms.*`) to avoid collisions. Each caller module registers its own callback secret with AWE at install time via `db-seed`. **Important**: the AWE repository README still describes a one-deployment-per-module model; that description is out of date — see [[entity-awe]] for the current model and [[source-gitbook-deployment-openg2p-commons-helm-chart]] for the deployment guide that confirms the shared model.

**Catalogue Customisations**: its output (a Docker image) is consumed by commons-services at deploy time; there is no runtime dependency in the other direction. The image replaces one specific field (`masterData.masterDataUi.image`) in the commons-services values; all other catalogue components (API, seed job) run from the standard chart unmodified. Upgrading the upstream MDS UI requires a deliberate action (updating `ui-source.json` and rebuilding the image).

**Novu notification templates**: the 12 email templates bundled in commons-base are the canonical platform-wide notification vocabulary, provisioned at infrastructure-deploy time rather than at application-deploy time. They cover two workflows split across two audiences:

- **Staff/approver-facing (7 templates)**: approval-stage-started, approval-stage-escalated, approval-task-expired, approval-task-reassigned, approval-request-approved, approval-request-rejected, approval-request-cancelled
- **Citizen/registrant-facing (5 templates)**: change-request-created, change-request-approved, change-request-rejected, intake-form-submission-created, intake-form-submission-approved

All 12 share consistent OpenG2P brand identity (logo, `#ED7C22` orange accent) and deep-link back to the staff portal via `{{payload.staff_portal_base_url}}/en{{payload.task_path}}`.

## Distinctions

The four entities fall into three fundamentally different roles:

| Entity | Runtime role | Owns persistent state? | Scales with volume? |
|---|---|---|---|
| Commons | Infrastructure provisioner | No app state; provisions state stores for others | Statically sized at deploy time |
| Audit Manager | Event ingest sink | Yes — audit events, monthly-partitioned table | Yes — HPA + Kafka consumer group (bounded by partition count) |
| AWE | Workflow orchestrator | Yes — policies, tasks, decisions, events, deliveries | Limited — Keycloak admin API calls are a throughput ceiling |
| Catalogue Customisations | Build artefact | No | N/A — not a runtime service |

**Audit Manager vs. AWE audit trail**: both contribute to the platform's audit posture but are distinct. Audit Manager holds the platform-wide immutable event log — a fire-and-forget CloudEvent stream, 7-year retention, designed for compliance. AWE holds the approval-chain audit trail — a structured record of who approved what, with before/after snapshots in `audit_action`, designed for governance. They are complementary, not duplicated; a single platform action can appear in both (once as a CloudEvent in Audit Manager, once as an `audit_action` row in AWE).

**AWE's nine-table data model** in full:
- **Workflow engine proper (8 tables)**: `approval_policy`, `approval_stage`, `approver_rule`, `approval_request`, `approval_task`, `approval_decision`, `approval_event`, `webhook_delivery`
- **Admin audit log (1 table)**: `audit_action` — records ops and admin actions (delivery retries, policy activations, cancellations) with before/after snapshots

The `webhook_delivery` table is operationally important: it surfaces the full delivery history for each outbound callback in the admin UI, which is the primary debugging surface when a caller module reports missing approval notifications.

**Audit Manager's fire-and-forget guarantee**: HTTP callers receive `202 Accepted` the moment an event lands in the in-process asyncio queue; Kafka and Postgres latency are hidden. The tradeoff is that events held only in the queue at the moment of a hard crash are lost. Kafka is the durable boundary — once an event reaches Kafka, it survives pod restarts. Idempotent Postgres inserts (keyed on `id` + `occurred_at`) absorb Kafka redelivery without duplicates. Batch acceptance is non-atomic: if the queue fills mid-batch, the response reports only the events actually accepted.

**Commons: infrastructure vs. application chart split**: `commons-base` holds everything that must exist before any OpenG2P application can start (databases, brokers, auth, storage, HSM). `commons-services` holds application-layer shared services (Superset, eSignet, IAM Service, Audit Manager, AWE, ID Generator). The split allows infrastructure to be upgraded or scaled independently of application-layer releases, and allows a single commons deployment to serve multiple application releases in the same cluster.

**Conditional enabling in commons-base**: most sub-charts are gated by `condition:` flags (Kafka, Garage, SoftHSM, Keycloak, Novu are all optional in principle). The two Redis instances (`redis` and `redis-auth`) are the only sub-charts deployed unconditionally, reflecting the platform's reliance on session and auth token caching everywhere. `redis-bene-profile` is the one additional conditional Redis instance.

**SoftHSM sourced from MOSIP helm**: the SoftHSM dependency comes from `mosip.github.io/mosip-helm` rather than the OpenG2P registry — a deliberate alignment with the MOSIP ecosystem for HSM support, particularly relevant for digital credential signing operations.

**Garage over cloud object storage**: Garage (a lightweight Rust-based S3-compatible store) is used rather than a cloud-managed S3 bucket, reflecting the platform's on-premise / air-gapped deployment target. Garage can run inside the same Kubernetes cluster without cloud provider dependencies.

**AWE: Keycloak-native approver resolution**: policy rules reference Keycloak role names, group names, and usernames directly — not internal user IDs. AWE resolves them at task-creation time via a service account (`awe-admin-resolver`) with `view-users`, `view-clients`, and `query-groups` realm-management roles. This means policy authors think in IAM vocabulary, and approver lists stay current as Keycloak group membership changes — but it also means Keycloak availability is a dependency for every new AWE task.

## Open questions

- **entity-id-generator**: the ID Generator service (mentioned as part of commons-services) was not present in this synthesis batch. The description above relies on prior wiki content and should be treated as lower-confidence until a fresh entity page is synthesised.
- **AWE scalability ceiling**: the entity page notes that Keycloak admin API calls for approver resolution are a potential throughput bottleneck at high task volumes. The specific throughput threshold is not documented in the extracted structural files.
- **commons-services chart full contents**: only `commons-base` structural files were available for direct synthesis of [[entity-commons]]. The full sub-chart list for `commons-services` (all services it bundles beyond Audit Manager, AWE, Superset, eSignet, and IAM Service) is not confirmed from first-hand canonical paths in this batch. [[source-gitbook-deployment-openg2p-commons-helm-chart]] provides the canonical reference.
- **Catalogue Customisations version sync**: the entity page notes that keeping the customised UI and the catalogue API release in step is a responsibility of the deployment team. No automated check for version alignment is described; this is a potential operational gap.
- **Audit Manager authentication**: the OpenAPI spec declares no authentication mechanism on the five `/v1/auditmanager/` endpoints. The assumed security boundary is Istio VirtualService routing (cluster-internal only). Whether this is enforced by network policy or solely by routing configuration is not confirmed in the extracted structural files.
