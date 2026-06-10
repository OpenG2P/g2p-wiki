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
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4a22910f0a7558cc1b6838c434422c01872c266c453f394d99c085fa55c62b08
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/awe-integration
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/awe-integration.md`, part of the OpenG2P Registry product design documentation.

## Summary

The Registry integrates with the Approval Workflow Engine (AWE) to replace its previously internal, single-stage approval model with a configurable, multi-stage external approval gate. The registry remains the sole owner of its data and business logic; AWE is a caller-facing authority that resolves approvers, manages task routing, enforces SLAs, and fires HMAC-signed webhooks on terminal outcomes. An admin-configured binding table (`g2p_registry_awe_policy_configurations`) maps registry artefacts (at register, intake-form, or section granularity) to AWE policy keys without requiring code changes. The staff portal proxies all approver task interactions to AWE using the approver's own JWT, preserving AWE's subject-based task ownership. The registry's `approval_status` column is updated only on receipt of a terminal-state webhook (`request_approved`, `request_rejected`, `request_cancelled`), with duplicate delivery handled by event-id deduplication.

## Key claims

- Before this integration, the registry handled approvals internally via a simple `approval_status` column and a fixed verifier model; AWE replaces and extends that model.
- AWE never reads or writes registry records — it only receives `artifact_type`, `artifact_id`, and a context snapshot at submission time.
- The `g2p_registry_awe_policy_configurations` table maps AWE policy keys to registers, intake forms, or sections; no code change is required to change which policy governs a given artefact type.
- Policy scope resolution is ordered most-specific-first: `SECTION` > `INTAKE_FORM` > `REGISTER`; if no binding is found the change request proceeds through the existing local approval flow.
- Two columns are added to `g2p_register_change_requests`: `awe_request_id` (nullable, indexed) and `awe_request_status_summary` (free-text, nullable); the existing `approval_status` column is retained as source of truth.
- The `AweHelper` component is an async HTTP client singleton wrapping all AWE runtime endpoints; it exposes methods for submitting requests, listing tasks, submitting decisions, claiming tasks, cancelling requests, and fetching request state or event timelines.
- The staff portal exposes four pass-through endpoints (`GET /registry/awe/tasks`, `POST /registry/awe/tasks/{id}/claim`, `POST /registry/awe/tasks/{id}/decision`, `GET /registry/awe/requests/{id}/events`) that forward the approver's Keycloak JWT unchanged.
- The `G2PAWEWebhookController` receives webhooks at `POST /awe/webhooks/decision` with no JWT; authentication is entirely via HMAC verification using `X-Approval-Signature`, `X-Approval-Timestamp`, and `X-Approval-Event-Id` headers.
- AWE retries non-2xx webhook responses on a backoff schedule (1m → 5m → 15m → 1h → 6h).
- If AWE is unreachable at change-request submission time, the change request remains `PENDING` with `awe_request_id = NULL` and the caller receives a 503-equivalent; no partial state is written.
- Service-to-AWE calls use client-credentials tokens; approver-proxied calls forward the approver's own JWT so AWE's `sub`-based task assignment is preserved.
- The context snapshot sent to AWE is built from `context_field_names` configured on the policy binding; for policies using only user/role/group rules the context can be empty.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the external service that owns approval routing, stage modes, approver resolution, SLA enforcement, and delegation for registry change requests.
- **`awe_request_id`** — the correlation ID returned by AWE on change-request submission, stored on `g2p_register_change_requests`.
- **`g2p_registry_awe_policy_configurations`** — the admin-managed table binding registry artefacts (register / intake form / section) to AWE policy keys.
- **`AwePolicyScopeEnum`** — enumeration with values `REGISTER`, `INTAKE_FORM`, `SECTION` controlling the granularity of a policy binding.
- **`AweHelper`** — async HTTP client singleton in `openg2p_registry_core.helpers.awe_helper` wrapping all AWE runtime calls.
- **`G2PAWEWebhookController`** — the registry-side controller receiving HMAC-authenticated terminal-state webhooks from AWE.
- **`G2PAwePolicyConfigurationService`** — CRUD service managing `g2p_registry_awe_policy_configurations` records at runtime.
- **`AWEClientError`** — exception raised when AWE returns a non-2xx or is unreachable.
- **context snapshot** — the subset of change-request payload fields sent to AWE as `context`, controlled by `context_field_names` on the policy binding.
- **`policy_key`** — the AWE-side policy identifier passed in `POST /v1/awe/requests`.
- **`artifact_type`** — the opaque type label sent to AWE identifying the kind of object under approval (e.g. `registry.change_request`).

## Cross-references

- Approval Workflow Engine (AWE) — the external platform service this integration depends on; governs approval routing, SLA, and delegation.
- OpenG2P Registry (gen2 core) — the caller service; owns `g2p_register_change_requests` and all registry data mutations.
- Registry Staff Portal API — hosts `G2PAWEWebhookController` and the approver proxy endpoints.
- Registry Staff Portal UI — the approver-facing front end that calls the proxy endpoints to list tasks and submit decisions.
- Change Management design — the existing change-request model that AWE gates.
- Change Management and Approval Workflow feature — feature-level description of approver interactions.
- Keycloak — the identity provider whose JWTs are forwarded by the proxy to AWE for subject-based task ownership.

## Notes for synthesis

- The document explicitly states that manual approval via the old registry path is **disabled** for AWE-gated change requests; the entity page for registry gen2 core should reflect this lifecycle fork.
- The `approval_status` column on `g2p_register_change_requests` is retained as the canonical source of truth despite AWE being the approval authority — this dual representation (AWE state + local column) is intentional and worth flagging in the data-model section of the entity page.
- The backoff schedule for AWE webhook retries (1m → 5m → 15m → 1h → 6h) is a concrete SLA constraint for the webhook endpoint; synthesis should surface it under error-handling or deployment considerations.
- The `request_cancelled` webhook maps to `approval_status = REJECTED` with a note of "or domain-specific handling" — this is a mild ambiguity worth tracking.
- The document references `openg2p_registry_core.helpers.awe_helper` and `openg2p_registry_staff_portal_api.controllers` as concrete Python module paths; these are stable enough to cite in the entity page's `Where to read deeper` section.
