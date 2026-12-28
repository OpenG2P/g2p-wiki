---
title: Approval Workflow Engine (AWE) Pattern
type: concept
slug: concept-approval-workflow-engine
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/agents-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/commons/README.md
related:
  - entity-awe
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - entity-pbms
  - entity-commons
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-audit-trail
tags:
  - approval
  - workflow
  - awe
  - change-request
  - audit
  - rbac
  - webhook
  - policy
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

AWE (Approval Workflow Engine) is the OpenG2P generic multi-stage approval service. Any OpenG2P module that needs human approval for a business operation — a registry change request, a programme enrolment, an intake form submission — posts an artifact reference to AWE, specifying which policy governs it. AWE resolves approver stages from the named policy, dispatches tasks to individual approvers or groups, enforces SLAs, and fires signed webhook callbacks to the caller on each state change. AWE is intentionally domain-agnostic: it knows nothing about registries or programmes; it only knows policies, stages, tasks, and decisions. One shared AWE instance is deployed per environment and serves all modules; each module keeps its policies apart by prefixing its `policy_key` values (`registry.*`, `pbms.*`). The AWE repository README still describes one deployment per module — this is out of date; see [[entity-awe]] Rationale and [[source-gitbook-platform-platform-services-approval-workflow-engine-deployment]].

## Where it appears

**Core implementation:**
- [[entity-awe]] — the full service: six REST controller groups (health, policies, requests, tasks, delegation, admin), eight core tables (approval_policy, approval_stage, approver_rule, approval_request, approval_task, approval_decision, approval_event, webhook_delivery, audit_action), Keycloak-native approver resolution via service account `awe-admin-resolver`, and a PKCE-based admin SPA (`awe-staff` Keycloak client).

**Domain callers (registry platform):**
- [[entity-agents-registry]] — every change to an agent record (transfers, status changes, qualification or assignment updates) is submitted as a change request and routed through AWE before taking effect. AWE is wired at install time: db-seed writes the release's callback secret to the shared AWE database in commons-services. Sample policies and demo approvers (`alex.carter`, `nina.patel`) are seeded only when `loadSampleData: true`.
- [[entity-crop-sown-registry]] — Cluster record creation and mutations require AWE approval. The five-stage crop season activity lifecycle (Plan → Prepare → Sow → Observe → Harvest) is *not* AWE-gated; it is a direct append. The Cluster register approval lifecycle (Draft → Pending approval → Approved) is AWE-gated.
- [[entity-farmer-registry]] — AWE policy is seeded at install time; farmer record changes run through the change-request approval path.
- [[entity-disability-registry]] — inherits the platform's AWE-driven change request path via the openg2p-registry platform; no disability-specific AWE configuration is visible in this entity's structural files.
- **PBMS** ([[entity-pbms]]) — programme approvals and enrolment decisions. Named as a primary caller in [[entity-awe]] design rationale.

**Notification lifecycle (via [[entity-commons]]):**
Twelve Novu email templates in `commons-base` define the AWE notification contract, split into two audiences:

- *Staff/approver-facing (7 templates):* `approval-stage-started`, `approval-task-expired`, `approval-stage-escalated`, `approval-task-reassigned`, `approval-request-approved`, `approval-request-rejected`, `approval-request-cancelled`
- *Citizen/registrant-facing (5 templates):* `change-request-created`, `change-request-approved`, `change-request-rejected`, `intake-form-submission-created`, `intake-form-submission-approved`

All templates use Novu's Liquid-style `{{payload.xxx}}` interpolation and deep-link back to the staff portal via `{{payload.staff_portal_base_url}}/en{{payload.task_path}}`.

## Variants and decisions

**Shared instance per environment vs. dedicated instance per module.** The current architecture deploys AWE once per environment via `commons-services`, with all calling modules sharing it and scoping their policies by `policy_key` prefix. A dedicated instance per module is possible for modules with separate governance owners or audit boundaries but is not the default pattern. The AWE README's one-per-module instruction is out of date.

**Policy versioning — DRAFT → ACTIVE with request pinning.** Policies are immutable once active. Editing creates a new DRAFT version; the previous ACTIVE version remains live for in-flight requests. When a request is submitted, it is pinned to the exact policy version active at that moment, so a mid-stream policy change does not retroactively alter open approvals. This is a correctness guarantee important when approval rules change between batch processing cycles.

**Task claim-before-decide.** Approvers must claim a task before recording a decision. This prevents race conditions when multiple users share eligibility for a task (e.g., any member of a Keycloak group in `ANY` mode) — only one can claim it, and the others see the task as taken. The `approval_task` table's `status` column tracks this claim state.

**Stage modes: ANY / ALL / quorum.** Each approval stage can require only one approver to decide (ANY), all assigned approvers to decide (ALL), or a numeric quorum. `parallel_group` on `approval_stage` enables fan-out within a stage. The implementing module picks the right mode in its policy seed.

**SLA enforcement and escalation paths.** Each stage carries an SLA in hours. On SLA breach, the AWE evaluator can notify, escalate (re-assign to a new approver), auto-approve, or auto-reject — the branch is configured in the stage's escalation JSON. The `approval-task-expired` and `approval-stage-escalated` Novu templates surface these events to the original and new approvers respectively.

**Time-bounded delegation.** Approvers can delegate their role to a colleague for a specified time window via the delegation controller. The `delegated_from` and `reassigned_from` columns on `approval_task` preserve the full chain of custody for audit purposes.

**Signed webhook callbacks with exponential backoff.** Caller services register a `callback_url` at submission time. AWE dispatches signed HTTP POSTs as state changes occur, tracks each attempt in `webhook_delivery`, and retries with exponential backoff up to a configurable maximum attempt count. Failed deliveries are surfaced in the AWE admin portal for manual retry.

**Keycloak-native approver resolution.** Policy rules reference Keycloak role names, group names, and usernames directly — not internal user IDs. AWE resolves them at task-creation time against Keycloak's admin API. This keeps policy vocabulary in IAM terms and ensures approver lists stay current as group membership changes, at the cost of a Keycloak dependency at task-creation time (not at the approval hot path).

**Soft-import of the Novu notification connector.** The Novu connector is built into the AWE Docker image but soft-imported at runtime — AWE functions without it. Novu is the only supported notification provider. This keeps the notification path optional without branching application code.

## Related concepts

- [[concept-openg2p-modules]] — the platform modules that call AWE as a shared service
- [[concept-openg2p-security]] — RBAC (`AWE_ADMIN`, `AWE_VIEWER`), audit trail, and webhook signing
- [[concept-audit-trail]] — the `audit_action` table in AWE is one of the per-service domain audit stores complementing the centralised Audit Manager
