---
title: OpenG2P Approval Workflow Engine (AWE)
type: entity
slug: entity-awe
commit_sha: 760244bc6e00cd15896c88ec8345a469ada70642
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
  - raw/repos/awe/src/awe/controllers/policy.py
related: []
tags:
  - approval
  - workflow
  - platform-service
  - python
  - fastapi
  - async
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/Dockerfile
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/helm/openg2p-awe/questions.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/helm/openg2p-awe/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/helm/openg2p-awe/templates/awe/configmap.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/src/awe/controllers/_helpers.py
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/src/awe/controllers/delegation.py
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/src/awe/controllers/health.py
  - >-
    https://github.com/OpenG2P/awe/blob/760244bc6e00cd15896c88ec8345a469ada70642/src/awe/controllers/policy.py
---
## Purpose

AWE is a generic, configurable multi-stage approval workflow service that any OpenG2P module (Registry, PBMS, etc.) can use to gate artifact changes behind human sign-off. Caller modules POST artifacts to AWE referencing a named policy; AWE resolves the approvers at each stage (by Keycloak user, role, or group), assigns tasks, enforces SLAs, and notifies the caller of every state change via a signed webhook callback. AWE is deployed once per caller module — it is not a shared multi-tenant service — so each module owns its own policy namespace, database, and configuration surface.

## Public surface

Six controller groups expose a REST-shaped API (GET for reads, POST/PUT/PATCH/DELETE for mutations), all under the `/v1/awe/` prefix and versioned at `v1`:

- **health** — readiness probe, version/build metadata, effective config dump (no auth required).
- **policies** — CRUD for versioned approval policies plus a `simulate` endpoint that runs the resolver against a sample context without submitting a real request. Useful for policy authors to preview which approvers a given input would resolve to.
- **requests** — submit, list, fetch, and cancel approval requests. Entry point for caller modules.
- **tasks** — list, claim, decide (approve / reject / return), and reassign approval tasks. The surface the approver UI or integration drives.
- **admin** — inspect and retry webhook deliveries; browse the filterable audit trail.
- **delegations** — create and delete out-of-office delegation windows that redirect tasks from one user to another for a time interval.

Auth is JWT bearer, validated against Keycloak JWKS. Two roles govern access: `AWE_ADMIN` (full read + write, including mutations) and `AWE_VIEWER` (read-only). All error responses follow a shared `openg2p.awe` envelope with typed error codes (`AWE-001` through `AWE-010`). Full path list in `raw/repos/awe/docs/openapi.json`.

Notable endpoint worth calling out: `POST /v1/awe/policies/{policy_key}/versions/{version}/activate` archives the previously-active version atomically — only one version per `policy_key` can be `ACTIVE` at a time, and in-flight requests remain bound to the version snapshot they were submitted against.

## Data model

AWE owns ten tables across three functional areas:

**Policy definition** — `ApprovalPolicy` is the versioned rulebook, scoped by `policy_key` + `version`. `ApprovalStage` defines ordered stages within a policy, each carrying its approval mode, SLA hours, skip conditions, parallel group membership, and on-breach behaviour. `ApproverRule` records who approves at a stage (rule type: `user`, `role`, or `group`; kind: `approver`, `observer`, or `escalation`).

**Request execution** — `ApprovalRequest` is a submitted artifact bound to a specific `policy_version` at submission time; re-versioning a policy does not affect in-flight requests. `ApprovalTask` is the per-assignee work item created when a stage opens; it carries delegation history (`delegated_from`, `reassigned_from`) and SLA deadline (`due_at`). `ApprovalDecision` is the immutable record written when a task is acted on.

**Infrastructure** — `ApprovalEvent` records every state change and drives outbound callbacks. `WebhookDelivery` tracks per-event delivery attempts and retry state. `AuditAction` is the admin-ops audit trail, capturing actor, before/after snapshots, and action metadata. `UserDelegation` stores time-windowed delegation rules consulted during task creation.

Point at migration files for column detail (not included in the ingested structural extract; see `raw/repos/awe/` for schema source).

## Rationale

**One deployment per module.** Prevents cross-module policy leakage and allows each module to configure its own Keycloak realm bindings, database, and SLA parameters independently. The trade-off is that each module team must provision its own AWE instance.

**Webhook callbacks, not polling.** Caller modules receive an immediate signed callback on every state change rather than polling AWE. This keeps the caller's database in sync without a long-polling overhead, at the cost of requiring a publicly reachable callback URL and retry logic on both sides. AWE handles the retry side (configurable `max_attempts` and exponential `backoff_seconds`); the caller must be idempotent.

**Policy versioning with snapshot-at-submission.** In-flight requests stay bound to the policy version active when they were submitted. This prevents mid-flight rule changes from invalidating an approval chain — a deliberate correctness choice over simplicity.

**Public PKCE client for the admin SPA.** The admin portal uses a public Keycloak client (no `client_secret`) with PKCE. The values.yaml comments cite RFC 8252 and 7636 explicitly: a browser cannot keep a secret, so PKCE replaces the `client_secret` cryptographically. A second confidential service-account client (`awe-admin-resolver`) is kept separate for server-side Keycloak admin API calls, limiting the blast radius of a compromised SPA token.

**Approver resolution via Keycloak admin API.** When a stage rule specifies `role:` or `group:` rather than a literal user list, AWE calls Keycloak's admin API at task-creation time to expand the members. This adds a synchronous Keycloak dependency on the hot path but avoids storing a user directory in AWE itself. The resolver service account needs `view-users`, `view-clients`, and `query-groups` realm-management roles; if the realm enables Fine-Grained Admin Permissions, per-client grants are also needed (noted in `values.yaml`).

**Background tasks within the single process.** Webhook dispatcher, SLA monitor, and email notifier run as asyncio background tasks inside the Uvicorn process rather than as separate workers. This simplifies deployment (one container, one config) at the cost of contention under high load — acceptable for the trial-volume workloads the default single-replica setup targets.

## State and lifecycle

**Policy version**: `DRAFT → ACTIVE → ARCHIVED`. Only one version per `policy_key` can be `ACTIVE`. Calling `activate` on a version atomically archives the current active. Drafts can be edited in place; active and archived versions are immutable.

**Approval request**: `PENDING → (stage processing) → APPROVED | REJECTED | CANCELLED`. The current stage advances when all required tasks for that stage reach a terminal state. Cancellation is possible at any point before terminal state.

**Approval task**: `OPEN → CLAIMED → COMPLETED | RETURNED | CANCELLED`. A task is claimed before a decision is recorded; `returned` sends the request back to an earlier stage or the requester.

**Webhook delivery**: `pending → delivered | failed → exhausted`. Failed deliveries are retried with exponential backoff up to `max_attempts`. Exhausted deliveries can be manually re-queued via `POST /v1/awe/admin/deliveries/{id}/retry`, which resets attempt count and fires on the next dispatcher tick.

## Dependencies

**Internal (callers, not dependencies):** OpenG2P Registry, PBMS, and any other module that deploys AWE as a sidecar service. AWE has no runtime dependency on those modules; they call AWE over HTTP and receive callbacks.

**External:**
- PostgreSQL — primary store for all data. Connection via `DB_HOST / DB_PORT / DB_NAME / DB_USER / DB_PASSWORD` environment variables; password never baked into image.
- Keycloak — JWT validation (JWKS endpoint) for all authenticated endpoints; admin API for `role:` and `group:` approver rule resolution. Shares the `staff` realm with Registry/PBMS in the reference deployment.
- SMTP server — optional email notifier for approver notifications. Disabled by default; configured via `notifier.*` values.

**Helm sub-charts:** `postgres-init` (database and user provisioning), `keycloak-init` (client, role, and role-mapping provisioning), `openg2p-helm/common` (shared Helm helpers, version 2.30.0).

## Cross-layer flows

- Artifact submission and multi-stage approval resolution — no flow page exists yet.
- Webhook delivery and retry from AWE to caller module — no flow page exists yet.
- Approver task claim and decision recording — no flow page exists yet.
- SLA breach escalation — no flow page exists yet.

## Deployment shape

Two K8s Deployments in a single Helm release:

- **awe** — FastAPI backend on port 8000, single Uvicorn worker by default. HPA is available but disabled for trial deployments. Runs three asyncio background tasks: webhook dispatcher, SLA monitor, email notifier. Config mounted as `/app/config/config.yaml` from a ConfigMap. A `postgres-checker` init container gates startup on DB reachability.
- **awe-ui** — optional nginx SPA (the admin portal). Keycloak URL / realm / clientId injected at runtime via a ConfigMap mounted at `config.json` (no image rebuild per environment).

An Istio VirtualService routes `/v1/awe/` prefix to the backend and all other paths to the UI; path specificity ordering ensures API calls are matched first. The chart exposes about a dozen configurable parameters via `questions.yaml` (hostname, Keycloak coordinates, webhook and SLA tuning, SMTP, image tag, replica count).

See `raw/repos/awe/helm/openg2p-awe/` for the full chart and `raw/repos/awe/Dockerfile` for the multi-stage build (Python 3.13-slim, wheel build in stage 1, runtime in stage 2, runs as UID 1000).

## Where to read deeper

- `raw/repos/awe/docs/openapi.json` — full endpoint list, request/response schemas, error code catalogue.
- `raw/repos/awe/helm/openg2p-awe/values.yaml` — deployment defaults; contains authoritative commentary on Keycloak client design choices (PKCE rationale, service-account role grants, delegation vs confidential client).
- `raw/repos/awe/helm/openg2p-awe/templates/awe/configmap.yaml` — canonical mapping of Helm values to AWE config file keys; useful for understanding what each `appConfig.*` value actually controls.
- `raw/repos/awe/src/awe/controllers/__init__.py` — router mount index; entry point for understanding the full controller surface.
- `raw/repos/awe/src/awe/controllers/policy.py` — policy version lifecycle logic and the `simulate` endpoint.
- `raw/repos/awe/src/awe/controllers/admin.py` — webhook retry and audit log endpoints; illustrates the audit record pattern used across all mutations.
