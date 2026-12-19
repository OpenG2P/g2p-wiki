---
title: Approval Workflow in OpenG2P (AWE)
type: concept
slug: concept-approval-workflow
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
related:
  - entity-awe
  - entity-consent-manager
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-commons
  - entity-audit-manager
  - concept-consent-management
  - concept-audit-trail
  - concept-openg2p-modules
tags:
  - approval
  - workflow
  - human-in-the-loop
  - policy
  - webhook
  - delegation
  - quorum
created: 2026-09-13T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/docs/openapi.json
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

The Approval Workflow Engine (AWE) is OpenG2P's shared human-in-the-loop approval service. Any platform module that needs a human decision before proceeding — a registry record change, an assisted-consent activation, a programme enrollment — submits an artifact reference alongside a `policy_key` to AWE. AWE resolves the active policy version, fans out tasks to the configured approvers (resolved from Keycloak users, roles, or groups), enforces per-stage SLAs and escalation rules, and notifies the caller asynchronously via HMAC-signed webhook when a terminal decision is reached. AWE carries no domain logic, only workflow logic. Per the AWE README's stated design intent, one AWE instance is deployed per module to keep policy configurations, databases, and audit trails module-scoped. In practice the Agents Registry and Crop Sown Registry both reference a shared AWE instance in `commons-services` — see Variants and decisions.

## Where it appears

- [[entity-awe]] — the service itself; six controller groups (health, policy, request, task, delegation, admin); per-stage quorum modes, SLAs, `skip_if`/`on_empty`/`on_breach` handlers, delegation, observer tasks, and HMAC-signed webhook delivery with exponential-backoff retry; `AuditAction` table records all admin-layer mutations with before/after snapshots
- [[entity-consent-manager]] — assisted consent requests submitted by partner staff go through a staff approval inbox; approvers review uploaded evidence and approve or reject via `staff_consent_controller.py` and `decisions_controller.py` before the consent artefact is activated
- [[entity-farmer-registry]] — AWE wired at install time via db-seed; change requests for farmer records routed through AWE before taking effect; callback secret written to the shared AWE database by the platform seed job at install time
- [[entity-agents-registry]] — every agent record change (transfer, status, qualification, assignment) is submitted as a change request routed through AWE; version history of all changes maintained in AWE's change-request log; sample policies and approvers seeded under `loadSampleData`
- [[entity-crop-sown-registry]] — AWE gates Cluster record activation (Draft → Pending approval → Approved); shared AWE instance from `commons-services`; callback secret written by db-seed
- [[entity-commons]] — ships 13 Novu email templates for AWE notification events across three workflow families: approval-stage/task lifecycle (`STAGE_STARTED`, `STAGE_ESCALATED`, `TASK_EXPIRED`, `TASK_REASSIGNED`, `REQUEST_APPROVED`, `REQUEST_REJECTED`, `REQUEST_CANCELLED`), change-request lifecycle, and intake-form-submission lifecycle

## Variants and decisions

**One per module vs. one per environment**: The AWE README states the design intent is one AWE deployment per module for isolation. Operational evidence in the Agents Registry and Crop Sown Registry shows both referencing the same AWE instance in `commons-services`. This reflects an evolved operational position: per-environment deployment reduces resource cost but requires operators to namespace `policy_key` values carefully to prevent cross-module conflicts. The per-module documentation should be treated as the stated ideal; the shared pattern is current practice.

**Versioned policies**: A `policy_key` has a version sequence; the DRAFT → ACTIVE transition is explicit and gated by a 409 conflict on wrong-status attempts. The active version at the time a request is submitted is snapshotted into the request. Policy evolution does not retroactively change in-flight approvals.

**Webhook, not polling**: Callers provide a `callback_url` at submission time. AWE pushes HMAC-signed `ApprovalEvent` payloads per state transition; each event is backed by a durable `WebhookDelivery` record retried with exponential backoff. Exhausted deliveries surface in the AWE admin UI for manual operator retry. Callers never need to poll.

**Two-step task flow (claim then decide)**: An approver must claim a task before recording a decision (approve/reject). This prevents race conditions when multiple approvers race to act on the same task. The rationale for two separate endpoints rather than one atomic action is not stated in sources.

**PKCE for the approver SPA**: The `awe-admin-portal` uses a public PKCE OAuth2 client (no client secret stored) because a browser cannot safely hold a secret. PKCE replaces the client secret cryptographically (RFC 7636/8252).

**Per-stage edge-case knobs**: AWE exposes `skip_if`, `on_empty`, `on_breach`, `escalation_rules_json`, and `parallel_group` per stage. This avoids hard-coding domain-specific behaviour into the engine and lets operator-configured policies handle edge cases without code changes.

**Delegation**: Approvers can delegate tasks to other users within a time window, tracked via `delegated_from` and `reassigned_from` on `ApprovalTask`. The original assignment chain is preserved for the audit trail.

**Notifications**: AWE dispatches email notifications via Novu using the templates bundled in [[entity-commons]]. The `staff_portal_base_url` must be supplied at workflow-trigger time by the calling application to generate deep-links in email bodies.

**Forbid-self-approval and forbid-repeat-approvers**: Policy-level flags that prevent the submitter from approving their own request and prevent the same approver from acting at multiple stages. These are governance controls encoded at the policy definition level, not at the task level.

## Related concepts

- [[concept-audit-trail]] — AWE `AuditAction` table feeds into the broader platform audit model
- [[concept-consent-management]] — assisted consent approval uses an internal staff workflow that parallels the AWE approval pattern
- [[concept-openg2p-modules]] — AWE is a shared platform service consumed across Registry, PBMS, and other modules
