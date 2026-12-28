---
title: OpenG2P Approval Workflow Engine (AWE)
type: entity
slug: entity-awe
commit_sha: dc4d45a260d19270d34aaa4b285d3d8dfb5c1229
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/_helpers.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/Dockerfile
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/helm/openg2p-awe/questions.yaml
  - raw/repos/awe/helm/openg2p-awe/files/iam-registration/payload.json
  - raw/repos/awe/helm/openg2p-awe/templates/awe/configmap.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml
  - raw/repos/awe/requirements-test.txt
related: []
tags:
  - platform-service
  - workflow
  - approval
  - webhook
  - keycloak
  - python
  - fastapi
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/_helpers.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/admin.py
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
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/requirements-test.txt
input_hash: 531af673c10ad6e4e7f6183c5d2bb5bc8298969d5ded005292a8b8123b5d0ed9
---
## Purpose

AWE is a standalone, module-agnostic approval workflow engine for the OpenG2P platform. It decouples the question "who needs to approve this, and in what order?" from the modules that generate things needing approval (Registry change-requests, PBMS disbursements, etc.). Caller services submit an artifact to AWE, which resolves the multi-stage approval pipeline defined in a versioned policy, assigns tasks to approvers (resolved from Keycloak users, roles, or groups), enforces SLAs with escalation, and notifies the caller via signed webhook callbacks as state progresses. One shared AWE per environment serves all modules.

## Public surface

32 operations across 6 controller groups (health, policies, requests, tasks, admin, delegations): GET 18, POST 11, PATCH 1, PUT 1, DELETE 1. All authenticated endpoints require a Keycloak-issued Bearer token validated against the configured realm and JWKS URL. Only two roles exist: `AWE_ADMIN` (full read/write including cancellations and retries) and `AWE_VIEWER` (read-only). Every mutation requires `AWE_ADMIN`; list/read operations accept either role. The API prefix is `/v1/awe/`.

Group summaries:
- **health** (3) — liveness probe, version/build metadata, effective non-sensitive config view.
- **policies** (9) — versioned policy CRUD and lifecycle transitions (draft → activate → deprecate). A `policy_key` namespace enforces uniqueness per active version; creating a duplicate key returns 409.
- **requests** (5) — submit new approval requests (the caller-facing entry point), list, get, cancel, and re-evaluate requests.
- **tasks** (5) — list tasks (filtered by assignee or stage), claim a task, submit a decision, reassign, and get task details. Full-text search on tasks is supported via `pg_trgm`.
- **admin** (7) — webhook delivery inspection and manual retry, audit trail browsing, and Keycloak user/role/group search endpoints used by the policy-authoring UI for rule pickers.
- **delegations** (3) — create, list, and revoke task delegations so approvers can temporarily reassign their queue.

One endpoint worth calling out: `POST /v1/awe/admin/deliveries/{id}/retry` resets delivery attempt counter and re-queues a webhook immediately — this is the operational recovery path when a callback target was unreachable. Full path list in [`docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json).

## Data model

AWE owns nine logical entities. No migration file is in the structural snapshot; the model shape is reconstructed from controller and schema code. See [`src/awe/controllers/_helpers.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/controllers/_helpers.py) for the full set of serialisers that map each ORM model to its API output schema.

- **ApprovalPolicy** — a versioned approval template. Identified by `policy_key + version`. Carries flags like `forbid_self_approval` and `forbid_repeat_approvers`. Each policy owns an ordered collection of stages.
- **ApprovalStage** — one step in the pipeline. Has `stage_order`, `mode` (e.g. quorum with `mode_value`), `sla_hours`, a `skip_if` condition, an `on_empty` behaviour when no approvers resolve, an optional `parallel_group` for concurrent stages, and an `on_breach` escalation path. Escalation rules are stored as a JSON array alongside the stage.
- **ApproverRule** — a rule attached to a stage specifying who approves. `rule_type` is `user`, `role`, or `group`; `kind` is `approver` or `observer`. Resolution of role/group rules happens at request time via the Keycloak admin API.
- **ApprovalRequest** — a live approval run for one artifact. Carries `artifact_type`, `artifact_id`, `source_service`, `requester`, caller-supplied `context`, and a `callback_url`. Tracks `status` and `current_stage_order`.
- **ApprovalTask** — an individual work item assigned to one approver for one stage of one request. Tracks `assignee`, `kind` (approver/observer), delegation chain (`delegated_from`, `reassigned_from`), `status`, `claimed_at`, `completed_at`, and `due_at`.
- **ApprovalDecision** — the recorded outcome of a completed task. Carries `actor`, `action` (approve/reject/etc.), `comment`, and `attachments_ref`.
- **ApprovalEvent** — append-only event log for a request. The event type mirrors the notification event keys (e.g. `approval.stage_started`, `approval.request_approved`).
- **WebhookDelivery** — outbound callback delivery record per event. Tracks `status`, `attempt`, `next_attempt_at`, `last_status_code`, and `last_error`. Drives the async dispatch loop with configurable backoff and `max_attempts`.
- **AuditAction** — admin-action audit trail with `actor`, `action`, `resource_type`, `resource_id`, `before`/`after` JSON snapshots, and `occurred_at`. Used by the `/admin/audit` endpoint.

## Rationale

**One shared instance per environment.** AWE is deployed once per environment by `commons-services` and serves every caller module (Registry, PBMS and others). Registries no longer bundle their own AWE; they point at the shared one and register their callback secret with it. Because the instance is shared, each module must prefix its `policy_key` values (`registry.*`, `pbms.*`). A dedicated instance per module is possible but not the default; it suits modules with separate governance owners.

**Webhook-callback rather than polling**: Callers supply a `callback_url` at request submission. AWE pushes state-change events asynchronously via signed callbacks rather than requiring callers to poll. This matches the decoupling intent — callers don't need to know AWE's internal stages, only their own artifact state.

**Keycloak as the identity and directory layer**: Approver rules reference Keycloak users, realm roles, and groups directly. AWE's `awe-admin-resolver` service account needs `view-users`, `view-clients`, and `query-groups` realm-management roles to translate rule references into concrete assignee lists at request time. This avoids AWE maintaining its own user directory but creates a hard runtime dependency on Keycloak admin API availability.

**Versioned policies with activation lifecycle**: The 409 on creating a duplicate `policy_key` and the DRAFT → ACTIVE state machine ensure that requests always bind to a specific policy version. This means active requests are unaffected by policy updates — a deliberate consistency guarantee for in-flight approvals.

**Soft-import notification connector**: The Dockerfile builds the `openg2p-notification` (Novu) connector as a separate wheel and installs it at image build time, but the application soft-imports it. This means the service starts cleanly even if the connector is misconfigured, and notification failures don't crash the core approval flow.

## State and lifecycle

**Policy lifecycle**
```
DRAFT → ACTIVE → DEPRECATED
```
Only one ACTIVE version per `policy_key` is permitted. Attempting to activate a version in the wrong state returns 409.

**Request lifecycle**
```
submitted → PENDING → IN_PROGRESS (stage processing) → APPROVED | REJECTED | CANCELLED
```
The notification event names (`approval.request_approved`, `approval.request_rejected`, `approval.request_cancelled`) confirm these terminal states. Requests move through stages sequentially (or in parallel groups); each stage transition advances `current_stage_order`.

**Task lifecycle**
```
assigned → CLAIMED → COMPLETED (approve/reject) | EXPIRED
```
Expired tasks trigger the `approval.task_expired` notification and may escalate the stage via `on_breach` rules. Tasks may be delegated or reassigned before claiming; both create a delegation chain via `delegated_from`/`reassigned_from`.

**Stage execution**
```
STARTED → (quorum or first-approval or unanimous, per mode) → COMPLETED | ESCALATED (SLA breach) | SKIPPED (skip_if condition met)
```
When a stage resolves to no approvers and `on_empty` is configured to skip, `approval.stage_quorum_skipped` is emitted.

**WebhookDelivery lifecycle**
```
PENDING → (dispatch attempt) → DELIVERED | FAILED (retryable) → EXHAUSTED (max_attempts reached)
```
Admin can manually re-queue any non-delivered delivery, resetting attempt counter to zero.

## Dependencies

**Internal (OpenG2P)**
- Keycloak (IAM) — JWT validation, JWKS endpoint, admin API for user/role/group resolution at policy-stage evaluation time. Shares the `staff` realm with Registry and PBMS.
- OpenG2P IAM staff-portal — AWE self-registers its tile and two roles (`AWE_ADMIN`, `AWE_VIEWER`) via a Helm hook Job at install/upgrade.
- Novu (commons subchart) — notification dispatch; optional, soft-imported. Event-to-workflow mapping is configured as a JSON map so individual notification types can be turned off without code changes.

**External / infrastructure**
- PostgreSQL — primary data store. Requires the `pg_trgm` extension for task full-text search.
- Python 3.13, FastAPI, SQLAlchemy async (asyncpg driver implied by aiosqlite in test deps), Gunicorn.

## Cross-layer flows

- Artifact approval flow (caller service submits to AWE → stage/task lifecycle → webhook callback to caller) — no flow page exists yet.
- SLA monitoring and escalation sweep — no flow page exists yet.
- Webhook dispatch and retry loop (background worker → delivery table → caller callback endpoint) — no flow page exists yet.

## Deployment shape

The `openg2p-awe` Helm chart deploys two Kubernetes services: the Python API backend (`awe`) and an optional SPA admin portal (`awe-ui`). An Istio VirtualService routes `/v1/awe/*` to the backend and `/` (catch-all) to the UI. The backend defaults to 2 Gunicorn workers; the Helm `questions.yaml` exposes HPA min/max replicas for production scaling. Three init subcharts handle bootstrapping: `postgres-init` (creates database and user, enables `pg_trgm`), `keycloak-init` (creates `awe-staff` and `awe-admin-resolver` clients with the correct role mappings), and an IAM registration Job (registers the AWE tile in the shared staff portal). The SPA reads its Keycloak coordinates from a ConfigMap-mounted `config.json` injected at nginx serve time, allowing per-environment Keycloak URLs without an image rebuild.

## Where to read deeper

- [`docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json) — full operation list with request/response schemas, error codes, and auth requirements.
- [`src/awe/controllers/_helpers.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/controllers/_helpers.py) — model-to-output mappers; the clearest single-file view of the full data model shape.
- [`src/awe/controllers/admin.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/controllers/admin.py) — webhook delivery and audit trail operations; shows the operational recovery surface.
- [`helm/openg2p-awe/values.yaml`](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/values.yaml) — full config surface including notification workflow map, Keycloak client provisioning details, and database naming conventions.
- [`helm/openg2p-awe/templates/virtualservice.yaml`](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/templates/virtualservice.yaml) — Istio routing logic and the backend/UI split.
- [`helm/openg2p-awe/files/iam-registration/payload.json`](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/files/iam-registration/payload.json) — IAM registration payload; defines the two roles (`AWE_ADMIN`, `AWE_VIEWER`) as they appear in the platform's application catalogue.
