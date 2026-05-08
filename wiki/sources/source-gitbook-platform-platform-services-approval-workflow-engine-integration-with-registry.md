---
title: AWE Integration with Registry — Design
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/integration-with-registry.md
related:
  - concept-approval-workflow
tags:
  - awe
  - registry
  - change-request
  - approval-workflow
  - integration
  - design
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 521da29fc893cbc742b6943eca9d57e503c933898be24bdf7ffa775537981783
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/integration-with-registry
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/integration-with-registry.md`, describing the design (not yet implemented) for wiring the Approval Workflow Engine into the OpenG2P Registry via the Change Request machinery.

## Summary

This document specifies how the Approval Workflow Engine (AWE) will be integrated into the OpenG2P Registry as the first concrete Caller. The integration point is the existing Change Request (CR) machinery: every staged mutation already passes through it, and AWE inserts as a multi-stage approval gate between "CR created" and "CR applied to the live register." The core change is that `approve_change_request` and `reject_change_request` stop writing `approval_status` directly and instead proxy decisions to AWE; AWE's terminal state fires an HMAC-secured webhook back to a new Registry controller that invokes the existing internal approval/rejection core logic. Nine discrete code changes are specified — new model column, new `AWEClient` helper, service rewiring in three places, a new webhook controller, a new dedup/audit table, UI sidebar additions, config additions, permission changes, and per-section toggle fields. Five open design choices remain unresolved before implementation begins.

## Key claims

- The existing `G2PRegisterChangeRequest` model already carries `approval_status: PENDING | APPROVED | REJECTED`, `approved_by`, and `approved_at`; AWE inserts without replacing this public field — consumers still see `PENDING → APPROVED | REJECTED`.
- The integration adds one column to `G2PRegisterChangeRequest`: `awe_request_id (str | None)`, null for auto-approved or legacy CRs.
- AWE integration is opt-in per section via a new `awe_policy_key` field on `g2p_register_sections`; sections without it continue to use the existing `auto_approval` / direct-approval flow unchanged.
- The approver's own Keycloak JWT is forwarded as-is from Registry → AWE because both services share the same `staff` realm.
- A new `AWEClient` (thin async httpx wrapper) handles four operations: `create_request`, `list_my_open_tasks`, `submit_decision`, `cancel_request`.
- The new `G2PAWEWebhookController` at `POST /awe/webhooks/decision` validates an HMAC signature (`X-Approval-Signature`), dedups on `X-Approval-Event-Id`, and dispatches by `event_type` (`request_approved`, `request_rejected`, `request_cancelled`, others log-only).
- On `request_approved`, the webhook handler calls `G2PRegisterService._approve_change_request_core()` with `skip_verification=True` — AWE has already enforced the gate, so legacy verification counters do not apply.
- The webhook controller uses no permission decorator; auth is entirely signature validation, mirroring the pattern in `iam_core/partner_auth/jwt_signature_validator.py`.
- A new `AWEWebhookEventLog` table (`event_id`, `request_id`, `event_type`, `received_at`, `applied`, `error`) provides dedup and audit.
- A new permission `changeRequest:decide` is introduced for approvers acting via AWE; `changeRequest:approve` is tightened to admin-only break-glass direct override.
- The AWE `context` payload is a small subset of CR data: `register`, `section`, `edit_action`, plus business fields listed in a per-section `awe_context_fields` list lifted from `change_payload`.
- `policy_key` is derived from a configurable template, defaulting to `"{register}.{section}"`.
- If the AWE `create_request` call fails after the Registry CR insert succeeds, the recommended v1 behaviour is to roll back the entire CR (fail the whole thing).
- Cancel propagation must work in both directions: Registry cancel → `AWEClient.cancel_request`; AWE admin cancel → Registry `request_cancelled` webhook handler.
- The internal `_approve_change_request_core()` and `_reject_change_request_core()` internals are not modified; `G2PChangeRequestWorkerService` auto-approval flows and WebSub publishing are also left untouched.
- The document is design-only; no code has been written in the Registry repos yet.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the multi-stage approval service being integrated; the Registry is its first concrete Caller.
- **Caller** — AWE's term for a service that creates approval requests and receives webhook callbacks (here, the Registry).
- **`awe_request_id`** — new column on `G2PRegisterChangeRequest` storing the AWE-assigned UUID for an AWE-gated CR.
- **`awe_policy_key`** — per-section config field that, when set, routes CRs on that section through AWE; template-derived from register mnemonic and section ID.
- **`awe_context_fields`** — per-section list of keys to lift from `change_payload` into the AWE `context`.
- **`G2PAWEWebhookController`** — new Registry controller handling AWE terminal-state webhooks.
- **`AWEClient`** — new thin async httpx helper in the Registry for calling AWE's API.
- **`AWEWebhookEventLog`** — new dedup/audit table for inbound AWE webhook events.
- **`changeRequest:decide`** — new IAM permission for approvers acting on AWE-gated CRs, distinct from the existing `changeRequest:approve`.
- **`skip_verification=True`** — flag on `_approve_change_request_core()` that bypasses legacy verification counters when AWE has already enforced the gate.
- **`X-Approval-Signature` / `X-Approval-Event-Id`** — AWE webhook headers for HMAC validation and dedup.

## Cross-references

- OpenG2P Registry (staff-portal-api, registry-core) — the Caller being integrated
- Approval Workflow Engine (AWE) — the multi-stage approval service
- Keycloak — shared IdP/realm for JWT forwarding between Registry and AWE
- OpenG2P IAM / iam-core — provides `AuthMiddleware`, `AuthPrincipal`, `jwt_signature_validator`; permission model extended with `changeRequest:decide`
- `G2PRegisterChangeRequest` model — existing CR model receiving the `awe_request_id` column
- `G2PRegisterService` — existing service rewired at `create_change_request`, `approve_change_request`, `reject_change_request`
- `G2PChangeRequestWorkerService` — existing auto-approval worker; explicitly left unchanged
- `websub_helper.py` — existing outbound httpx pattern that `AWEClient` mirrors
- Registry staff portal UI — existing CR list/detail pages; gains a read-only AWE sidebar

## Notes for synthesis

- This is a design document with **no implementation yet**; any entity or flow pages derived from it should carry `confidence: medium` at best and flag the design-only status.
- Five open design choices are explicitly unresolved: (1) bearer-token forwarding vs. service-to-service token, (2) where `AWEClient` lives (staff-portal vs. core), (3) bidirectional cancel propagation, (4) failure mode of `create_request` after CR insert, (5) section migration approach. Recommendations are given for each but are not final.
- The `awe_context_fields` mechanism (section-level whitelist of payload keys to forward) is an important security/privacy boundary — only declared fields reach AWE, not the full `change_payload`. Worth surfacing in any concept page on AWE context.
- The `skip_verification=True` flag is a new parameter on an existing internal method; its semantics ("AWE already gated this; bypass legacy counter checks") are non-obvious and should be documented in any entity page covering `G2PRegisterService`.
- The document references source-code file paths relative to a local Docker mono-repo path, not to individual repo slugs — the cross-repo synthesis pass should normalise these to canonical repo references.
- The new `CANCELLED` CR status (for `request_cancelled` webhook events) is mentioned but not reflected in the existing `approval_status` enum definition given in the document; this is a potential gap or inconsistency to flag.
