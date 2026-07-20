---
title: AWE Integration with Registry
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/integration-with-registry.md
related: []
tags:
  - awe
  - approval-workflow
  - registry
  - change-request
  - intake-form
  - integration
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d4d92b04c55b2af8b6fe4e197cbd7393a146517411132ad3c1f868696db3ede5
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/integration-with-registry
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/integration-with-registry.md`, describing how the Approval Workflow Engine is wired into the OpenG2P Registry as its first concrete Caller integration.

## Summary

The Registry integrates with AWE through two artifact types: `registry.change_request` (staged mutations to existing register records) and `registry.intake_form` (new beneficiary registrations via configurable intake forms). Both follow the same Caller contract — create request → task decisions → webhook terminal events — and share the same proxy, webhook handler, and policy-configuration machinery. For change requests, AWE inserts a multi-stage approval gate between CR creation and the register write, while the underlying approve/reject core logic (`_approve_change_request_core`) remains unchanged. For intake forms, AWE is opened at finalize time (not draft creation), and terminal approval enqueues a register ingest worker rather than performing an immediate upsert. Decisions flow through a JWT-authenticated staff-portal proxy (`/awe/submit-task-decision`) so approvers never call AWE directly; inbound webhook callbacks are authenticated by HMAC signature only.

## Key claims

- Registry integrates AWE via exactly two artifact types: `registry.change_request` and `registry.intake_form`.
- The existing CR approval machinery (`_approve_change_request_core()`) is unchanged; AWE adds a multi-stage gate before that code runs.
- For intake forms, AWE is **not** invoked when a draft is created or edited — only inside `finalize_submission_with_session()` after `draft_status` is set to `FINAL`.
- Terminal `request_approved` webhook for intake forms sets `register_ingest_process_status=PENDING` and enqueues a worker to write into the live register; no direct upsert occurs.
- Policy resolution uses `g2p_registry_awe_policy_configurations` rows keyed by `policy_scope` (`REGISTER`, `INTAKE_FORM`, `SECTION`), `register_id`, and optionally `section_id`/`intake_form_id`, with a `policy_key` that must match an active AWE policy.
- `context_field_names` (a JSON list in the policy config row) controls which payload keys are forwarded into AWE's `context` beyond the fixed base fields.
- On AWE failure at CR create or intake finalize, the entire transaction rolls back (fail-the-whole-thing, v1 behaviour).
- Webhook dedup is handled by `X-Approval-Event-Id` against the `G2PAweReqEvent` event log table.
- `awe_request_id` and `awe_request_status_summary` columns are added to both `G2PRegisterChangeRequest` and `G2PIntakeFormSubmission` models.
- The staff-portal AWE proxy validates that the artifact is still in-flight in the Registry DB before forwarding decisions to AWE (stage guard + terminal status check).
- Decisions never go through the direct `approve_change_request()` / `reject_change_request()` / `approve_submission()` / `reject_submission()` endpoints when AWE is enabled.
- Shared UI components (`IntakeApprovalCard`, `useApprovalTasks`, `useSubmitApprovalDecision`) are used for both artifact types; the intake approval panel is visible only when `draft_status != DRAFT`.
- AWE is disabled by default (`awe_enabled: bool = False`); the deployment checklist requires seeding policy config rows, activating AWE policies, registering the callback secret, and configuring all `awe_*` env vars.

## Terminology introduced

- **AWE Caller** — a system (here: Registry) that opens AWE requests, receives task decisions via proxy, and consumes terminal webhook events.
- **artifact type** — the string constant that identifies what kind of Registry object is under approval (`registry.change_request` or `registry.intake_form`).
- **artifact_id** — the Registry-side UUID (`change_request_id` or `submission_id`) passed to AWE to identify the object being approved.
- **policy_key** — a string that links a Registry policy-configuration row to an active policy in AWE; must match exactly.
- **policy_scope** — the granularity at which a policy applies: `REGISTER`, `INTAKE_FORM`, or `SECTION`.
- **context_field_names** — a JSON list of payload keys in the policy config row that controls which additional fields are forwarded as AWE `context`.
- **G2PAweIntegrationService** — the Registry orchestration service that opens AWE requests on CR create and intake finalize.
- **G2PAWEWebhookController / G2PAweWebhookService** — the inbound webhook handler (HMAC-authenticated) that dispatches terminal and stage events to Registry business logic.
- **G2PAweProxyControllerService** — the JWT-authenticated staff-portal proxy that forwards approver decisions to AWE without exposing AWE directly.
- **G2PAweReqEvent** (`awe_req_events` table) — the event log used for webhook dedup, audit, and status-summary replay.
- **awe_request_status_summary** — a human-readable field on CR/submission rows updated from webhook event log entries to show current AWE stage/status.
- **idempotency key** — per-artifact deterministic key (`cr-{change_request_id}` / `intake-{submission_id}`) sent on AWE request creation to prevent duplicate requests.
- **register_ingest_process_status** — field on an intake submission set to `PENDING` on approval to trigger the async worker that writes the record into the live register.

## Cross-references

- Approval Workflow Engine (AWE) — the external workflow service Registry integrates with.
- Registry Platform / OpenG2P Registry — the Caller system described throughout.
- National Social Registry (NSR) — referenced as having an example intake policy seed SQL.
- Staff Portal UI (`openg2p-registry-staff-portal-ui`) — hosts the AWE proxy, webhook controller, and approval UI components.
- Registry Core (`openg2p-registry-core`) — houses the AWE HTTP client, integration service, webhook service, and all model changes.
- Keycloak — referenced via the AWE Helm `keycloak.audience` configuration needed for v1 forwarded tokens.

## Notes for synthesis

- The "fail-the-whole-thing" rollback on AWE failure is explicitly labelled as a v1 behaviour, implying a future retry or partial-failure path may be planned but is not yet documented.
- The source is self-contained and internally consistent; no contradictions detected.
- The entity page for AWE (`entity-awe.md`) should note Registry as the first concrete Caller and capture the two artifact types, the proxy pattern, and the HMAC webhook auth model.
- The entity page for Registry Platform should note the `awe_request_id` / `awe_request_status_summary` columns added to CR and intake submission models, and the policy-config table `g2p_registry_awe_policy_configurations`.
- The policy-configuration table schema (fields: `policy_scope`, `register_id`, `section_id`, `intake_form_id`, `policy_type`, `policy_key`, `context_field_names`) is worth surfacing in the Registry entity data-model section as a non-obvious configuration seam.
- The proxy route table (seven Registry routes → AWE endpoints) is implementation detail; the entity page should characterise it as a JWT-authenticated proxy layer rather than enumerate every mapping.
