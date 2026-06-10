---
title: OpenG2P Approval Workflow Engine (AWE)
type: entity
slug: entity-awe
commit_sha: de52470b9a0fc32e21076f610d2cad72ea01b7f4
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/Dockerfile
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml
  - raw/repos/awe/helm/openg2p-awe/templates/awe/configmap.yaml
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/_helpers.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/src/awe/controllers/delegation.py
  - raw/repos/awe/src/awe/controllers/health.py
  - raw/repos/awe/src/awe/controllers/policy.py
related: []
tags:
  - workflow
  - approval
  - platform-service
  - async
  - keycloak
  - webhook
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/Dockerfile
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/helm/openg2p-awe/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/helm/openg2p-awe/templates/awe/configmap.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/_helpers.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/delegation.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/health.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/policy.py
---
## Purpose

AWE is a generic, configurable multi-stage approval workflow service that decouples approval logic from the modules that need it (Registry, PBMS, and others). Caller services submit an artifact (e.g., a change request or beneficiary record) with a callback URL; AWE resolves which approvers are required at each stage by querying Keycloak for role and group membership, assigns tasks, tracks decisions, and fires signed webhook callbacks to the caller whenever request state changes. One AWE instance is deployed per module — this is an explicit architectural constraint, not an implementation accident.

## Public surface

Six controller groups exposed under the `/v1/awe/` prefix. Auth uses Keycloak-issued JWTs validated against the realm's JWKS endpoint. Two roles gate access: `AWE_ADMIN` (full read+write) and `AWE_VIEWER` (read-only). Health and version endpoints are unauthenticated.

- **health** (3 GET, no auth) — readiness probe, version/build metadata, effective non-sensitive config dump. The config endpoint deliberately redacts secrets, making it safe for ops tooling.
- **policies** — versioned policy definitions. Reads require `AWE_VIEWER` or `AWE_ADMIN`; creates, edits, activate/archive transitions require `AWE_ADMIN`. The `simulate` sub-endpoint is notable: it runs the resolver against a sample context so admins can preview which approvers a given input would resolve to before activating a policy. Versioned by `policy_key` + integer `version`; activating one version archives the previously active version atomically.
- **requests** — callers submit an artifact for approval here. AWE creates tasks for the first stage, tracks stage-by-stage progression, and notifies the caller via webhook on every state change.
- **tasks** — individual approver work items. Approvers claim, decide (approve/reject/abstain), delegate, or reassign tasks. Mutations are available to any authenticated user acting on tasks assigned to them; `AWE_ADMIN` can also manage tasks operationally.
- **delegations** — out-of-office windows. An admin creates a delegation window (`user_id → delegate_to` with a time range); task creation rewrites assignees through any active delegation for that user. `AWE_VIEWER` can list; `AWE_ADMIN` creates and deletes.
- **admin** — operational endpoints: browse webhook deliveries (filter by status or request), manually retry a failed/exhausted delivery, and browse the audit log (filter by actor, action, resource, or date range).

Full path and schema detail in `raw/repos/awe/docs/openapi.json`.

## Data model

Ten core tables across three functional clusters:

**Policy definition cluster:**
- `ApprovalPolicy` — one row per `(policy_key, version)` pair; owns the metadata and status for a single version. Only one version per key may be `ACTIVE` at a time.
- `ApprovalStage` — ordered stages within a policy (`stage_order`). Carries mode (any/all/threshold), SLA hours, skip-if conditions, and `on_empty` / `on_breach` behaviours. References its policy.
- `ApproverRule` — individual resolver rules on a stage: `rule_type` (`user`, `role`, `group`), `rule_value`, and `kind` (`approver` vs. `watcher`). Escalation rules are stored denormalised as `escalation_rules_json` on the stage.

**Request execution cluster:**
- `ApprovalRequest` — an artifact submitted for approval; carries `policy_key` + `policy_version` (snapshot at submission), `artifact_type`, `artifact_id`, `source_service`, `requester`, arbitrary `context` JSON, `callback_url`, and `current_stage_order`. Status tracks overall outcome.
- `ApprovalTask` — one per resolved approver per stage per request. Records `assignee`, `kind`, delegation/reassignment provenance (`delegated_from`, `reassigned_from`), claim and completion timestamps, and a reference to the recorded decision.
- `ApprovalDecision` — the recorded decision (approve/reject/abstain) with `actor`, `comment`, and optional `attachments_ref`. Linked to both the task and the request + stage.
- `ApprovalEvent` — domain events emitted on each state change (request status transitions, task assignments). The webhook dispatcher reads from this table.

**Operations cluster:**
- `WebhookDelivery` — one row per delivery attempt sequence. Tracks `status` (`pending / delivered / failed / exhausted`), `attempt` count, `next_attempt_at` (backoff scheduling), last HTTP status code, and last error.
- `AuditAction` — append-only audit trail for all `AWE_ADMIN` mutations; stores `before` and `after` JSON snapshots alongside actor, action string, resource type/id, and summary.
- `UserDelegation` — active delegation windows with time bounds (`starts_at`, `ends_at`). Task creation queries this table on every approver resolution.

No migration files were present in the extracted sources; see the source repository for schema details.

## Rationale

**One deployment per module.** The README states this explicitly. It keeps policy namespaces and approval histories fully isolated between modules — Registry change-request policies don't mix with PBMS payment approval policies — and lets each module tune AWE's webhook, SLA, and notifier config independently.

**Policy versioning.** In-flight requests are bound to the `(policy_key, version)` at submission time, so an operator can activate a new policy version without invalidating decisions already in progress under the prior version. The `simulate` endpoint lets operators validate a draft before activating.

**Keycloak admin API for approver resolution.** AWE resolves `role:` and `group:` approver rules by calling Keycloak's admin REST API via a service-account client (`awe-admin-resolver`). This avoids AWE maintaining its own user/group directory and keeps it aligned with whatever the organisation's IAM holds. The service account requires `view-users`, `view-clients`, and `query-groups` realm-management roles; `view-clients` is needed to translate `clientId → internal UUID` before querying client-role members.

**Public Keycloak client for the admin SPA.** The `awe-admin-portal` Keycloak client is explicitly `publicClient: true` with PKCE (RFC 8252 / 7636). The values.yaml comment states the rationale: a browser cannot keep a client secret; PKCE replaces the client_secret cryptographically. Using `webOrigins: ["+"]` (which expands to the non-wildcard redirect URIs) avoids the CORS breakage that a literal `*` redirect URI would cause.

**Signed webhook callbacks.** Callers cannot reliably poll AWE for state changes — there may be many in-flight requests across many callers. Pushing signed state-change events to the caller's callback URL inverts the coupling and lets callers react without polling. The retry/backoff machinery (`max_attempts`, `backoff_seconds` list) handles transient caller downtime.

**Delegation model.** The delegation rewrite happens at task-creation time, not at resolution time. This means a delegation created after a request is submitted does not retroactively reassign existing tasks — only new tasks for new stages pick up the active delegation window.

## State and lifecycle

**Policy version:** `DRAFT → ACTIVE → ARCHIVED`. Activating a version atomically archives the previously active version of the same `policy_key`. Only `DRAFT` versions can be edited in place. Archived versions are read-only.

**ApprovalRequest:** `PENDING → (stage-by-stage progression) → APPROVED | REJECTED | CANCELLED`. The `current_stage_order` field advances as each stage completes. A cancellation endpoint allows callers to abort an in-flight request.

**ApprovalTask:** `pending → claimed → completed`. Additional side transitions: `delegated` (reassigned by delegation window) and `reassigned` (admin or user-initiated reassignment). `claimed_at` and `completed_at` timestamps track the SLA clock.

**WebhookDelivery:** `pending → delivered` on success; `pending → failed` on each failed attempt; `failed → exhausted` after `max_attempts` is exceeded. An `AWE_ADMIN` can manually retry an exhausted or failed delivery via `POST /v1/awe/admin/deliveries/{id}/retry`, which resets `status` to `pending` and `attempt` to 0.

## Dependencies

**Internal:**
- OpenG2P Registry — primary caller; submits change requests for approval
- OpenG2P PBMS — secondary caller; submits payment or beneficiary approval requests

**External:**
- PostgreSQL — primary data store; async access via SQLAlchemy
- Keycloak — JWT validation (JWKS endpoint) + admin API for role/group member resolution (`awe-admin-resolver` service account)
- SMTP server — optional; used by the email notifier to alert approvers when tasks are assigned
- OpenG2P Helm common library (v2.30.0) — shared Helm templating helpers

## Cross-layer flows

- Approval request submission (caller → AWE policy resolution → task creation → webhook callback) — no flow page exists yet
- SLA breach handling (background SLA monitor → stage escalation → webhook callback) — no flow page exists yet
- Webhook delivery retry (dispatcher background loop → callback to caller → audit) — no flow page exists yet
- Approver resolution via Keycloak admin API (AWE resolver → Keycloak `view-users` / `query-groups` → task assignee list) — no flow page exists yet

## Deployment shape

Two Kubernetes Deployments within the single `openg2p-awe` Helm chart: the FastAPI backend (`awe`) and a separate nginx SPA (`awe-ui`). An Istio VirtualService routes `/v1/awe/*` to the backend and everything else to the UI — the more-specific prefix is declared first so Istio's ordered-match evaluation sends API calls to the backend and falls through to the SPA for all other paths.

Backend defaults to 1 replica; HPA is available (CPU/memory targets, configurable min/max). Config is injected via a Kubernetes ConfigMap mounted at `/app/config/config.yaml` — this is where webhook timeouts, backoff schedules, SLA check interval, Keycloak coordinates, and notifier settings live. `DB_PASSWORD` is never baked into the image and must be supplied at runtime.

Subcharts: `postgres-init` creates the database and user on first install; `keycloak-init` provisions both Keycloak clients, their roles, and service-account role mappings.

See `raw/repos/awe/helm/openg2p-awe/` for values and templates; `raw/repos/awe/Dockerfile` for the multi-stage build.

## Where to read deeper

- `raw/repos/awe/docs/openapi.json` — full endpoint paths, request/response schemas, error codes
- `raw/repos/awe/helm/openg2p-awe/values.yaml` — config surface, Keycloak client provisioning rationale (inline comments), SLA/webhook/notifier defaults
- `raw/repos/awe/helm/openg2p-awe/templates/virtualservice.yaml` — backend vs. UI routing logic and the rationale for declaration order
- `raw/repos/awe/src/awe/controllers/_helpers.py` — model-to-output mappers that reveal the full shape of all domain objects
- `raw/repos/awe/src/awe/controllers/policy.py` — policy versioning and simulate logic
- `raw/repos/awe/src/awe/controllers/admin.py` — webhook delivery retry and audit log access patterns
