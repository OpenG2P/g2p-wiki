---
title: AWE Integration — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-awe-integration
sources:
  - gitbook/products/registry/registry/design/awe-integration.md
related: []
tags:
  - registry
  - approval-workflow
  - awe
  - change-management
  - design
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7922c33f15c1741827437733b2d4283f9e4e969e8afe91d64f2879591dbc514d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/awe-integration
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/awe-integration.md`, part of the OpenG2P Registry product documentation.

## Summary

This document describes how the OpenG2P Registry integrates with the Approval Workflow Engine (AWE) to replace its internal approval model. Before the integration, the registry used a simple `approval_status` column and a fixed verifier model; AWE replaces this with configurable, multi-stage human approval routing. The registry acts as a caller service — submitting change requests to AWE, proxying approver interactions through the staff portal, and updating local state only on receipt of a terminal-state HMAC-signed webhook. AWE is deployed once per environment as a shared `commons-services` instance serving all registries in that environment; policy binding to specific registers, intake forms, or sections is managed through a configuration table with no code changes required. The registry retains full ownership of its data; AWE only knows the artifact type, artifact ID, and an admin-configured context snapshot.

## Key claims

- AWE is installed once per environment as part of `commons-services` (not bundled per registry); multiple registries (e.g., NSR, Farmer Registry) point their `global.aweBaseUrl` at the shared instance and register per-registry callback secrets.
- The registry's `approval_status` column (`PENDING` / `APPROVED` / `REJECTED`) remains the source of truth; it is updated only when AWE delivers a terminal-state webhook (`request_approved`, `request_rejected`, `request_cancelled`).
- Policy binding is pure configuration: admins map AWE policy keys to registers, intake forms, or sections via the `g2p_registry_awe_policy_configurations` table — no code changes are needed to change which policy governs a given artifact type.
- Policy scope resolution is most-specific-wins: `SECTION` > `INTAKE_FORM` > `REGISTER`; if no binding is found, the change request falls through to the existing local approval flow (no AWE submission).
- Approvers never call AWE directly; the staff portal proxy forwards their Keycloak JWT to AWE unchanged so AWE's `sub`-based task ownership and decision authoring is preserved.
- Webhook authentication is entirely HMAC-based (`X-Approval-Signature`, `X-Approval-Timestamp`, `X-Approval-Event-Id`); no JWT is required on the webhook endpoint.
- Webhook deduplication is enforced on `X-Approval-Event-Id` — the same event may be delivered more than once; the webhook service deduplicates before dispatching.
- AWE retries non-2xx webhook responses on a backoff schedule: 1 m → 5 m → 15 m → 1 h → 6 h.
- Each registry is isolated from other registries' approvals by filtering AWE queries to only the policy keys configured in its own `g2p_registry_awe_policy_configurations`; claiming or deciding a task under another registry's policy returns `AWE-ERR-007`.
- Two columns are added to `g2p_register_change_requests`: `awe_request_id` (nullable, indexed; stores the AWE-assigned correlation ID) and `awe_request_status_summary` (nullable text; human-readable status written by the webhook handler).
- When AWE is unreachable on submit, the change request remains `PENDING` with `awe_request_id = NULL`; no partial state is written.
- `AweHelper` is an async HTTP client singleton accessed via `AweHelper.get_component()`; it wraps all AWE runtime endpoints used by the registry.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — shared external service (`openg2p-awe`) that handles approval routing, stage modes, approver resolution, SLA enforcement, and delegation; the registry is a caller, not an owner.
- **`awe_request_id`** — correlation ID returned by AWE when a change request is submitted; stored on the change request record to link registry state to AWE state.
- **`g2p_registry_awe_policy_configurations`** — new table storing admin-configured bindings between registry artefacts and AWE policy keys.
- **`policy_scope`** — enum controlling binding granularity: `REGISTER`, `INTAKE_FORM`, or `SECTION`.
- **`policy_key`** — the AWE policy key passed in `POST /v1/awe/requests`; determines which AWE policy governs a given change request.
- **`context_field_names`** — JSON list of field names from the change payload to include in the AWE context snapshot when submitting a request; used by AWE expression/HTTP rules to resolve approvers dynamically.
- **`AweHelper`** — async HTTP client singleton (`openg2p_registry_core.helpers.awe_helper`) wrapping all AWE runtime endpoints.
- **`G2PAWEWebhookController`** — controller (`openg2p_registry_staff_portal_api.controllers`) receiving inbound AWE webhooks at `POST /awe/webhooks/decision`.
- **`G2PAwePolicyConfigurationService`** — CRUD service for `g2p_registry_awe_policy_configurations`, used by admin APIs at runtime.
- **`commons-services`** — shared services deployment layer that hosts AWE; one instance per environment serves all registries.
- **`artifact_type` / `artifact_id`** — AWE's opaque reference to a registry artefact; the registry passes `registry.change_request` and `cr-<change_request_id>`.

## Cross-references

- Approval Workflow Engine (AWE) — `openg2p-awe` service, platform-layer dependency
- OpenG2P Registry staff portal API — `openg2p-registry-staff-portal-api`, hosts the webhook controller and task proxy endpoints
- Registry Core — `openg2p_registry_core`, hosts `AweHelper`, `G2PAwePolicyConfigurationService`, and the change request model
- Staff Portal UI — `registry-platform/ui/staff-ui`, hosts the approver inbox and task-detail views
- Change Management design — sibling design page describing the change request model that AWE gates
- Keycloak — IdP whose JWTs are forwarded unchanged to AWE for approver identity
- NSR (National Social Registry) and Farmer Registry — named as example registry consumers of the shared AWE instance

## Notes for synthesis

- Entity pages for the Registry (staff portal API and registry core) should capture AWE as an external runtime dependency and describe the webhook-driven approval state machine.
- The document explicitly describes replacing an earlier internal approval model; entity pages should note this supersession rather than presenting both models as equally current.
- The shared-AWE-per-environment pattern (one AWE, many registry consumers) is an architectural fact worth surfacing in a comparison or concept page on the OpenG2P platform services layer.
- The policy scope resolution (SECTION > INTAKE_FORM > REGISTER, fallback to local flow) is a business rule not visible from the data model alone — it belongs in entity or concept pages, not just this source summary.
- The document references a `db-seed` job and `awe-callback-hmac-secret` for per-registry callback registration in the shared AWE database; this deployment-time coupling is worth flagging in entity deployment-shape sections.
