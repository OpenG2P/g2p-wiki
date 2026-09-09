---
title: AWE Integration — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-awe-integration
sources:
  - gitbook/products/registry/registry/design/awe-integration.md
related: []
tags:
  - registry
  - awe
  - approval-workflow
  - change-request
  - webhook
  - integration
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: bf234d531e27585a16285c5d0591f395fb7a7700fc5b012d4e411c30bdf86a74
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/awe-integration
---
## Origin

GitBook page at `products/registry/registry/design/awe-integration.md` in the OpenG2P documentation repository, describing the design of the Registry's integration with the Approval Workflow Engine.

## Summary

The OpenG2P Registry integrates with the Approval Workflow Engine (AWE) to replace its previous internal approval model with a configurable, multi-stage external workflow gate. AWE is deployed once per environment as a shared `commons-services` component; individual registries (NSR, Farmer Registry) point to this shared instance and register their own callback secrets. The registry acts as a caller service — it submits change requests to AWE, proxies approver interactions through the staff portal, and updates its own `approval_status` only upon receipt of an HMAC-signed terminal-state webhook from AWE. Policy bindings mapping registry artefacts to AWE policy keys are stored in the `g2p_registry_awe_policy_configurations` table, allowing scope at register, intake-form, or section granularity without code changes. Change requests without a matching policy binding continue through the legacy local approval flow.

## Key claims

- AWE is installed **once per environment** as part of `commons-services`; multiple registries share the same AWE instance, each registering its own `awe-callback-hmac-secret` via its `db-seed` job.
- The registry's existing `approval_status` column (`PENDING` / `APPROVED` / `REJECTED`) remains the source of truth; it is updated only when AWE fires a terminal webhook (`request_approved`, `request_rejected`, `request_cancelled`).
- Two columns are added to `g2p_register_change_requests`: `awe_request_id` (nullable, indexed; `NULL` until AWE responds) and `awe_request_status_summary` (nullable text; written by webhook handler).
- The `g2p_registry_awe_policy_configurations` table stores admin-configured policy bindings; scope resolution applies most-specific-wins: SECTION > INTAKE_FORM > REGISTER. If no binding is found, the change request proceeds through the legacy local approval flow.
- Approvers interact exclusively via the staff portal, which proxies task listing and decision calls to AWE forwarding the approver's Keycloak JWT unchanged so AWE's `sub`-based task ownership is preserved.
- `AweHelper` is an async HTTP client singleton (obtained via `AweHelper.get_component()`) wrapping all AWE runtime endpoints the registry calls.
- `G2PAWEWebhookController` (at `POST /awe/webhooks/decision`) authenticates inbound webhooks purely via HMAC signature (`X-Approval-Signature`, `X-Approval-Timestamp`, `X-Approval-Event-Id`); no JWT is required on this endpoint.
- Webhook deduplication is performed on `X-Approval-Event-Id`; duplicate deliveries return `200` without reprocessing.
- AWE retries non-2xx webhook responses on a backoff schedule: 1 min → 5 min → 15 min → 1 h → 6 h.
- The `request_cancelled` webhook event maps to `approval_status = REJECTED` (not a distinct CANCELLED state).
- Context snapshots sent to AWE are driven by `context_field_names` in the policy configuration row; policies using only `user`, `role`, or `group` rules can receive an empty context object.
- If `approve_change_request()` fails inside the webhook handler, `422` is returned and AWE retries; the change request remains `PENDING`.
- Key config values: `awe_base_url` (default `http://localhost:8000`) and `awe_http_timeout_seconds` (default `30.0`), prefixed `registry_core_`.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — shared platform service that manages multi-stage human approval flows; the registry is a caller service, not an embedded instance.
- **`awe_request_id`** — correlation ID stored on the change request after AWE accepts it; `NULL` means AWE submission has not yet succeeded.
- **`awe_request_status_summary`** — operator-visible free-text field written by the webhook handler summarising the last AWE status update.
- **`g2p_registry_awe_policy_configurations`** — admin-managed table binding registry artefact scopes to AWE policy keys.
- **`AwePolicyScopeEnum`** — enum with values `REGISTER`, `INTAKE_FORM`, `SECTION` controlling the granularity of a policy binding.
- **`AweHelper`** — async HTTP client singleton in `openg2p_registry_core.helpers.awe_helper` wrapping all outbound AWE calls.
- **`G2PAwePolicyConfigurationService`** — CRUD service for policy configuration bindings, used by admin APIs.
- **`G2PAWEWebhookController`** — webhook receiver in `openg2p_registry_staff_portal_api.controllers` at `POST /awe/webhooks/decision`.
- **context snapshot** — a subset of fields from the change payload, configured per policy binding, sent to AWE so its rules can resolve approvers dynamically.
- **`AWEClientError`** — exception raised by `AweHelper` on non-2xx AWE responses, carrying `status_code`, `error_code`, and `message`.

## Cross-references

- Approval Workflow Engine (AWE) — the external platform service this integration depends on.
- Registry Staff Portal API (`openg2p-registry-staff-portal-api`) — hosts the webhook controller and proxy endpoints.
- Registry Core (`openg2p-registry-core`) — hosts `AweHelper` and `G2PAwePolicyConfigurationService`.
- NSR (National Social Registry) and Farmer Registry — example registries that consume the shared AWE instance.
- Keycloak — identity provider whose JWTs are forwarded to AWE for `sub`-based task assignment.
- Change Management design page — describes the change request model that AWE gates.
- Change Management & Approval Workflow feature page — describes the approver-facing UX in the staff portal.

## Notes for synthesis

- The mapping of `request_cancelled` to `approval_status = REJECTED` (rather than a distinct `CANCELLED`) is a deliberate domain choice that the entity page for registry change management should note; it affects operator-facing status semantics.
- The "fallback to local approval flow when no policy binding is found" means AWE-gated and non-AWE change requests coexist in the same `g2p_register_change_requests` table, distinguished by whether `awe_request_id` is NULL or not. This is a non-obvious invariant worth capturing on the entity page.
- The shared-AWE-per-environment deployment topology (one AWE, many registries, each with its own callback secret) is architecturally significant for operators planning multi-registry deployments and should be surfaced in the AWE entity or deployment playbook.
- The source does not describe how the `db-seed` job registers the `awe-callback-hmac-secret` into the shared AWE database; that detail would need to be sourced from the AWE or registry Helm chart documentation.
