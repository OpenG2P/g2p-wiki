---
title: OpenG2P Commons
type: entity
slug: entity-commons
commit_sha: 13238efb5c91b52b7152af62109b440c5f2f773d
sources:
  - raw/repos/commons/README.md
  - raw/repos/commons/charts/openg2p-commons-base/Chart.yaml
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-request-approved.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-request-cancelled.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-request-rejected.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-stage-escalated.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-stage-started.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-task-expired.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-task-reassigned.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/change-request-approved.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/change-request-created.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/change-request-rejected.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/intake-form-submission-approved.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/intake-form-submission-created.html
related: []
tags:
  - infrastructure
  - helm
  - deployment
  - shared-services
  - notifications
  - platform
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-request-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-request-cancelled.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-request-rejected.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-stage-escalated.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-stage-started.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-task-expired.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-task-reassigned.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/change-request-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/change-request-created.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/change-request-rejected.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/intake-form-submission-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/intake-form-submission-created.html
input_hash: 8de0488b375d6e97f85a2311deecc9f25b3fc87b29493bb7e9e2fa58580f61fe
---
## Purpose

OpenG2P Commons is the shared infrastructure deployment layer for the entire OpenG2P platform. It is not application code — it is a Helm chart repository that packages every backing service (databases, message queues, identity/auth, object storage, HSM, notifications) that OpenG2P application modules depend on. It must be deployed before any application-layer component and runs as a single Helm release (always named `commons`) per environment. The repository's GitHub description names two charts — `commons-base` and `commons-services` — though only `commons-base` structural files were available for this synthesis.

## Public surface

There is no HTTP API surface. The public interface is the Helm values API: operators configure which sub-charts to enable (almost all are conditional) and tune per-service parameters. The installed services — PostgreSQL, Kafka, Redis, Keycloak, Novu, etc. — expose their own APIs to application modules via in-cluster DNS names derived from the fixed release name `commons`.

The one meaningful "content surface" is the Novu email template library bundled inside the chart under `charts/openg2p-commons-base/files/novu/email/`. These 12 HTML templates are provisioned into the Novu notification service on deployment and constitute the canonical email notification vocabulary for the entire platform. They are split into two audiences:

- **Staff/approver-facing (7 templates)** — approval-stage-started, approval-stage-escalated, approval-task-expired, approval-task-reassigned, approval-request-approved, approval-request-rejected, approval-request-cancelled
- **Citizen/registrant-facing (5 templates)** — change-request-created, change-request-approved, change-request-rejected, intake-form-submission-created, intake-form-submission-approved

All templates use Novu's Liquid-style `{{payload.xxx}}` interpolation and `{% if %}...{% endif %}` conditionals. They share a consistent OpenG2P brand identity (logo, orange accent `#ED7C22`) and always deep-link back to the staff portal via `{{payload.staff_portal_base_url}}/en{{payload.task_path}}`.

## Data model

Commons-base owns no application data model of its own; it provisions the data stores that other OpenG2P entities own. The key stores it brings up:

- **PostgreSQL** — the primary relational store for all application data across the platform
- **Redis (default + redis-auth)** — always-on dual Redis instances; the split between general cache and auth token storage is reflected in the aliased sub-chart entries
- **Redis (redis-bene-profile)** — an optional third Redis instance, conditionally enabled, dedicated to beneficiary profile caching
- **Kafka** — platform-wide async event bus for inter-service communication
- **Garage** — S3-compatible object storage for documents and binary artefacts
- **Keycloak** — identity and access management; `keycloak-init` runs as a one-shot job to seed realms and clients on first install

The two always-on Redis instances (no `condition:` gate on either `redis` or `redis-auth`) reveal that caching and auth-token separation is treated as a non-optional architectural guarantee, while beneficiary profile caching is considered an optional performance enhancement.

## Rationale

**Single release name constraint.** The chart annotation `catalog.cattle.io/release-name: "commons"` locks the Rancher release name. This is load-bearing: application charts resolve in-cluster service names like `commons-postgresql`, `commons-kafka`, etc. Renaming the release would break all cross-chart DNS references. The constraint is unusual and worth knowing before attempting a multi-environment name differentiation strategy.

**Infrastructure chart vs. application chart split.** Separating shared infrastructure into `commons-base` (and `commons-services`) from application charts allows infrastructure to be upgraded or scaled independently of application-layer releases. It also allows a single commons deployment to serve multiple application releases in the same cluster.

**Conditional enabling.** Most sub-charts are gated by `condition:` flags, letting operators deploy a minimal footprint (e.g., without Kafka for simpler deployments, or without Keycloak if an external IdP is used). The two Redis instances and their aliases being always-on is the only deliberate exception, reflecting the platform's reliance on session and auth token caching everywhere.

**SoftHSM from MOSIP helm.** The `softhsm` dependency is sourced from `mosip.github.io/mosip-helm`, not from the OpenG2P helm registry. This signals deliberate MOSIP ecosystem alignment for hardware security module support — particularly relevant for digital credential signing operations.

**Garage over cloud object storage.** The choice of [Garage](https://garagehq.deuxfleurs.fr/) (a lightweight Rust-based S3-compatible store) rather than a cloud-managed S3 bucket reflects the platform's on-premise / air-gapped deployment target. Garage can run inside the same Kubernetes cluster without cloud provider dependencies.

**Novu templates bundled in the chart.** Keeping notification templates inside the commons chart — rather than in each application module — enforces a single visual identity across all citizen and staff notifications and ensures templates are provisioned at infrastructure time, not at application deploy time. It also means template changes require a commons chart upgrade, which is an operational consideration.

## State and lifecycle

The email templates reveal the lifecycle states for two platform-wide workflows that cross into the commons notification layer:

**Approval workflow (staff-facing):**
```
Stage STARTED
  → SLA timer running
  → if SLA breached and no decision: EXPIRED
      on_breach action: notify | escalate | auto-approve | auto-reject
  → if escalated: ESCALATED (new approver assigned)
  → if reassigned manually: REASSIGNED
  → terminal states: APPROVED | REJECTED | CANCELLED
```

**Self-service citizen workflows:**
```
Change request:  CREATED → APPROVED | REJECTED
Intake form:     CREATED → APPROVED  (rejection template not present in provided files)
```

The approval workflow's SLA breach handling is notably sophisticated: the `on_breach` field in templates accepts `notify`, `escalate`, `auto-approve`, or `auto-reject`, meaning the commons notification layer must receive and render all four outcomes.

## Dependencies

**Internal (OpenG2P stack):**
- Consumed by all OpenG2P application modules that need PostgreSQL, Kafka, Redis, Keycloak, or Novu — this entity is upstream of everything else.

**External (provisioned by this chart):**
- PostgreSQL 15.x — relational database
- Kafka — async event bus
- Redis — caching and auth token store (two mandatory instances, one optional)
- Garage 0.9.x — S3-compatible object storage
- SoftHSM 12.x (from MOSIP helm) — HSM emulation for cryptographic operations
- Novu 3.19.x — multi-channel notification service
- Keycloak 21.4.x — identity provider and OAuth2/OIDC server
- keycloak-init, postgres-init — one-shot init jobs for first-run configuration

All dependencies are pulled from `https://openg2p.github.io/openg2p-helm` except SoftHSM which comes from `https://mosip.github.io/mosip-helm`.

## Cross-layer flows

No existing flow pages reference commons directly. Commons is the infrastructure substrate that all other flows run on top of.

- Approval workflow notifications (staff portal approver actions triggering Novu email delivery) — no flow page exists yet
- Citizen self-service notifications (change request and intake form lifecycle emails via Novu) — no flow page exists yet

## Deployment shape

Single Helm release per environment, **release name must be `commons`** (Rancher catalog annotation enforces this). All backing services run as pods within the commons release. Application charts discover them via standard Kubernetes DNS derived from the release name (e.g., `commons-postgresql`, `commons-kafka`, `commons-redis-master`).

The chart dependencies are not committed to git (`.gitignore` excludes `charts/*` and `Chart.lock`); they are resolved at deploy time via `helm dependency update`. This is standard Helm practice.

The description notes a second chart (`commons-services`) beyond `commons-base`, but no structural files for it were available for this synthesis.

## Where to read deeper

- [`raw/repos/commons/charts/openg2p-commons-base/Chart.yaml`](https://github.com/OpenG2P/commons/blob/develop/charts/openg2p-commons-base/Chart.yaml) — full sub-chart list with versions, conditions, and the load-bearing release-name annotation
- `raw/repos/commons/charts/openg2p-commons-base/files/novu/email/` — all 12 Novu email templates; the payload variable names are the most direct documentation of what fields the application layer must populate when triggering notifications
