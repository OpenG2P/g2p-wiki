---
title: OpenG2P Commons — Shared Platform Charts
type: entity
slug: entity-commons
commit_sha: 86b31a0a5376c1d2abddc79e7f07d2807298c69b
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
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/intake-form-submission-rejected.html
related: []
tags:
  - deployment
  - helm
  - infrastructure
  - notifications
  - keycloak
  - kafka
  - novu
  - rancher
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/approval-request-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/approval-request-cancelled.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/approval-request-rejected.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/approval-stage-escalated.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/approval-stage-started.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/approval-task-expired.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/approval-task-reassigned.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/change-request-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/change-request-created.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/change-request-rejected.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/intake-form-submission-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/intake-form-submission-created.html
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/charts/openg2p-commons-base/files/novu/email/intake-form-submission-rejected.html
input_hash: 55aae02ed95fb67b25fa0f9fdc95749a51198e42220788e6d0543616add2219b
---
## Purpose

`openg2p-commons` is the shared platform infrastructure layer for OpenG2P deployments. It delivers the databases, message broker, object storage, identity provider, HSM, caching, and notification service that all OpenG2P application charts (registry, SPAR, etc.) depend on. Rather than each application chart pulling its own copy of Postgres or Keycloak, they all reference a single `commons` release. The repo exposes two Helm charts: `openg2p-commons-base` (infrastructure primitives) and `openg2p-commons-services` (shared application-level services; chart files not present in this ingest). Both are packaged for deployment via Rancher.

## Public surface

This entity has no HTTP API surface of its own. Its "public surface" is the set of Kubernetes services and credentials it creates — the endpoints that other charts consume via Helm values (`postgresql.host`, `kafka.brokers`, `keycloak.authServerUrl`, etc.). The Novu notification service is the one sub-component that accepts external push from application services: application-side code fires Novu workflow triggers by name, and Novu dispatches the pre-bundled HTML email templates.

The bundled Novu email templates constitute a **notification contract**: any application service that fires one of the named workflow events must supply the payload fields the template expects. Thirteen templates are bundled, grouped into three workflow families: approval-stage/task lifecycle, change-request lifecycle, and intake-form-submission lifecycle. See `Where to read deeper` for the template directory.

## Data model

This chart ships no application data model. It provisions the data stores that upstream entities own:

- **PostgreSQL** — primary relational store for all OpenG2P application services; initialized by `postgres-init` jobs that run once at install time to seed databases and roles.
- **Keycloak** — holds realm configuration, client registrations, role assignments, and user federation rules; initialized by `keycloak-init` jobs.
- **Kafka** — message broker; topics and ACLs are owned by the consuming application charts.
- **Redis (×2)** — one general-purpose cache instance; one aliased `redis-auth` for auth/session caching, kept separate so auth-token TTL management does not interfere with application cache evictions.
- **Garage** — S3-compatible object storage, for self-hosted environments where managed object storage is unavailable.
- **SoftHSM** — software HSM for cryptographic key storage, sourced from the MOSIP helm registry; enables PKCS#11-compatible signing operations without dedicated hardware.

## Rationale

**Release name lock.** The `catalog.cattle.io/release-name: "commons"` annotation in `Chart.yaml` forces Rancher to deploy this chart under the name `commons` and disallows any other name. This is intentional: downstream application charts hard-code service DNS names like `commons-postgresql`, `commons-kafka`, `commons-keycloak`. If the release name changes, every cross-chart reference breaks silently. Operators must know not to override this name.

**Two Redis instances.** Separating `redis` and `redis-auth` guards against a common failure mode where application cache evictions knock out in-flight auth tokens, or auth-side key-rotation flushes application cache. The separation lets each Redis be sized, evicted, and secured independently.

**SoftHSM from the MOSIP registry.** OpenG2P shares cryptographic infrastructure conventions with MOSIP. Using the MOSIP-maintained SoftHSM chart preserves compatibility with MOSIP-sourced signing libraries without requiring dedicated HSM hardware.

**Novu templates co-deployed with infrastructure.** Bundling Novu email HTML into the `commons-base` chart rather than into individual application charts ensures there is a single canonical version of each notification template across all services. When a notification's look or wording changes, only `commons` needs updating; application services fire the same workflow name without change.

**Garage over managed S3.** OpenG2P targets air-gapped and resource-constrained national deployments where cloud object storage is unavailable. Garage provides an S3-compatible API in-cluster.

## State and lifecycle

The Novu email templates expose the lifecycle states that application services are expected to report via notification events:

**Approval workflow:**
`STAGE_STARTED → (STAGE_ESCALATED | TASK_EXPIRED | TASK_REASSIGNED) → REQUEST_APPROVED | REQUEST_REJECTED | REQUEST_CANCELLED`

An approval stage can breach its SLA, triggering an escalation or expiry notification. The `on_breach` payload field controls what happens after breach: `notify`, `escalate`, `auto-approve`, or `auto-reject`. The escalation path adds a new approver without removing the original.

**Change request:**
`CREATED → APPROVED | REJECTED`

Change requests are submitted by beneficiaries against a specific register and section. The notification templates carry `register_mnemonic` and `section_mnemonic` as routing context.

**Intake form submission:**
`CREATED → APPROVED | REJECTED`

Intake form submissions carry `application_reference` and `intake_form_mnemonic`. Approval grants registry entry; rejection invites resubmission.

All three workflows link back to the staff portal via `{{payload.staff_portal_base_url}}/en{{payload.task_path}}` — a deep link that lets email recipients land directly on the relevant task. The `staff_portal_base_url` must be supplied at workflow-trigger time by the application service.

## Dependencies

**Internal (other OpenG2P entities):**
- All OpenG2P application charts depend on this entity — registry platform, SPAR, consent management, etc. The dependency is implicit: they consume the services this chart creates.

**External (provisioned by this chart):**
- PostgreSQL 15.x — relational database
- Kafka (Bitnami) — message broker
- Redis 7.x (×2) — cache
- Garage 0.9.x — S3-compatible object store
- SoftHSM 12.x — software HSM (MOSIP-maintained chart)
- Novu 3.19 — notification service with email channel
- Keycloak 21.4 — identity and access management
- `postgres-init`, `keycloak-init` — one-shot initialization jobs

All chart dependencies are pulled from `https://openg2p.github.io/openg2p-helm` (OpenG2P's own Helm registry) except SoftHSM, which comes from `https://mosip.github.io/mosip-helm`.

## Cross-layer flows

No flow pages exist yet for the notification dispatch path (application service → Novu → email → staff portal deep link) — no flow page exists yet.

## Deployment shape

One Helm release (`commons`) deploys the full infrastructure stack into a single Kubernetes namespace. The number of running pods scales with which sub-charts are enabled — each dependency has a `<name>.enabled` condition flag, so operators can disable components not needed in a given environment (e.g., `softhsm.enabled: false` for deployments not using MOSIP cryptography, `garage.enabled: false` when managed S3 is available). The `keycloak-init` and `postgres-init` jobs run as Kubernetes Jobs at install/upgrade time and are not long-running services.

Detailed values and sizing configuration are not present in this ingest. See the helm chart source for defaults.

## Where to read deeper

- `raw/repos/commons/charts/openg2p-commons-base/Chart.yaml` — full dependency list with versions and conditions
- `raw/repos/commons/charts/openg2p-commons-base/files/novu/email/` — all 13 Novu email templates; together they define the payload contract application services must honour when firing notification events
- `raw/repos/commons/README.md` — minimal; confirms licence (MPL-2.0) and purpose
