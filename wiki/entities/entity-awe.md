---
title: Approval Workflow Engine (AWE)
type: entity
slug: entity-awe
commit_sha: dc4d45a260d19270d34aaa4b285d3d8dfb5c1229
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/Dockerfile
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/helm/openg2p-awe/questions.yaml
  - raw/repos/awe/helm/openg2p-awe/files/iam-registration/payload.json
  - raw/repos/awe/helm/openg2p-awe/templates/awe/configmap.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/awe/deployment.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/iam-register/job.yaml
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/_helpers.py
  - raw/repos/awe/src/awe/controllers/admin.py
related: []
tags:
  - approval
  - workflow
  - platform-service
  - webhook
  - keycloak
  - notifications
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/Dockerfile
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/questions.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/files/iam-registration/payload.json
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/templates/awe/configmap.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/templates/awe/deployment.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/_helpers.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/admin.py
input_hash: 9fd21d5ffe4bb01ada992f95600bc25b85352b7a28fcad3f2eb0e8a721158067
---
## Purpose

AWE is a generic, configurable multi-stage approval workflow engine that sits as a sidecar to any OpenG2P module (Registry, PBMS, etc.). Caller services submit artifacts to AWE for approval; AWE resolves the stages and approvers defined in a versioned policy, fans out tasks to assignees, enforces SLAs, and pushes state changes back to the caller via signed webhook callbacks. It owns no domain knowledge — it knows only policies, tasks, decisions, and events — which lets it serve any module that can describe its approval rules as a policy and handle webhook notifications.

## Public surface

Six REST controller groups, all under `/v1/awe/`, served by a FastAPI application:

- **health** — `GET /health`, `/version`, `/config`. No auth required. Used for readiness probes and build metadata.
- **policies** — CRUD over approval policies and their versioned lifecycle. Read operations require `AWE_VIEWER` or `AWE_ADMIN`; mutations require `AWE_ADMIN`.
- **requests** — Submit artifacts for approval, query request status, cancel in-flight requests.
- **tasks** — Claim, complete, reassign, and query individual approval tasks assigned to a user.
- **delegation** — Manage time-bounded delegation rules so an approver can delegate their role to a colleague.
- **admin** — Operational endpoints: browse webhook deliveries, manually retry failed/exhausted deliveries, query the audit log, and proxy Keycloak user/client/role/group lookups for the policy editor UI. Admin mutations require `AWE_ADMIN`; reads accept `AWE_VIEWER`.

All protected endpoints use Bearer token auth. Tokens are verified against Keycloak's JWKS endpoint; AWE enforces `AWE_ADMIN` and `AWE_VIEWER` roles extracted from the token claims. No API keys or session cookies.

Full path and schema detail: [`raw/repos/awe/docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json).

## Data model

AWE owns eight core tables:

- **approval_policy** — the versioned policy definition. A `policy_key` names a logical policy; multiple rows with different `version` numbers can exist, but only one can be `ACTIVE` at a time. Requests are pinned to the policy version at submission.
- **approval_stage** — ordered stages within a policy. Each stage carries a `mode` (ANY/ALL/quorum count), an SLA in hours, skip conditions, escalation rules (stored as JSON), and a `parallel_group` for fan-out.
- **approver_rule** — per-stage rules that resolve to an approver identity. `rule_type` distinguishes `user`, `role`, `group`, and `email`; `kind` distinguishes `approver` from `observer`.
- **approval_request** — a single artifact submitted for approval. Tracks `status`, `current_stage_order`, `callback_url`, and a freeform `context` JSON blob supplied by the caller.
- **approval_task** — one work item per resolved approver per stage. Carries `assignee`, optional `delegated_from` / `reassigned_from`, `due_at`, `status`, and a `search_text` column for full-text search.
- **approval_decision** — the recorded approve/reject action on a completed task. Immutable once written.
- **approval_event** — an append-only log of lifecycle events (`stage_started`, `request_approved`, etc.) associated with a request. The webhook dispatcher reads from this table.
- **webhook_delivery** — one row per outbound delivery attempt of an event. Tracks `status`, attempt counter, backoff schedule, last HTTP status code, and last error message.
- **audit_action** — admin and ops actions (delivery retries, policy activations, cancellations) with before/after snapshots for a full audit trail.

Point at migration files for column-level detail.

## Rationale

**One shared instance per environment.** AWE is deployed once per environment by `commons-services` and serves every caller module (Registry, PBMS and others). Registries no longer bundle their own AWE; they point at the shared one and register their callback secret with it. Because the instance is shared, each module must prefix its `policy_key` values (`registry.*`, `pbms.*`). A dedicated instance per module is possible but not the default; it suits modules with separate governance owners. The AWE repository README still says one deployment per module, which is out of date. See [[source-gitbook-platform-platform-services-approval-workflow-engine-deployment]].

**Policy versioning with version pinning.** A request is pinned to the exact policy version that was active when it was submitted. This allows policy authors to publish a new version while in-flight requests continue against the old rules — a correctness guarantee important when approval rules change mid-batch.

**Signed webhook callbacks rather than polling.** Caller services register a `callback_url` at submission time. AWE dispatches signed HTTP POSTs to that URL as state changes occur, with exponential backoff and a configurable maximum attempt count. This keeps the caller stateless with respect to AWE — no polling loop, no shared session — and the admin UI surfaces the delivery history when debugging integration failures.

**Keycloak-native approver resolution.** Policy rules reference Keycloak role names, group names, and usernames directly — not internal user IDs. AWE resolves them at task-creation time against Keycloak's admin API using a service account (`awe-admin-resolver`) with `view-users`, `view-clients`, and `query-groups` realm-management roles. This means policy authors think in IAM vocabulary, and approver lists stay current as Keycloak group membership changes.

**Soft-import of the notification connector.** The openg2p-notification/Novu connector is built into the Docker image but soft-imported at runtime — AWE functions without it. Novu is the only supported notification provider. This keeps the notification path optional without branching the application code.

**Public PKCE client for the admin SPA.** The bundled admin UI uses `awe-staff`, a public Keycloak client with PKCE (RFC 7636). Browser-side clients cannot protect a client secret; PKCE replaces the secret cryptographically. The companion `awe-admin-resolver` confidential client is used exclusively for server-side Keycloak admin API calls.

## State and lifecycle

**Policy lifecycle:**

```
DRAFT → ACTIVE → (superseded by a newer ACTIVE version)
```

A new policy always starts as `DRAFT`. Only an `AWE_ADMIN` can activate it. Activating a version implicitly retires the previous active version for that `policy_key`. Requests submitted against a retired version continue to completion — the version row is never deleted.

**Request lifecycle:**

```
PENDING → (stage processing) → APPROVED
                              → REJECTED
                              → CANCELLED
```

A request moves stage by stage. When all tasks in a stage reach quorum (mode determines whether ANY or ALL must decide), the request advances to the next stage. After the final stage, the request moves to `APPROVED`. A single rejection in a stage that requires consensus causes the request to move to `REJECTED`. An explicit admin cancel moves it to `CANCELLED` regardless of stage.

**Task lifecycle:**

```
PENDING → CLAIMED → APPROVED
                 → REJECTED
         → EXPIRED (SLA breach, may trigger escalation)
         → REASSIGNED (admin re-assignment; original task superseded)
         → DELEGATED (approver delegates; original task superseded)
```

**Webhook delivery lifecycle:**

```
PENDING → DELIVERED
        → FAILED (attempt-level; retried up to max_attempts)
        → EXHAUSTED (max_attempts reached; admin can manually retry → PENDING)
```

## Dependencies

**Internal (OpenG2P stack):**
- OpenG2P IAM staff portal — AWE registers itself as a tile at Helm install time via an `iam-register` Job.
- OpenG2P Registry / PBMS (or any other module) — these are callers, not dependencies. AWE's callback URL model means it only needs to know the caller's webhook endpoint.

**External:**
- **PostgreSQL** — primary store; `pg_trgm` extension required for full-text task search.
- **Keycloak** — JWT verification (JWKS endpoint) and approver resolution (Keycloak admin API). AWE consumes the same `staff` realm as Registry and PBMS.
- **Novu** (optional) — notification dispatch via the openg2p-notification connector. AWE fires 8 event types: `approval.stage_started`, `approval.task_reassigned`, `approval.stage_escalated`, `approval.task_expired`, `approval.request_approved`, `approval.request_rejected`, `approval.request_cancelled`, `approval.stage_quorum_skipped`. Each event maps to a Novu workflow trigger ID; removing a key from the map silences that notification class.
- **openg2p-helm common library** (v2.30.0) — shared Helm helper templates.

## Cross-layer flows

- Artifact submission and multi-stage approval progression — no flow page exists yet.
- Webhook delivery and retry on caller callback failure — no flow page exists yet.
- SLA breach escalation and task expiry — no flow page exists yet.
- Policy authoring and activation by an AWE_ADMIN operator — no flow page exists yet.

## Deployment shape

The Helm chart (`helm/openg2p-awe`) deploys two workloads under a shared Istio VirtualService on a single hostname:

- **awe** (backend) — FastAPI/Gunicorn container. Default 2 workers; HPA-scalable. Config mounted as a Kubernetes ConfigMap; no config embedded in the image.
- **awe-ui** (optional SPA) — nginx container. Keycloak URL/realm/clientId injected at boot via a ConfigMap-mounted `config.json` to avoid a per-environment image rebuild.

The VirtualService routes `/v1/awe/*` to the backend and `/` (catch-all) to the SPA, with Istio prefix matching ensuring API calls are never swallowed by the SPA route.

Three Helm subcharts handle first-install provisioning:
- `postgres-init` — creates the database and user, enables `pg_trgm`.
- `keycloak-init` — creates `awe-staff` and `awe-admin-resolver` Keycloak clients, materialises `AWE_ADMIN` / `AWE_VIEWER` roles, grants the resolver service account `view-users` + `view-clients` + `query-groups`, seeds the `admin` user with `AWE_ADMIN`.
- IAM register Job — registers the AWE tile with the IAM staff portal.

Key operator-visible config knobs surfaced in `questions.yaml`: webhook timeout, max attempts, SLA check interval, notification enable/disable, notification provider URL, and staff portal base URL for notification deep-links.

## Where to read deeper

- [`raw/repos/awe/docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json) — full OpenAPI 3.1 spec: all paths, request/response schemas, error codes.
- [`raw/repos/awe/src/awe/controllers/__init__.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/controllers/__init__.py) — controller registry (router names → domain groups).
- [`raw/repos/awe/src/awe/controllers/_helpers.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/controllers/_helpers.py) — model-to-schema mappers; most informative single file for understanding the full data shape.
- [`raw/repos/awe/src/awe/controllers/admin.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/controllers/admin.py) — admin and audit endpoints; illustrates the auth pattern and audit trail write pattern in full.
- [`raw/repos/awe/helm/openg2p-awe/values.yaml`](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/values.yaml) — canonical config surface including Keycloak wiring, notification workflow map, and database provisioning.
- [`raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml`](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/templates/virtualservice.yaml) — VirtualService routing strategy (backend-first prefix ordering).
- [`raw/repos/awe/Dockerfile`](https://github.com/OpenG2P/awe/blob/develop/Dockerfile) — multi-stage build; shows notification connector wheel build and soft-import pattern.
