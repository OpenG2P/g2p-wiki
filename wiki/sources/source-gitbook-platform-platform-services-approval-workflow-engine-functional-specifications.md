---
title: 'AWE Functional Specifications: Policy Model, Lifecycle, and Webhook Contract'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md
related:
  - concept-openg2p-security
  - entity-awe
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - approval-workflow
  - awe
  - platform-services
  - workflow-engine
  - keycloak
  - webhooks
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 32ebac6046ccb227ba9755f363404124a69139afa00712cba55a8996ad533025
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/functional-specifications
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/functional-specifications.md` in the OpenG2P documentation repository.

## Summary

This document specifies the full functional contract of the Approval Workflow Engine (AWE): the policy model (versioned blueprints composed of sequential or parallel stages, each with typed approver rules), the five approver rule types (`user`, `role`, `group`, `expression`, `http`), and the role of the caller-supplied context snapshot in dynamic approver resolution. It defines the request lifecycle state machine (`pending → in_review → approved/rejected/cancelled/expired`), the event taxonomy and outbound webhook contract (HMAC-signed, with a six-attempt exponential backoff schedule), SLA and escalation modes (`notify`, `escalate`, `auto_approve`, `auto_reject`), and the audit log covering admin mutations (policy CRUD, cancellations, delivery retries). Security is handled through a shared Keycloak `staff` realm using service tokens for callers and user tokens for decisions, with two admin roles (`AWE_ADMIN`, `AWE_VIEWER`) provisioned by `keycloak-init`. The document also documents v1 gaps (parallel stages, delegation, webhook-secret provisioning UI) and declares that notifications are the caller's responsibility.

## Key claims

- A **policy** is versioned; at most one version per `policy_key` can have `status=active` at any time. Activated and archived versions are immutable; only drafts are mutable.
- When a caller posts a request with a `policy_key`, AWE pins it to the **currently active** version — not the latest draft. In-flight requests stay pinned to the version they started with even after a new version is activated.
- Stages run sequentially by default; stages sharing a `parallel_group` value activate together and all must approve before the next group starts. **Parallel stages are a v1 TODO** — they are documented in the spec but not implemented.
- Approver rules within a stage **union**: a user eligible under any rule is an eligible approver for the stage.
- Only `expression` (JSONLogic) and `http` rules consult `request.context`. `user`, `role`, and `group` rules are static at resolution time.
- `context` is stored frozen at request creation and never changes; stage 2+ re-resolution sees the same snapshot, making resolution deterministic and replayable.
- `on_empty: "block"` is the default when a stage resolves to zero approvers — accidental misconfiguration cannot auto-approve a request.
- A rule with `required: true` adds a hard "must approve" gate on top of the stage quorum. Observer rules (`kind: "observer"`) give visibility without gating completion and are excluded from segregation-of-duties filters and SLA `due_at`.
- `forbid_self_approval` and `forbid_repeat_approvers` are policy-level segregation-of-duties toggles that filter approver lists at task-creation time; observers are never filtered.
- **Delegation** (out-of-office substitute) is a v1 TODO; the spec describes the `user_delegation` row and semantics but it is not implemented.
- The SLA monitor runs on a configurable interval (default 300 s) and marks overdue tasks `expired`. Stage `on_breach` can be `notify` (default), `escalate`, `auto_approve`, or `auto_reject`.
- Webhooks are HMAC-SHA256 signed using `HMAC(key, timestamp + "." + body)`. Callers must reject deliveries whose timestamp is more than ~5 minutes old.
- Webhook delivery uses a six-attempt backoff schedule with a ~27-hour total window; after exhaustion, operators retry manually.
- AWE does **not** send approver notifications (email/SMS/push); it fires `stage_started` with the resolved assignee list, and the caller's webhook handler is responsible for notification.
- Audience verification is disabled in v1 (`awe.keycloak.audience` empty in Helm) to allow callers to forward end-user JWTs for task decisions. Signature and issuer are still enforced.
- The `audit_action` table is distinct from `approval_event`: audit records who changed configuration/state; `approval_event` is the per-request workflow timeline consumed by callers via webhook.
- AWE stores only `(artifact_type, artifact_id)` and the context snapshot; the artifact itself stays in the caller's database.
- One shared AWE instance per environment is the default deployment topology; modules are separated by `policy_key` namespacing (`registry.*`, `pbms.*`), not by schema.
- An idempotency key on `POST /v1/awe/requests` prevents duplicate request rows on retries; keys are retained forever in v1 (no TTL sweeper).
- The `POST /tasks/{id}/decision` 201 response confirms persistence of the decision row but does **not** carry updated request status — state changes are communicated exclusively via webhook.

## Terminology introduced

- **Policy** — versioned blueprint for approving a given `artifact_type`, identified by `policy_key`.
- **Stage** — an ordered unit within a policy, with a mode determining how many approvers are required.
- **Stage mode** — `all`, `any-n` / `quorum`, `percentage`.
- **Approver rule** — a typed instruction for resolving the approver list for a stage (`user`, `role`, `group`, `expression`, `http`).
- **`kind: observer`** — a rule variant that grants visibility and comment rights without gating stage completion.
- **`required: true`** — a rule flag adding a hard "must approve" constraint on top of the stage quorum.
- **`parallel_group`** — a stage attribute causing co-labeled stages to activate simultaneously.
- **`skip_if`** — JSONLogic expression evaluated when a stage becomes current; if truthy, the stage is skipped without creating tasks.
- **`on_empty`** — policy for a stage that resolves to zero approvers: `skip` or `block`.
- **`on_breach`** — SLA-expiry action for a stage: `notify`, `escalate`, `auto_approve`, `auto_reject`.
- **Context snapshot** — the arbitrary JSON object supplied by the caller at request creation, stored frozen and used by `expression` and `http` rules.
- **`forbid_self_approval`** — policy toggle preventing the requester from being an approver.
- **`forbid_repeat_approvers`** — policy toggle preventing earlier-stage approvers from approving later stages.
- **Delegation** — a `user_delegation` row redirecting new tasks from one user to a substitute for a time window (v1 TODO).
- **`approval_event`** — per-request workflow timeline; the source of webhook payloads for callers.
- **`audit_action`** — append-only log of admin mutations (policy CRUD, cancellations, delivery retries); distinct from `approval_event`.
- **`AWE_ADMIN` / `AWE_VIEWER`** — Keycloak client roles on `awe-admin-portal` controlling policy management and read access.
- **`awe-admin-resolver`** — confidential service-account client AWE uses to query Keycloak for `role:` and `group:` rule resolution.
- **Idempotency key** — caller-supplied header on `POST /v1/awe/requests` preventing duplicate request rows on retries.
- **`callback_secret`** — HMAC shared secret between AWE and a caller for webhook signature verification.

## Cross-references

- Registry (references `registry.change_request` as a canonical `policy_key` example and references a Registry integration guide for the audience-claim decision)
- PBMS (mentioned as a caller module with `pbms.*` policy namespace)
- Keycloak (`staff` realm; `keycloak-init` subchart for client and role provisioning; `realm-management` client for resolver service account)
- OpenG2P commons layer (the `admin` user mapped to `AWE_ADMIN` on first install)
- Novu (not referenced in this doc; notifications are delegated to callers)
- AWE technical architecture document (cross-referenced for deployment topology)
- AWE integration-with-registry document (cross-referenced for the audience-claim rationale)
- `src/awe/services/notifier.py` (SMTP scaffold, disabled by default)

## Notes for synthesis

- The spec documents **parallel stages and delegation as v1 TODOs** (not implemented), but describes them in full detail as if they were present. An entity page for AWE must clearly distinguish specified-but-deferred features from live ones.
- There is a deliberate **design tension** between the "AWE is mechanism, not policy" stance (notifications, escalation, post-approval logic are the caller's job) and the `on_breach` modes `auto_approve` / `auto_reject` (AWE synthesising decisions). The spec rationalises this as "explicit opt-in for fully automated SLA enforcement," but it is worth flagging for the entity page as a scope boundary that has been deliberately extended.
- The **audience verification disable** is called out as a known security relaxation with a forward path documented in the integration-with-registry page. The entity page should note this as a security posture caveat rather than a bug.
- The FAQ explicitly states "**v1 is strictly sequential**" for parallel stages, yet the policy model section describes `parallel_group` as a first-class field. Cross-referencing with a repos source (if available) would clarify whether the data model column exists even if the runtime logic is not implemented.
- The **caller integration surface** section provides a clean enumeration of which API groups the caller uses vs. what belongs to the admin SPA — this is useful input for a comparison or flow page covering the AWE ↔ Registry integration.
- The PII caution (context stored frozen; callers should minimise PII in context) is a compliance-relevant design note that should surface in any concept page on data minimisation or in the AWE entity page's security section.
