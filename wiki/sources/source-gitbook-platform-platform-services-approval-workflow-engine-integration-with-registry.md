---
title: AWE Integration with Registry — Design
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/integration-with-registry.md
related:
  - entity-awe
  - entity-keycloak-init
tags:
  - awe
  - registry
  - approval-workflow
  - change-request
  - integration
  - design
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 381b58d58b4295429e84b022d5d8279327da85b1ee4a939acdc12c6e7d86e088
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/integration-with-registry
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/integration-with-registry.md`, part of the OpenG2P platform-services documentation for the Approval Workflow Engine.

## Summary

This document specifies the design — currently pre-code — for wiring the Approval Workflow Engine (AWE) into the OpenG2P Registry as the first concrete Caller integration. The integration seam is the Registry's existing Change Request (CR) machinery: AWE inserts as a multi-stage approval gate between "CR created" and "CR applied to the live register," replacing the existing single-step `approve_change_request` endpoint. Two distinct token flows govern the integration: the Registry's service-account token opens a flow with AWE on behalf of a human requester, while the approver's own JWT (forwarded as-is) is required on the decision call so AWE can cryptographically verify the identity of the person approving. For v1, AWE's audience verification is disabled (`awe.keycloak.audience: ""`) to allow forwarded approver tokens (minted for the Registry client) to pass without a Keycloak-side configuration change. The document enumerates all Registry-side code changes required — model additions, a new `AWEClient` helper, service rewiring, a new webhook controller with HMAC validation, a dedup event-log table, UI additions, config, and per-section toggle fields — and closes with five open design choices with explicit v1 recommendations.

## Key claims

- The Registry's `G2PRegisterChangeRequest` model already carries `approval_status: PENDING | APPROVED | REJECTED`, `approved_by`, and `approved_at`; AWE inserts as the gate without replacing this state machine.
- Integration requires adding one column to the CR model (`awe_request_id: str | None`), null for auto-approved or legacy CRs.
- A new `AWEClient` async httpx helper (four methods: `create_request`, `list_my_open_tasks`, `submit_decision`, `cancel_request`) mirrors the existing `WebsubHelper` style.
- On CR create, the service looks up `awe_policy_key` from section config; if set, it calls AWE with the requester's JWT and stores the returned AWE request UUID. If null and `auto_approval=True`, existing behaviour is unchanged.
- On approve/reject, when `awe_request_id` is set the service finds the approver's open task via AWE and submits a decision rather than writing `approval_status` directly; the CR stays `PENDING` until the webhook fires.
- A new `POST /awe/webhooks/decision` controller validates an HMAC signature, dedups on event id, and dispatches: `request_approved` → `_approve_change_request_core(skip_verification=True)`; `request_rejected` → `_reject_change_request_core`; `request_cancelled` → mark CR `CANCELLED`.
- `skip_verification=True` is deliberately passed on webhook-driven approvals because AWE has already enforced the approval gate.
- A new `AWEWebhookEventLog` table (event_id, request_id, event_type, received_at, applied, error) provides dedup and audit for webhook deliveries.
- For v1, AWE audience verification is **disabled** (`awe.keycloak.audience: ""`); the recommended path to tighten (Option 1) requires `keycloak-init` to support additional audience mappers per client, which it does not yet.
- A new `changeRequest:decide` permission is introduced for approvers acting on AWE-gated CRs; the legacy `changeRequest:approve` becomes a break-glass admin-only direct override.
- Adoption is gradual: per-section toggle via `awe_policy_key` on `g2p_register_sections`; sections without it follow the existing flow unchanged.
- If the AWE `create_request` call fails after the Registry CR insert, the recommended v1 behaviour is to roll back the whole CR (fail the whole thing).
- The public CR lifecycle (`PENDING → APPROVED | REJECTED`) is unchanged externally; the AWE detour is internal.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the OpenG2P platform service that provides multi-stage, policy-driven approval flows; the Registry integrates with it as a "Caller."
- **Caller** — AWE's term for a service that opens approval flows; the Registry is the first concrete Caller integration.
- **`policy_key`** — AWE concept identifying which workflow policy governs a flow; mapped from Registry's `register_mnemonic + section_id` via a template (e.g. `farmer.section-farmer-edit`).
- **`artifact_id` / `artifact_type`** — AWE concepts identifying what is being approved; mapped to CR id and the constant `"registry.change_request"`.
- **`requester`** — AWE field recording who submitted the CR; a plain string (e.g. `u-alice`), never verified by AWE — provenance only.
- **`context`** — AWE field carrying resolution data the policy needs; a small subset of CR fields lifted by `awe_context_fields` section config.
- **`skip_verification=True`** — flag passed to `_approve_change_request_core()` when invoked from the webhook handler, signalling that AWE has already enforced the approval gate and the legacy direct-approval guards should be bypassed.
- **`AWEWebhookEventLog`** — new Registry table for idempotent webhook delivery dedup and audit.
- **`changeRequest:decide`** — new Registry permission for approvers acting through the AWE gate, distinct from the legacy `changeRequest:approve` (now break-glass only).
- **`awe_policy_key`** — new field on `g2p_register_sections`; presence enables AWE routing for CRs in that section.
- **`awe_context_fields`** — new field on `g2p_register_sections`; lists keys to lift from `change_payload` into AWE context.
- **Option 2 (audience relaxation)** — v1 decision to set `awe.keycloak.audience: ""` so AWE accepts any validly-signed token from the trusted realm, allowing forwarded approver tokens to pass without Registry-side Keycloak changes.

## Cross-references

- Approval Workflow Engine (AWE) — the platform service being integrated
- OpenG2P Registry (`G2PRegisterService`, `G2PRegisterChangeRequest`, staff-portal API)
- Keycloak / `keycloak-init` — shared IAM for both services; audience mapper enhancement is a deferred prerequisite for tightening to Option 1
- `WebsubHelper` in `openg2p-registry-core` — existing outbound httpx pattern that `AWEClient` should mirror
- `jwt_signature_validator.py` in `iam-core` — existing inbound signature validation pattern for the webhook controller
- `G2PChangeRequestWorkerService` — existing auto-approval worker; untouched by this integration
- WebSub publishing — orthogonal; continues firing on webhook-driven approvals unchanged

## Notes for synthesis

- This is a **design document only**; no code has been written in Registry repos as of the document's writing. Entity pages for the Registry and AWE should note this integration as planned/in-design, not implemented.
- The v1 audience-relaxation decision (Option 2) is explicitly a deliberate security trade-off; future synthesis should flag that `keycloak-init` needs enhancement before this can be tightened to Option 1.
- Five open design choices are listed at the end with v1 recommendations; the most architecturally significant are: (1) bearer-token forwarding vs. service-to-service token — forwarding recommended; (4) failure mode of `create_request` — fail-whole-thing recommended; (3) cancel propagation requires both directions to work.
- The document contains concrete file-path references relative to the local `openg2p-registry-gen2-docker` mono-repo layout — useful for entity page `Where to read deeper` pointers but may drift as the repo evolves.
- The `CANCELLED` CR status implied by the `request_cancelled` webhook handler is described as a new enum value, which is a model change not yet reflected elsewhere in existing Registry source pages.
