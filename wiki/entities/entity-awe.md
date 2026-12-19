---
title: AWE — Approval Workflow Engine
type: entity
slug: entity-awe
commit_sha: 934912dbd7dae04ce5e91851973b1483228d73f5
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/Dockerfile
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/helm/openg2p-awe/questions.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml
  - raw/repos/awe/helm/openg2p-awe/files/iam-registration/payload.json
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/src/awe/controllers/_helpers.py
related: []
tags:
  - workflow
  - approval
  - platform-service
  - webhook
  - keycloak
  - registry
  - pbms
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/Dockerfile
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/questions.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/files/iam-registration/payload.json
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/src/awe/controllers/_helpers.py
input_hash: ddc7960b303e6a81402d88bac140b08efc7c850a3e58496f25d7014f0bc0d2f1
---
## Purpose

AWE is a generic, configurable multi-stage approval workflow engine used by OpenG2P business modules (Registry, PBMS, and others) to decouple approval logic from domain logic. Caller services post an artifact reference to AWE, specifying which policy governs it; AWE resolves the approver stages, dispatches tasks to individual approvers, tracks decisions and quorum, and fires signed webhook callbacks to the caller whenever the workflow state changes. One AWE instance is deployed per module so that policy configurations, database, and audit trails remain module-scoped and do not bleed across unrelated use cases.

## Public surface

The API is organised into six controller groups: `health`, `policy`, `request`, `task`, `delegation`, and `admin`. All authenticated endpoints require a Bearer JWT issued by Keycloak; mutations require the `AWE_ADMIN` role, while read operations accept either `AWE_ADMIN` or `AWE_VIEWER`. Unauthenticated calls return error code `AWE-008`. All error responses follow a uniform envelope (`id`, `version`, `responsetime`, `errors[{errorCode, message}]`).

Notable surfaces worth calling out:

- **Policy endpoints** — CRUD plus a version-history list and an explicit activate/deactivate transition. The 409 conflict on wrong-status attempts is load-bearing: it enforces the DRAFT → ACTIVE lifecycle and prevents edits to live policies.
- **Request submit** — entry point from caller services; binds an artifact to a policy version and starts the workflow. The caller supplies a `callback_url` for signed webhook delivery.
- **Task claim and decide** — the two-step approver flow: a task must be claimed before a decision (approve/reject) is recorded. This prevents race conditions when multiple approvers race to act.
- **Admin endpoints** — webhook delivery listing and manual retry (ops recovery path), Keycloak user/role/group proxies (for policy-author pickers in the admin UI), and a full audit log with actor/action/resource/date-range filters.

Full path list: `raw/repos/awe/docs/openapi.json`.

## Data model

AWE owns nine logical record types. No migration file was included in the input; the structure below is inferred from the model mappers in `_helpers.py`.

- **ApprovalPolicy** — a named, versioned workflow definition. Policies are immutable once active; editing creates a new draft version. Carries flags for `forbid_self_approval` and `forbid_repeat_approvers`.
- **ApprovalStage** — an ordered step within a policy. Carries the approval mode (`mode` + `mode_value` for quorum threshold), SLA hours, skip condition (`skip_if`), behaviour on empty approver set (`on_empty`), parallel-group tag, breach action (`on_breach`), and escalation rules as a JSON blob. The skip-if and on-empty fields allow stages to be conditionally bypassed at runtime.
- **ApproverRule** — a single resolver rule attached to a stage. `rule_type` distinguishes `user`, `role`, `group`, and `client_role`; `kind` distinguishes `approver` from `observer`; `required` marks blocking vs advisory participants.
- **ApprovalRequest** — a live workflow instance. Binds an artifact (type + id) to a policy version; carries the caller's `callback_url`, the submitting `requester`, free-form `context`, and the current `status` and `current_stage_order`.
- **ApprovalTask** — an individual approver assignment within a request. Tracks `assignee`, `kind`, delegation chain (`delegated_from`, `reassigned_from`), timestamps (`claimed_at`, `completed_at`, `due_at`), and a denormalised `search_text` for UI search.
- **ApprovalDecision** — the recorded outcome of a task: `action` (approve/reject), optional `comment`, and `attachments_ref`.
- **ApprovalEvent** — append-only state-change log for a request. The event `type` and `payload` drive webhook delivery.
- **WebhookDelivery** — outbound callback tracking per event: status, attempt counter, next/last attempt timestamps, last HTTP status code and error message. Supports manual retry by an `AWE_ADMIN`.
- **AuditAction** — admin-layer audit trail recording actor, action, resource type/id, before/after snapshots, and free-form metadata. Written on mutations in the admin controller.

## Rationale

The one-AWE-per-module deployment pattern isolates policy sets and audit trails by module so that a Registry policy change cannot affect PBMS workflows and vice versa. The cost is that policy definitions are not shared across modules, but the README explicitly accepts this tradeoff.

Signed webhook callbacks rather than polling means AWE does not need to know the caller's internal state machine, and callers receive prompt notification at the moment of transition. The retry-with-backoff delivery system (configurable `max_attempts` and `backoff_seconds`) handles transient caller unavailability without data loss.

Policy versioning (DRAFT → ACTIVE, with new draft versions for edits) ensures in-flight requests are pinned to the policy version that was active at submission time; a policy update does not retroactively change the approval rules for open requests.

The optional Novu notification connector is soft-imported at the Docker build stage and absent from the Python install path at runtime if not provided. This keeps notification-less deployments possible without branching the main codebase.

The admin resolver Keycloak client (`awe-admin-resolver`) holds the `view-users` and `query-groups` realm-management roles needed to resolve `role:` and `group:` approver rules against Keycloak at runtime. The admin portal client (`awe-admin-portal`) is a public PKCE client (RFC 8252/7636) because the browser-hosted SPA cannot safely hold a client secret.

Sources are silent on why the task claim-before-decide step exists as two separate endpoints rather than a single atomic action; confidence on this rationale point is low.

## State and lifecycle

**Policy:**
```
DRAFT → ACTIVE
ACTIVE → DRAFT (new version on edit — old version stays ACTIVE until explicit deactivation)
```
A 409 is returned when attempting to activate or edit a policy in an incompatible status.

**ApprovalRequest:**
```
PENDING → (stage-by-stage progression)
       → APPROVED   (all stages satisfied)
       → REJECTED   (any required approver rejects)
       → CANCELLED  (admin or caller cancels)
```
Notification event keys map directly to transitions: `approval.request_approved`, `approval.request_rejected`, `approval.request_cancelled`.

**ApprovalTask:**
```
OPEN → CLAIMED → DECIDED (approve / reject)
     → REASSIGNED        (admin or SLA breach reassignment)
     → EXPIRED           (SLA breach without reassignment)
```
SLA breach also triggers `approval.stage_escalated` and `approval.task_expired` notifications. `approval.stage_quorum_skipped` fires when a quorum is met before all approvers have acted and the remaining tasks are voided.

**WebhookDelivery:**
```
PENDING → DELIVERED
        → FAILED / EXHAUSTED (after max_attempts exceeded)
```
An `AWE_ADMIN` can reset a failed or exhausted delivery back to PENDING via the retry endpoint.

## Dependencies

**Internal (OpenG2P):**
- Keycloak (shared `staff` realm) — JWKS token verification, user/role/group member resolution via admin API
- openg2p-notification (Novu connector) — optional; soft-imported; used for in-app and email staff notifications on workflow events
- openg2p-commons (Helm library chart) — shared Helm helper templates

**External:**
- PostgreSQL — sole data store; provisioned by the `postgres-init` Helm subchart with `pg_trgm` extension (powers task full-text search)
- Novu API — notification delivery (in-cluster `commons-novu-api:3000` by default); AWE is send-only, never reads from Novu

## Cross-layer flows

- AWE approval lifecycle (caller submits artifact → stages resolved → approvers decide → caller notified) — no flow page exists yet
- AWE SLA escalation and task expiry path — no flow page exists yet
- Webhook delivery and retry path — no flow page exists yet

## Deployment shape

The Helm chart (`openg2p-awe`) deploys two Kubernetes workloads:

1. **awe** — the FastAPI/Gunicorn backend. Default 2 workers; Helm `envVars` overrides `AWE_NO_OF_WORKERS` per environment. HPA support is built in. Config is mounted from a Helm-rendered ConfigMap at `/app/config/config.yaml` (Keycloak URLs, webhook retry params, SLA check interval).
2. **awe-ui** (optional) — the admin SPA served by nginx. Runtime Keycloak config (`url`, `realm`, `clientId`) is injected via a ConfigMap mounted at `/usr/share/nginx/html/config.json` without an image rebuild per environment.

An Istio VirtualService splits the shared hostname: requests under `/v1/awe/` route to the backend; all other paths fall through to the UI SPA.

Two Helm subcharts run at install/upgrade:
- `postgres-init` — creates the AWE database and user, enables `pg_trgm`
- `keycloak-init` — provisions both Keycloak clients, their roles, and the resolver service-account role mappings; also runs the IAM staff-portal self-registration job that adds the AWE tile to the shared admin portal

See `helm/openg2p-awe/values.yaml` for the full config surface and `helm/openg2p-awe/questions.yaml` for the Rancher UI-visible operator knobs.

## Where to read deeper

- `raw/repos/awe/docs/openapi.json` — full endpoint list, request/response schemas, error codes
- `raw/repos/awe/src/awe/controllers/__init__.py` — router manifest (six domain groups)
- `raw/repos/awe/src/awe/controllers/_helpers.py` — model→schema mappers; most concise view of the full domain model
- `raw/repos/awe/src/awe/controllers/admin.py` — admin, audit, and Keycloak proxy endpoints with inline role guards
- `raw/repos/awe/helm/openg2p-awe/values.yaml` — full deployment config surface including notification workflow event-key map
- `raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml` — Istio routing split between backend and SPA
- `raw/repos/awe/Dockerfile` — multi-stage build; shows optional notification connector install pattern
