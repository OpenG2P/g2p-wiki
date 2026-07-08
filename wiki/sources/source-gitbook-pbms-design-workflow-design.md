---
title: 'PBMS Workflow Design: Enrolment & Disbursement Cycles'
type: source
slug: source-gitbook-pbms-design-workflow-design
sources:
  - gitbook/pbms/design/workflow-design.md
related:
  - entity-pbms
tags:
  - pbms
  - workflow
  - enrolment
  - disbursement
  - approval
  - cycle
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: d1dcfe5f8d21225c767bfe5a2440c0f24a8d7e9d831555025a29741308956dda
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/design/workflow-design'
---
## Origin

GitBook page at `gitbook/pbms/design/workflow-design.md`, part of the PBMS (Programme and Beneficiary Management System) design documentation.

## Summary

This document specifies the workflow model for PBMS Enrolment and Disbursement cycles. Both cycle types attach a multi-stage approval workflow to a Beneficiary List; the list progresses through sequentially numbered stages, each gated by an Odoo security group. Rejection at any stage requires creating a new list version rather than re-submitting the same list. Final-stage approval locks the cycle permanently. The document defines six data models (workflow stage definition, beneficiary list, stage history, pending stage, enrolment cycle, disbursement cycle, and a programme metrics model) and describes the UI views for cycle lists, cycle detail, and the approval queue.

## Key claims

- Both Enrolment and Disbursement cycles attach a workflow definition; the beneficiary list created under each cycle traverses that workflow's stages sequentially.
- Stages are role-based: each `g2p_workflow_stage_definition` record maps a stage to an Odoo security group (`group_id`) that is authorised to act on it.
- Each stage transition produces a `g2p_workflow_stage_history` record with status PENDING → APPROVED or REJECTED; the unique constraint `(list_id, stage_id)` means a list can only have one history record per stage.
- A `g2p_workflow_pending_stage` table serves as a fast lookup for the approval queue — it always holds the current pending stage for a list; status is always PENDING while a row exists.
- Rejection at any stage does not allow re-submission; the user must create a new list version, incrementing `list_number`.
- Final-stage approval locks the entire cycle; no further modifications are permitted.
- A cycle holds at most one operating list at any point in time; the cycle's state is fully represented by `cycle.latest_list_id → list.latest_stage_history_id`.
- Previous list versions are accessible in a separate UI tab but are not the operating list.
- Disbursement cycles add `disbursement_quantity` (JSON), entitlement computation at stage approval, and Bridge/Dispatch sections (envelopes and batches) that appear only after final approval.
- The Approval Queue view is derived by matching the current user's roles to `g2p_workflow_pending_stage` records, filtered by stage IDs associated with those roles.
- `g2p_program_metrics` is described as a new model tracking aggregate enrolment and disbursement cycle counts per programme.

## Terminology introduced

- **Beneficiary List** (`g2p_beneficiary_list`) — the versioned artefact that moves through workflow stages within a cycle; one operating list per cycle at any time.
- **Stage Definition** (`g2p_workflow_stage_definition`) — per-programme, per-cycle-type configuration of ordered approval stages, each assigned to an Odoo security group.
- **Stage History** (`g2p_workflow_stage_history`) — immutable audit record of a list's passage through a stage, capturing status, actor, and timestamp.
- **Pending Stage** (`g2p_workflow_pending_stage`) — a hot table holding only the current pending stage for each list, used to drive the approval queue.
- **List version** — a new `g2p_beneficiary_list` record created when a prior list is rejected; UI calls these "versions" of the same cycle.
- **Final stage** — the stage with the highest `stage_number` for a given programme/cycle-type; approval at this stage locks the cycle.
- **Bridge / Dispatch** — post-approval disbursement constructs (envelopes and batches) that appear only on finally-approved disbursement cycles.
- **Operating list** — the single active list for a cycle at any moment, pointed to by `cycle.latest_list_id`.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the module this workflow belongs to.
- Odoo security groups (`res.groups`) — used as the authorisation mechanism for stage gating.
- Enrolment Cycle — one of the two cycle types governed by this workflow.
- Disbursement Cycle — the other cycle type; adds entitlement computation and bridge/dispatch elements.
- Programme Metrics — a new model (`g2p_program_metrics`) introduced alongside this workflow design.

## Notes for synthesis

- The document reads as a design specification rather than documentation of shipped code; field names marked "New field" (e.g., `latest_list_id`, `list_number`) and "New Model" (`g2p_program_metrics`) may not yet be implemented. Entity synthesis should treat these as intended design, not confirmed behaviour, and cross-check against migration files.
- The `disbursement_quantity` field is typed as JSON with no schema specified; the synthesis pass should look for a schema definition or validation logic in the PBMS codebase.
- The document does not describe how stage definitions are created or who administers them — this is a gap worth tracking.
- No mention of async processing, event emission, or external system hooks (e.g., payment gateway integration) during the disbursement approval flow; the document scopes only to in-system workflow state.
