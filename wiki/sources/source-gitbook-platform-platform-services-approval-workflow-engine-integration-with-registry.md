---
title: AWE Integration with Registry — Design
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/integration-with-registry.md
related: []
tags:
  - approval-workflow
  - registry
  - change-request
  - authentication
  - integration
  - design
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e6e7d91715484f7f3e4e48db6aeb5a54cf4db0e0585c2631a20a6a56d63a59a4
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/integration-with-registry
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/integration-with-registry.md` — design document for wiring the Approval Workflow Engine (AWE) into the OpenG2P Registry via its Change Request machinery.

## Summary

This document describes the design (not yet implemented) for integrating AWE into the Registry as the first concrete Caller integration. The Registry's existing Change Request (CR) machinery — `G2PRegisterChangeRequest` with `PENDING | APPROVED | REJECTED` states and dedicated approve/reject endpoints — serves as the integration seam. AWE inserts as a multi-stage approval gate between "CR created" and "CR applied to the live register," with the Registry service calling AWE on CR creation and AWE signalling back via an HMAC-signed webhook when the flow reaches a terminal state. Two distinct tokens flow across the integration: a service-account token when the Registry opens a flow, and the approver's forwarded user JWT when submitting a decision. For v1, audience verification is intentionally disabled on AWE's side (`awe.keycloak.audience: ""`), accepting any validly-signed token from the trusted `staff`-realm issuer.

## Key claims

- The document is **design-only**; no code has been written in the Registry repos yet.
- `G2PRegisterChangeRequest` already carries `approval_status`, `approved_by`, `approved_at` and a `G2PRegisterChangeRequestPayload`; AWE inserts without touching this existing structure's external shape.
- The integration adds one column to the CR model: `awe_request_id: str | None` (null when the CR is auto-approved without AWE).
- Creating an AWE flow requires the Registry's **service-account token**; submitting a decision requires the **approver's own user JWT**, forwarded as-is from the Registry.
- The `requester` field sent to AWE at creation time is a plain string (e.g. `u-alice`), not a token — it is stored as provenance data and never verified against Keycloak.
- The decision endpoint in AWE is gated on the user being the task's assignee, not on holding `AWE_VIEWER` or `AWE_ADMIN` roles.
- v1 deliberately disables AWE's audience check (`awe.keycloak.audience: ""`) because forwarded approver tokens carry `aud: registry-staff-portal`, not the AWE client id. Signature and issuer verification remain enforced.
- The webhook handler calls `_approve_change_request_core()` with `skip_verification=True` — AWE has already enforced the gate, so legacy direct-approval counters do not apply.
- A new `AWEWebhookEventLog` table deduplicates repeated webhook deliveries by `event_id`.
- A new permission `changeRequest:decide` is introduced, strictly distinct from `changeRequest:approve` (which becomes admin-only break-glass for direct override, bypassing AWE).
- `awe_policy_key` is added as an optional per-section field; sections without it continue to use the existing direct-approval or auto-approval path — adoption is gradual.
- Failure on the `create_request` AWE call should roll back the whole CR creation for v1 (fail-whole-thing recommendation).
- Five open design choices are explicitly flagged: bearer-forwarding vs. service token, `AWEClient` home, cancel propagation direction, CR failure mode on AWE call failure, and section migration strategy.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the multi-stage approval service being integrated.
- **Change Request (CR)** — Registry's existing staged-mutation record; the integration seam.
- **`awe_request_id`** — new column on `G2PRegisterChangeRequest` linking a CR to its AWE flow UUID.
- **`AWEClient`** — proposed thin async httpx wrapper in the Registry codebase for calling AWE APIs.
- **`G2PAWEWebhookController`** — proposed new Registry controller that receives AWE terminal-state webhooks at `POST /awe/webhooks/decision`.
- **`AWEWebhookEventLog`** — proposed new table for webhook deduplication and audit.
- **`policy_key`** — AWE concept mapping to "which workflow governs this CR," derived from `register_mnemonic + section_id`.
- **`awe_policy_key`** — new optional field on section config enabling per-section AWE routing.
- **`awe_context_fields`** — new per-section list specifying which keys from `change_payload` are lifted into the AWE `context`.
- **`changeRequest:decide`** — new permission for approvers acting on AWE-gated CRs, distinct from `changeRequest:approve`.
- **`skip_verification=True`** — flag passed to `_approve_change_request_core()` from the webhook handler to bypass legacy approval counters.
- **Option 2 (audience relaxation)** — the v1 decision to set `awe.keycloak.audience: ""` on AWE, accepting any valid `staff`-realm token.

## Cross-references

- OpenG2P Registry (Change Request machinery, `G2PRegisterChangeRequest`, `G2PRegisterService`)
- Approval Workflow Engine (AWE) — the service being integrated
- Keycloak / `keycloak-init` — shared IAM; `staff` realm; audience mapper configuration
- `openg2p-registry-gen2-core` — `G2PRegisterService`, CR model, `websub_helper.py` pattern
- `openg2p-registry-staff-portal-api` — CR controller, staff-portal config, proposed `AWEClient` home for v1
- `openg2p-iam-service` / `iam-core` — `AuthMiddleware`, `AuthPrincipal`, JWT signature validator pattern
- `G2PChangeRequestWorkerService` — existing auto-approval worker, explicitly left untouched

## Notes for synthesis

- This source is entirely forward-looking design with no corresponding implementation yet; entity pages should flag that AWE-Registry integration is **planned, not live**.
- The explicit v1 audience-relaxation decision (`awe.keycloak.audience: ""`) is a deliberate security trade-off documented here; synthesis of AWE entity and concept pages should surface this as a known limitation to tighten post-v1.
- The `requester`-as-plain-string vs. verified-JWT asymmetry is a non-obvious design choice that entity pages should carry explicitly — it is easy to misread as a gap.
- The `changeRequest:decide` vs. `changeRequest:approve` split is a new permission boundary not present elsewhere; the IAM/RBAC concept page should reflect it once this is implemented.
- Five open design choices remain unresolved at time of writing; synthesis should flag that decisions 1 (token model) and 4 (failure mode) are the most architecturally load-bearing.
