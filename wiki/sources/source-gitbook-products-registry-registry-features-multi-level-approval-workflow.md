---
title: Multi-Level Approval Workflow
type: source
slug: >-
  source-gitbook-products-registry-registry-features-multi-level-approval-workflow
sources:
  - gitbook/products/registry/registry/features/multi-level-approval-workflow.md
related:
  - entity-awe
  - entity-openg2p-deployment
tags:
  - registry
  - approval-workflow
  - awe
  - change-management
  - governance
  - staff-portal
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 209c8d82f7d6f87bf85be4c8a29e791b1e901326f005aa25f0bbb424327f3068
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/multi-level-approval-workflow
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/multi-level-approval-workflow.md`, part of the OpenG2P Registry product documentation.

## Summary

The OpenG2P Registry integrates with a separate Approval Workflow Engine (AWE) to enforce configurable, multi-stage human approval over every change request and intake form submission before any data mutation is committed to the master registry. The Registry owns data and governance enforcement; AWE owns approval orchestration and policy evaluation. An 8-step control flow governs the lifecycle from submission through policy resolution, AWE request creation, stage-by-stage task assignment, approver action, webhook delivery, and final commit or discard. Approval policies are configured no-code via the Staff Portal and support scope-based binding at the register, intake-form, or section level, with the most specific binding winning. Approvers work entirely within the Registry's Staff Portal Tasks inbox, which proxies all decisions to AWE so approvers never leave the Registry surface. The integration produces a dual audit trail — AWE's immutable event timeline and the Registry's version history — tied together by the AWE request ID.

## Key claims

- No data mutation is committed to the master registry until all configured approval stages are cleared.
- The Registry resolves the AWE policy binding by walking from section → intake form → register, applying the first match (most specific wins).
- The Registry calls AWE's `POST /v1/awe/requests` with `artifact_type`, `policy_key`, and a context snapshot (field values chosen by a `context_field_names` list on the binding).
- AWE fires a signed webhook back to the Registry containing the final outcome (`request_approved` or `request_rejected`); the Registry verifies the signature before acting.
- Policy stages are sequential by default; multiple approver groups within a single stage run in parallel, all must complete before the stage advances.
- Approver resolver types supported: `user`, `role`, `group`, `json_logic` (evaluates a JSON Logic expression against the context snapshot), and `http` (calls an external API).
- Quorum modes: `all`, `any_N`, or a percentage threshold; rejection by any approver in a group immediately fails the stage and overall request unless override is configured.
- AWE enforces segregation-of-duty guards: submitter can be excluded from approving; a single approver can be barred from acting on more than one stage of the same request.
- Task lifecycle: `open` → `claimed` → `completed` (or `cancelled`); claiming locks the task to one approver.
- Delegation allows an unavailable approver to redirect future task assignments to a delegate for a specified validity window; pre-existing assignments are not redirected.
- Administrators can reassign any open or claimed task; the original SLA deadline is preserved.
- SLA breach actions are policy-driven: escalate to new assignee, auto-approve, auto-reject, or leave for operator intervention.
- Every approval state change is captured as an immutable event in AWE and surfaced on the artifact detail page in the Staff Portal as a chronological timeline.
- When the Registry commits an approved change, it records the AWE request ID in the version history entry, binding the data audit trail to the approval audit trail.
- Policy binding changes take effect immediately for new submissions; in-flight requests continue under the policy active at submission time.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the separate OpenG2P platform service that owns policy evaluation, stage orchestration, and task lifecycle for approval flows.
- **Policy binding** — a mapping between a policy type/key and a scope (register, intake form, or section) configured in the Staff Portal's Configuration → AWE Policy Configuration screen.
- **Context snapshot** — the subset of submitted record fields forwarded to AWE, controlled by `context_field_names` on the binding, used by approver-resolution rules.
- **Quorum mode** — the rule governing how many approvers in a parallel group must act before the group is considered complete (`all`, `any_N`, or percentage).
- **Segregation-of-duty** — AWE-enforced guards preventing a submitter or a single approver from participating in conflicting stages of the same request.
- **Observer task** — a task type where the recipient is notified of approval progress but their action is not required for stage advancement.
- **Delegation window** — a time-bounded redirect that reroutes new task assignments from an unavailable approver to a named delegate.
- **AWE request ID** — the identifier AWE assigns to an approval request, recorded in the Registry version history to cross-link data and approval audit trails.

## Cross-references

- Approval Workflow Engine (AWE) — the standalone platform service this feature integrates with; has its own policy authoring, API reference, and deployment documentation.
- OpenG2P Registry — the module that owns the master registry data and enforces governance by gating mutations behind AWE.
- Staff Portal — the UI surface where approvers work the Tasks inbox, view artifact details, record decisions, and manage delegations.
- Change Request / Intake Form — the artifact types subject to AWE approval; the underlying change management model is described in a separate features page.

## Notes for synthesis

- The source documents the feature from a user/operator perspective; it does not expose the exact Registry-side data model changes (shadow tables, version history columns) beyond naming them. The AWE Integration Design page (referenced but not ingested here) likely carries that detail.
- The `json_logic` resolver type enables dynamic routing based on record field values; this is a powerful pattern worth surfacing in any concept page about approver resolution.
- The source states rejection by any approver "immediately fails the stage and overall request unless the policy is configured to allow overrides" — the override mechanism is mentioned but not described; this is a gap for synthesis.
- Delegation explicitly does not redirect tasks already assigned before the window; synthesis should note this boundary when describing delegation semantics.
- The dual audit trail (AWE event timeline + Registry version history linked by AWE request ID) is architecturally significant and should be captured in any entity page for the Registry and for AWE.
