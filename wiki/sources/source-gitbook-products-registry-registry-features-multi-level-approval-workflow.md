---
title: Multi-Level Approval Workflow (Registry)
type: source
slug: >-
  source-gitbook-products-registry-registry-features-multi-level-approval-workflow
sources:
  - gitbook/products/registry/registry/features/multi-level-approval-workflow.md
related: []
tags:
  - registry
  - approval-workflow
  - awe
  - change-management
  - governance
  - audit
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 590693b1d40b4334e05fc8882f97a902d336650b2860f124a7a064203c282407
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/features/multi-level-approval-workflow
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/multi-level-approval-workflow.md`, part of the OpenG2P Registry product documentation under the Features section.

## Summary

This document describes how the OpenG2P Registry integrates with the Approval Workflow Engine (AWE) to enforce configurable, multi-stage human approval for every change request and intake form submission. No data mutation is committed to the master registry until all approval stages defined by the applicable policy have been cleared. The Registry owns data governance — validating payloads, persisting proposed changes in a shadow table, and committing or discarding on webhook outcome — while AWE owns approval orchestration, including stage sequencing, approver resolution, quorum enforcement, SLA tracking, and audit event storage. Policy bindings are configured by administrators without code changes, using scope-based resolution (section → intake form → register, most-specific first). The document also covers approver inbox functionality in the Staff Portal, task lifecycle actions (claim, decide, delegate, reassign), SLA breach automations, and end-to-end audit trail linking the AWE approval record to the registry version history entry.

## Key claims

- No proposed change (from staff officers, ingestion pipelines, or API callers) is written to the master registry table until all configured approval stages are cleared.
- On submission, the Registry persists the proposed change in a change log (shadow table), marks the artifact status `PENDING`, then calls AWE's `POST /v1/awe/requests` API with the `artifact_type`, `policy_key`, and a context snapshot of relevant record fields.
- Policy bindings are resolved by walking from the most specific scope (section) up to the least specific (register), applying the first match; section-level policies override intake-form–level, which override register-level.
- In-flight approval requests continue under the policy that was active at submission time; binding updates only affect newly submitted artifacts.
- AWE supports five approver resolver types: `user` (specific Keycloak user), `role` (all users with a Keycloak role), `group` (Keycloak group members), `json_logic` (JSON Logic expression evaluated against the context snapshot), and `http` (external API call).
- Quorum modes for a parallel approver group can be `all`, `any_N` (at least N approvers), or a percentage threshold; a single rejection immediately fails the stage regardless of quorum, unless override is configured.
- Stages within a policy are sequential by default; parallel approver groups can be declared within a single stage.
- Segregation-of-duty guards are declared in the AWE policy: the submitter can be excluded from approving their own change, and a single approver can be restricted from acting on more than one stage of the same request.
- Delegation allows an approver to specify a delegate user and validity window; tasks assigned during that window are automatically redirected to the delegate, with both identities recorded.
- SLA breach actions configurable per stage: auto-escalate to a new assignee set, auto-approve the timed-out stage, auto-reject the entire request, or leave open for operator intervention.
- AWE delivers the final outcome to the Registry via a signed webhook (`request_approved` or `request_rejected`); the Registry verifies the signature before committing or discarding.
- When a change is committed, the Registry creates a version history entry that includes the AWE request ID, enabling end-to-end traceability from submission through approval to committed record state.
- Observer stages receive tasks and notifications but are not required to act for stage progression.
- All approval actions in the Staff Portal are proxied to AWE by the Registry; approvers never leave the Staff Portal.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — external platform service responsible for approval orchestration: stage sequencing, approver resolution, task management, quorum enforcement, SLA tracking, and audit event storage.
- **Policy binding** — a configuration artifact mapping an AWE policy key to an artifact scope (register, intake form, or section level).
- **Context snapshot** — a subset of field values from the submitted record that is forwarded to AWE for use in approver resolution and routing logic; controlled by the `context_field_names` list on the policy binding.
- **Change log / shadow table** — staging area in the Registry where proposed changes are persisted with `PENDING` status while awaiting approval, before being committed or discarded.
- **Quorum mode** — threshold governing how many parallel approvers in a group must act before the group is considered resolved (`all`, `any_N`, or percentage).
- **json_logic resolver** — AWE resolver type that evaluates a JSON Logic expression against the request's context snapshot to compute assignees dynamically at runtime.
- **http resolver** — AWE resolver type that calls an external API to retrieve the approver assignee list, enabling integration with external HR or roster systems.
- **Observer task** — a task type where the recipient is notified of approval progress but their action is not required for stage advancement; distinguished by `kind: observer` in the inbox.
- **SLA breach action** — automated AWE response triggered when a stage deadline passes (escalate, auto-approve, auto-reject, or leave open).
- **Segregation-of-duty guard** — an AWE policy-level constraint that prevents conflict of interest (e.g., submitter cannot approve their own change).
- **Delegation window** — a time-bounded period during which an approver's new task assignments are automatically redirected to a named delegate user.

## Cross-references

- OpenG2P Registry — the module that owns data governance, invokes AWE, and handles webhook outcomes.
- Approval Workflow Engine (AWE) — platform service that owns approval orchestration; documented separately at the AWE standalone documentation page.
- Staff Portal — the web UI through which approvers, observers, and administrators interact with tasks and policy configuration.
- Change Management & Approval Workflow feature — the underlying change request model that this multi-level workflow gates.
- AWE Integration — Design — referenced for architecture details, data model changes, component responsibilities, and the full happy-path sequence diagram.
- Keycloak — referenced as the identity system used by the `user`, `role`, and `group` resolver types.

## Notes for synthesis

- The shadow table / change log pattern is a key architectural detail for the Registry entity page; proposed changes live in a separate staging area and are only promoted to master on approval, ensuring the master table always reflects approved-only state.
- The webhook-based outcome delivery (signed by AWE, verified by Registry) is the primary integration boundary between the two systems — worth capturing in any flow page covering the approval path.
- The `json_logic` resolver enables dynamic routing based on record data (e.g., routing to a supervisor identified within the record itself); this is architecturally significant for complex multi-tier social programme deployments.
- The document does not describe the AWE API or policy schema in detail; it references the AWE Integration Design doc and the AWE standalone docs for those. Source synthesis for those documents should be linked here.
- The document states observers see tasks "alongside approver tasks" in the same inbox view but distinguished by `kind: observer` — the inbox design therefore needs to surface task kind prominently to avoid confusion.
- No explicit mention of which database table holds the version history entries or the change log; migration files would be needed to confirm column names.
