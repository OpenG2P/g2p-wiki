---
title: Shared Platform Services
type: comparison
slug: comparison-shared-services
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/commons/README.md
  - raw/repos/catalogue-customisations/README.md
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
  - entity-id-generator
  - entity-master-data-service
  - entity-keycloak-init
  - entity-iam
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
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Purpose

This page describes the supporting services that underpin the OpenG2P platform and are shared across domain modules (Registry, PBMS, SPAR, G2P Bridge). These services are not part of the delivery chain themselves — they provide identity, audit, workflow, reference data, and ID functions that individual modules consume rather than own.

## Cluster

- [[entity-commons]] — shared platform infrastructure layer; two Helm charts (`openg2p-commons-base` and `openg2p-commons-services`) delivering PostgreSQL, Kafka, Redis (×2), Garage (S3-compatible), SoftHSM, Keycloak, and Novu with 13 bundled notification email templates; the release name `commons` is locked by chart annotation so downstream service DNS names (`commons-postgresql`, `commons-kafka`, etc.) never break silently
- [[entity-audit-manager]] — centralised audit event sink; all platform services submit CloudEvents here; async Kafka buffer decouples writes from hot paths; 7-year retention via monthly PostgreSQL partitioning; five endpoints under `/v1/auditmanager/`
- [[entity-id-generator]] — pre-generated unique ID pools; independent pool per ID type (farmer, household, national ID, etc.); registry modules claim IDs at enrollment
- [[entity-master-data-service]] — shared geo hierarchy (country → region → district → block → village) and domain reference data; consumed by registries, PBMS, G2P Bridge, and SPAR; [[entity-catalogue-customisations]] provides an overlay mechanism to customise the catalogue UI without forking the upstream service
- [[entity-keycloak-init]] — one-shot IAM bootstrapping Job; creates Keycloak realms, clients, roles, and seed users; runs once per Helm release revision
- [[entity-iam]] — authentication backbone; three portal APIs (staff, agent, beneficiary) sharing one `iam-core` library; owns OIDC provider config, session storage, and staff portal application catalog
- [[entity-awe]] — approval workflow engine; deployed **one instance per module** (not shared globally); owns policy versioning (DRAFT → ACTIVE), multi-stage approval with configurable quorum, signed webhook callbacks, and a 9-entity audit data model

## How they fit together

These services form two logical sublayers based on runtime behaviour and deployment origin.

**Infrastructure layer** — deployed by `openg2p-commons-base`, always long-lived:
[[entity-commons]] provisions PostgreSQL, Kafka, two Redis instances, Garage, SoftHSM, and Keycloak as the shared substrate. The two-Redis design (`redis` for application cache, `redis-auth` for auth/session tokens) prevents auth-token evictions from colliding with application cache management. SoftHSM provides PKCS#11-compatible signing operations without dedicated hardware, using the MOSIP-maintained chart for compatibility with MOSIP-sourced signing libraries. The release-name lock (`catalog.cattle.io/release-name: "commons"`) is intentional: downstream charts hard-code service DNS names and a name override would break every cross-chart reference silently. See [[source-gitbook-deployment-openg2p-commons-helm-chart]] for the two-chart commons structure.

**Notification contract via Novu templates:**
[[entity-commons]] bundles 13 Novu email HTML templates across three workflow families: approval-stage/task lifecycle (`STAGE_STARTED → STAGE_ESCALATED | TASK_EXPIRED | TASK_REASSIGNED → REQUEST_APPROVED | REQUEST_REJECTED | REQUEST_CANCELLED`), change-request lifecycle (`CREATED → APPROVED | REJECTED`), and intake-form-submission lifecycle (`CREATED → APPROVED | REJECTED`). Bundling templates in `commons-base` rather than individual application charts means the canonical version of each notification template is maintained in one place; application services fire the same workflow name without change when templates are updated.

**Infrastructure bootstrapping** — ephemeral Jobs:
[[entity-keycloak-init]] runs once per Helm release revision to create Keycloak entities and exits. Each module's `iam-register` Job calls [[entity-iam]] at post-install time to self-register its permission catalog and exits. Their outputs (Keycloak clients, IAM permission rows) persist in external systems.

**Runtime shared services** — long-lived, always running:
[[entity-audit-manager]], [[entity-id-generator]], [[entity-master-data-service]], and [[entity-iam]] are persistent services that individual modules call at runtime. [[entity-awe]] is long-lived but scoped — one per module so that Registry approval policies, database, and audit trails are isolated from PBMS workflows and vice versa.

No shared service calls another shared service in a dependency cycle. [[entity-audit-manager]] is a leaf — other services submit events to it; nothing depends on it at request time. [[entity-id-generator]] is similarly a leaf.

## Distinctions

| Service | Deployment unit | Caller pattern | Scaling constraint |
|---|---|---|---|
| [[entity-commons]] | 2 Helm charts; always shared; release name locked | All application charts consume it; never called by REST from application logic | Infrastructure-sized per deployment |
| [[entity-audit-manager]] | Shared singleton | Fire-and-forget POST (202 Accepted immediately); batch ingest up to 500 events | HPA ceiling = Kafka partition count (one consumer per replica) |
| [[entity-id-generator]] | Shared singleton | Synchronous claim at enrollment | Pre-generated pool; pool exhaustion is an operational concern |
| [[entity-master-data-service]] | Shared singleton; [[entity-catalogue-customisations]] overlays UI only | Read-only GET for code lists; write by admin catalog | Stateless reads; geo hierarchy is small |
| [[entity-keycloak-init]] | Ephemeral Job; one per revision | Runs once then exits | Stateless; Keycloak persists outputs |
| [[entity-iam]] | Long-lived; 3 portal APIs | OIDC/OAuth2 flows; application tile catalog | Backed by Keycloak and `redis-auth` |
| [[entity-awe]] | One per module (not global) | Request-submit + callback webhook | Policy versions preserved; `WebhookDelivery` table tracks retry attempts per event |

## Open questions

- [[entity-id-generator]], [[entity-master-data-service]], and [[entity-keycloak-init]] entity pages were not in this synthesis batch; the rows above are derived from existing entity pages and may be stale.
- The one-AWE-per-module pattern isolates policy sets and audit trails by module. If a cross-module approval were ever needed (e.g., Registry change-request triggers a PBMS policy review), the current architecture has no path for it. This is an architectural gap worth flagging.
- [[entity-catalogue-customisations]] provides an overlay mechanism for the catalogue UI specifically. There is no analogous overlay pattern documented for any other shared service's UI; it appears unique to the catalogue.
- The `commons-services` chart (`openg2p-commons-services`) provides Superset, eSignet, IAM Service, and Audit Manager as the application tier above `commons-base`. The canonical file for `commons-services` was not extracted in this ingest; see [[source-gitbook-deployment-openg2p-commons-helm-chart]] for the two-chart structure.
