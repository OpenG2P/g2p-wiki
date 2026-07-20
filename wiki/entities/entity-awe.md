---
title: OpenG2P Approval Workflow Engine (AWE)
type: entity
slug: entity-awe
commit_sha: 201996b6919f3e74def2b6bac25cf5306c5f2e3c
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/Dockerfile
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/helm/openg2p-awe/questions.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/awe/configmap.yaml
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/_helpers.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/src/awe/controllers/delegation.py
  - raw/repos/awe/src/awe/controllers/health.py
related: []
tags:
  - workflow
  - approval
  - platform-service
  - webhook
  - keycloak
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/Dockerfile
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/helm/openg2p-awe/questions.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/helm/openg2p-awe/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/helm/openg2p-awe/templates/awe/configmap.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/_helpers.py
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/delegation.py
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/health.py
---
## Purpose

AWE is a generic, configurable multi-stage approval workflow service that sits between OpenG2P caller modules (Registry, PBMS, and others) and the humans who must approve change artifacts. Caller services submit an artifact reference alongside a `policy_key`; AWE resolves which approval stages apply, fans out tasks to the configured approvers (resolved from Keycloak users, roles, or groups), and notifies the caller asynchronously via a signed webhook callback whenever the request changes state. AWE is deployed once per module, not as a shared cross-module service — this enforces isolation of approval policies and audit trails between modules.

## Public surface

~30 endpoints across 6 controller groups: `health`, `policies`, `requests`, `tasks`, `delegations`, and `admin`. All authenticated endpoints use Bearer JWT validated against Keycloak; two roles govern access — `AWE_VIEWER` (read-only) and `AWE_ADMIN` (mutations). The split is strict: listing and inspection accept either role; policy creation/activation, delegation management, and delivery retry require `AWE_ADMIN`. Task decision endpoints (claim, approve, reject) are approver-facing and use the same JWT but act on behalf of the authenticated approver's identity, not a service account.

Notable endpoint groups worth calling out:

- **Requests** — the inbound surface for caller modules. A caller POSTs an artifact reference; AWE resolves the active policy version, instantiates stages, and begins task assignment. This is the entry point to all downstream lifecycle activity.
- **Tasks** — the approver inbox. Approvers query their pending tasks, claim one, and record a decision. The `kind` field distinguishes `approver` tasks (decision-making) from `observer` tasks (notified but not voting).
- **Admin / deliveries** — exposes webhook delivery status and manual retry. An exhausted delivery (max attempts reached) surfaces here for operator intervention.
- **Admin / audit** — queryable audit trail of all admin and ops actions, filterable by actor, action, resource, and date range.
- **Admin / keycloak** — proxy endpoints that surface Keycloak users, clients, groups, and roles to the admin SPA's policy-authoring pickers. No external Keycloak admin access is needed by the SPA directly.

Full endpoint list in `raw/repos/awe/docs/openapi.json`.

## Data model

Seven primary entities:

- **ApprovalPolicy** — a versioned, named workflow definition. A policy_key may have multiple versions; only one version is `ACTIVE` at a time. Contains ordered stages and per-stage approver rules.
- **ApprovalStage** — one step in a policy. Carries: `mode`/`mode_value` (quorum logic — any, all, or threshold), `sla_hours`, `skip_if` (a condition expression), `on_empty` (behaviour when no approvers resolve), `on_breach` (behaviour when SLA expires), `parallel_group` (stages sharing a group run concurrently), and `escalation_rules_json` (fallback rules triggered on breach).
- **ApproverRule** — a rule within a stage specifying who to assign. `rule_type` is `user`, `role`, or `group`; `kind` is `approver` or `observer`; `required` marks whether the assignee's decision is mandatory.
- **ApprovalRequest** — an in-flight approval instance for one artifact. Carries a snapshot of the policy version used, the artifact reference, source service identity, requester identity, free-form context, status, and current stage pointer.
- **ApprovalTask** — one assignment within a request. Carries assignee, `kind` (approver/observer), `delegated_from` and `reassigned_from` lineage fields, `due_at` from stage SLA, and a link to the recorded decision.
- **ApprovalDecision** — immutable record of an approver's action (approve/reject), comment, and attachments reference.
- **ApprovalEvent + WebhookDelivery** — events emitted at each state transition, each backed by a delivery record that tracks attempt count, status, HTTP response, and next-attempt schedule. Events and deliveries are separate so one event can be re-delivered independently.
- **AuditAction** — append-only log of admin/ops actions with before/after snapshots.
- **UserDelegation** — a time-windowed redirect from one user to another. Applied at task-creation time: if the resolved approver has an active delegation, the task assignee is rewritten to the delegate.

No migration files were present in the structural input; point at the source code's `src/awe/models/` directory for column detail.

## Rationale

**One deployment per module, not shared.** The README is explicit: "One AWE deployment per module." This prevents policy namespace collisions and keeps audit trails, database tables, and Keycloak role grants scoped to a single module's trust boundary.

**Webhook callback, not polling.** Callers provide a `callback_url` at request submission time. AWE pushes signed events rather than exposing a polling endpoint. This decouples AWE from caller latency and makes state propagation explicit (each event is durably stored and retried independently).

**Keycloak admin resolver service account.** Resolving `role:` and `group:` approver rules requires AWE to enumerate Keycloak members at task-creation time. A dedicated `awe-admin-resolver` service account holds `view-users`, `view-clients`, and `query-groups` realm-management roles — scoped to read-only enumeration. The `awe-admin-portal` SPA uses a public PKCE client (`publicClient: true`) because a browser cannot securely hold a client secret; PKCE replaces the secret cryptographically (RFC 7636).

**Versioned policies.** Policies carry a `policy_key` + `version` pair. An active request snapshots the policy version it was created under, so policy evolution does not retroactively change in-flight approvals.

**Stage-level skip/empty/breach knobs.** Rather than prescribing a fixed escalation model, AWE delegates these edge-case behaviours to per-stage configuration (`skip_if`, `on_empty`, `on_breach`, `escalation_rules_json`). This avoids hard-coded rules that would need code changes per deployment.

## State and lifecycle

**Policy version lifecycle:**
`DRAFT` → `ACTIVE` → (superseded by next version, becomes inactive)
Duplicate `policy_key` on create returns HTTP 409. Activating a version in the wrong status also returns 409.

**Request lifecycle:**
`PENDING` (created, first stage being processed) → per-stage task resolution → `APPROVED` | `REJECTED` | `CANCELLED`
`current_stage_order` advances as stages complete. `completed_at` is set on terminal states.

**Task lifecycle:**
`PENDING` (assigned, unclaimed) → `CLAIMED` (approver claimed it) → `APPROVED` | `REJECTED`
Tasks may also carry delegation lineage (`delegated_from`, `reassigned_from`) when an out-of-office rule redirected the assignment.

**SLA breach:**
An SLA monitor background job (`sla.check_interval_seconds`) scans for stages past their `sla_hours` deadline. Stage-level `on_breach` determines the outcome (escalate, auto-approve, auto-reject, or flag). Breach triggers `escalation_rules_json` as the fallback approver set.

**Webhook delivery lifecycle:**
`PENDING` → (dispatcher fires) → `DELIVERED` (HTTP 2xx from caller) | `FAILED` → retried with exponential backoff → `EXHAUSTED` (max attempts reached)
Exhausted deliveries surface in `/v1/awe/admin/deliveries` for operator retry.

## Dependencies

**Internal (OpenG2P):**
- Caller modules (Registry, PBMS) — submit artifacts and receive webhook callbacks; not a code dependency, a runtime integration contract.
- OpenG2P common Helm library (`openg2p-helm/common`, `postgres-init`, `keycloak-init` subcharts).

**External:**
- PostgreSQL — primary store for all entities. Connection configured via `DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD` environment variables.
- Keycloak — JWT validation (JWKS endpoint), approver rule resolution (admin API via `awe-admin-resolver` service account), and admin SPA login (`awe-admin-portal` OIDC client). Shares the `staff` realm with Registry and PBMS.
- SMTP server (optional) — email notifications to approvers when tasks are assigned. Controlled by `notifier.enabled`.

## Cross-layer flows

- Artifact submission and multi-stage approval flow (caller → AWE → approvers → callback) — no flow page exists yet
- SLA breach escalation flow — no flow page exists yet
- Webhook delivery retry flow — no flow page exists yet

## Deployment shape

Two Kubernetes Deployments under one Helm chart (`openg2p-awe`):

1. **AWE backend** — FastAPI/Uvicorn on port 8000, Python 3.13-slim, single replica by default (HPA available). Config mounted from a Kubernetes ConfigMap generated by the Helm chart. DB password injected via environment variable from a Kubernetes Secret (never baked into the image).
2. **AWE admin UI** — an nginx-served SPA. Runtime Keycloak config (`url`, `realm`, `clientId`) injected via a ConfigMap mounted at `/usr/share/nginx/html/config.json`, avoiding a per-environment image rebuild.

Istio VirtualService routes `/v1/awe/` prefix to the backend and all other paths to the UI (catch-all SPA). Istio gateway and VirtualService are both optional (toggled via `istio.enabled`).

Keycloak init (`keycloak-init` subchart) provisions clients, roles, and role mappings at install time. Postgres init (`postgres-init` subchart) creates the AWE database and user. Both are optional and idempotent across upgrades.

HPA is available (CPU + memory thresholds) but disabled by default in the values file, with a comment noting that trial deployments see low enough volume that autoscaling adds churn without benefit.

## Where to read deeper

- `raw/repos/awe/docs/openapi.json` — full endpoint and schema definitions
- `raw/repos/awe/src/awe/controllers/` — all six controller modules; `_helpers.py` gives the clearest picture of every domain model's fields
- `raw/repos/awe/helm/openg2p-awe/values.yaml` — canonical config surface: webhook retry tuning, SLA interval, Keycloak client structure, notifier setup
- `raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml` — Istio routing logic (prefix-match ordering for backend vs. SPA)
- `raw/repos/awe/Dockerfile` — runtime environment variables and multi-stage build
