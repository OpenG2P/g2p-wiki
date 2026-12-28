---
title: 'AWE Functional Specifications: Policy Model, Stage Modes, Lifecycle, Webhooks'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md
related: []
tags:
  - approval-workflow
  - awe
  - platform-services
  - policy
  - webhooks
  - keycloak
  - sla
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 04e89560393ba458af21d92fb5559f1055d3c616ce0c7a15bdda291608076f1e
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/functional-specifications
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md`, part of the OpenG2P platform services section covering the Approval Workflow Engine (AWE).

## Summary

This document is the authoritative functional specification for the OpenG2P Approval Workflow Engine (AWE), a shared platform service that manages multi-stage approval flows for artifacts (change requests, disbursements, etc.) submitted by caller services such as Registry and PBMS. It defines the full policy model — versioned blueprints with sequential/parallel stages and five rule types for resolving approvers — the request lifecycle state machine, an event/webhook delivery system with HMAC signing and retry scheduling, an SLA/escalation subsystem, an append-only audit log, and the caller integration surface. AWE is designed as a single shared instance per environment, keeping policy administration global while separating modules by `policy_key` namespacing; callers remain version-agnostic by referencing only a `policy_key`, and AWE pins new requests to the currently active version automatically. As of v1.2.3, AWE also sends in-app and email notifications to approvers and requesters via Novu.

## Key claims

- A **policy** is versioned; at most one version has `status=active` per `policy_key` at any time. Editing an active version is rejected (409 AWE-007); a new draft must be created, edited, and activated instead.
- Stages run sequentially by default; stages sharing the same `parallel_group` value activate together, and the next group starts only after every stage in the current group is approved.
- Five approver rule types exist: `user` (literal), `role` (Keycloak realm or client role), `group` (Keycloak group path), `expression` (JSONLogic evaluated against the frozen context snapshot), and `http` (caller-side resolver returning `{"user_ids": [...]}`). Rules within a stage **union** — a user eligible under any rule is eligible for the stage.
- Stage completion modes: `all` (every resolved approver must approve), `any-n` / `quorum` (first N approvals complete the stage), `percentage` (ceil(P/100 × approvers) required).
- Rules carry a `kind` field (`approver` or `observer`) and a `required` boolean. Observer-resolved users receive tasks and can comment but do not gate stage completion. `required: true` adds a hard must-approve gate on top of quorum mode.
- `context` is an arbitrary JSON object supplied by the caller at request creation; AWE stores it frozen and never parses or validates it. It is passed to `expression` and `http` rules during stage resolution; stage 2+ resolution sees the same snapshot (deterministic and replayable).
- Two skip mechanisms: `skip_if` (JSONLogic evaluated when the stage becomes current) and `on_empty` (`skip` or `block`). The default for `on_empty` is `block` to prevent accidental auto-approval.
- Policy versioning: callers send only `policy_key`; AWE resolves the single active version. In-flight requests remain pinned to the version they started with — activating a newer version does not re-route them.
- Request lifecycle terminal states are `approved`, `rejected`, `cancelled`, and `expired`; no further transitions are possible from these states.
- Ten event types emit webhooks when a `callback_url` is set; webhook delivery uses a 6-attempt backoff schedule (up to ~7h 20m total window); callers must deduplicate on `X-Approval-Event-Id`.
- Webhook HMAC signature scheme: `HMAC_SHA256(key=shared_secret, value=timestamp + "." + body)`. The timestamp is included in the signed value to prevent replay attacks.
- SLA breach `on_breach` options: `notify` (default — no AWE action), `escalate` (add new approver tasks), `auto_approve`, or `auto_reject`. Observer tasks have no `due_at` and are unaffected by SLA.
- Two audit mechanisms are distinct: `approval_event` (per-request workflow timeline, consumed via webhooks) vs. `audit_action` (admin/ops configuration mutations with before/after snapshots, browseable via `GET /v1/awe/admin/audit`). Read endpoints and workflow state changes are NOT recorded in `audit_action`.
- Authentication: Keycloak JWT bearer required for all runtime endpoints. Two client roles on `awe-admin-portal`: `AWE_ADMIN` (full read + write) and `AWE_VIEWER` (read-only). Audience verification is intentionally disabled in v1 to allow caller JWTs to be forwarded for approver decisions.
- AWE resolves `role:` and `group:` approver rules by calling Keycloak's admin API using a service account (`awe-admin-resolver`) with `view-users` and `query-groups` grants.
- AWE stores only `(artifact_type, artifact_id)` plus context snapshot — the artifact itself stays in the caller's DB.
- AWE is a single shared instance per environment by default (no `module` column); modules are separated by `policy_key` namespacing (`registry.*`, `pbms.*`). Per-module deployment is possible for isolated administration requirements.
- Approvers never interact with AWE directly; all `/v1/awe/tasks` calls are proxied by the Caller service on behalf of the approver.
- Decisions are append-only and cannot be reversed; cancelling the request and creating a new one is the only workaround.
- Several features are explicitly deferred from v1: webhook signing key provisioning/rotation UI, cross-module unified approver inbox, attachment upload/download, context schema validation (`expected_context_keys`), idempotency key TTL sweeper, and a Postman collection.
- Notifications (in-app and email via Novu) introduced in version 1.2.3; a failed notification never blocks an approval.

## Terminology introduced

- **policy** — versioned blueprint for approving a given `artifact_type`; identified by `policy_key` and `version`.
- **policy_key** — logical identifier for a policy (e.g., `registry.change_request`), used by callers to reference a policy without specifying a version.
- **stage** — a sequential (or parallel-grouped) approval step within a policy, with a mode, SLA, skip rules, and one or more approver rules.
- **parallel_group** — a string field on a stage; stages sharing the same value activate together.
- **stage mode** — how many approvers are required: `all`, `any-n`, `quorum`, `percentage`.
- **approver rule** — a rule within a stage that resolves to a set of eligible approvers; types: `user`, `role`, `group`, `expression`, `http`.
- **context** — an arbitrary frozen JSON object provided by the caller at request creation; used by `expression` and `http` rules during stage resolution.
- **skip_if** — JSONLogic predicate on a stage; if truthy when the stage becomes current, the stage is skipped.
- **on_empty** — stage behavior when zero approvers resolve: `skip` or `block` (default).
- **on_breach** — SLA expiry action: `notify` (default), `escalate`, `auto_approve`, `auto_reject`.
- **escalation_rules** — rules resolved to add new approver tasks when `on_breach=escalate`.
- **observer** — a rule `kind` where resolved users receive tasks and can comment but do not gate stage completion.
- **required** — boolean rule field; when true, all users resolved by the rule must approve regardless of quorum mode.
- **forbid_self_approval** — policy toggle removing the request's requester from all approver lists.
- **forbid_repeat_approvers** — policy toggle removing users who approved earlier stages from later stage approver lists.
- **user_delegation** — a row directing new tasks for a user to a delegate during a time window.
- **artifact_type** — caller-defined string identifying the kind of thing being approved (opaque to AWE).
- **artifact_id** — caller-defined identifier for the specific artifact instance.
- **approval_event** — table recording per-request workflow state transitions; consumed via webhooks.
- **audit_action** — table recording admin/ops configuration mutations with before/after snapshots.
- **webhook_delivery** — enqueued outbound HTTP POST carrying an event payload to the caller's `callback_url`.
- **Idempotency-Key** — optional request header on `POST /v1/awe/requests` for deduplication.
- **AWE_ADMIN** / **AWE_VIEWER** — client roles on `awe-admin-portal` controlling admin access.
- **awe-admin-resolver** — confidential Keycloak service-account client used by AWE to resolve `role:` and `group:` approver rules.
- **callback_url** — caller-supplied URL on a request; AWE POSTs webhook events to this URL.
- **callback_secret** — HMAC shared secret per caller for webhook signature verification.

## Cross-references

- Registry (caller service using AWE for change requests)
- PBMS (caller service using AWE for disbursements)
- Keycloak (identity and access management; source for `role:` and `group:` rule resolution; JWT issuer)
- Novu (notification service used by AWE for in-app and email notifications to approvers and requesters, introduced in v1.2.3)
- AWE Technical Architecture (referenced for deployment topology)
- AWE Deployment documentation (referenced for notification configuration)
- AWE Notifications / Workflows and payloads documentation
- Kubernetes / Helm chart (deployment mechanism; `keycloak-init` subchart for Keycloak provisioning)
- JSONLogic (expression language used for `expression` rule type and `skip_if` predicates)
- Istio sidecar (suggested source for read-access logs since AWE doesn't audit reads)

## Notes for synthesis

- The document explicitly lists v1 limitations/deferred items; entity or concept pages for AWE should capture these as known gaps rather than describing them as implemented features.
- The audience verification bypass (`awe.keycloak.audience` left empty) is a deliberate security trade-off documented here; it should be surfaced prominently in any security-posture section of an AWE entity page.
- The implicit contract between policy authors and caller services around `context` keys is an important operational concern not enforced by AWE itself — this warrants a note in concept or playbook pages covering AWE integration.
- The distinction between `approval_event` (workflow timeline, webhook-driven) and `audit_action` (configuration audit log) is easy to conflate; synthesis should keep these clearly separated.
- The notification system (via Novu) was introduced in version 1.2.3 — synthesis passes should be aware that earlier deployments may lack this capability.
- The `simulate` endpoint (`POST /policies/{key}/versions/{v}/simulate`) is mentioned as a development tool for context discovery but not described in detail here; a fuller specification may exist elsewhere.
- No explicit versioning of the AWE API itself is discussed beyond the `/v1/` path prefix; the document treats v1 as the current state throughout.
- The FAQ section reiterates and clarifies many points from the main body — it is authoritative and should be treated as first-class specification content, not supplementary.
