---
title: AWE Integration (Registry)
type: source
slug: source-gitbook-products-registry-registry-design-awe-integration
sources:
  - gitbook/products/registry/registry/design/awe-integration.md
related:
  - entity-awe
  - entity-farmer-registry
  - entity-openg2p-deployment
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - awe
  - approval-workflow
  - change-request
  - integration
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: a132d3dd77f8d1ea3c65216ba9684fbd0c6cbca20edabb9b93b4542bb8d2fdad
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/awe-integration
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/awe-integration.md`, part of the OpenG2P Registry design documentation.

## Summary

The OpenG2P Registry integrates with the Approval Workflow Engine (AWE), an environment-level shared service, to gate change requests behind configurable multi-stage human approval. Prior to this integration, the registry handled approvals internally via a simple `approval_status` column and a fixed verifier model; AWE replaces that model and becomes the sole authority on whether a change request may be applied. The registry acts as a caller service: it submits change requests to AWE via an async HTTP helper, proxies approver task interactions through the staff portal, and receives terminal outcomes via HMAC-signed webhooks. Policy bindings — which AWE policy governs which register, intake form, or section — are stored in a configuration table and are adjustable at runtime without code changes. AWE is installed once per environment as part of `commons-services` and is shared across multiple registries (e.g., NSR, Farmer Registry) in the same environment.

## Key claims

- AWE is deployed once per environment (part of `commons-services`) and shared by all registries; each registry registers its own HMAC callback secret via a `db-seed` job.
- The registry's `approval_status` column (`PENDING` / `APPROVED` / `REJECTED`) remains the source of truth; it is updated only when AWE delivers a terminal-state webhook (`request_approved`, `request_rejected`, `request_cancelled`).
- Policy binding is configuration-driven: the `g2p_registry_awe_policy_configurations` table maps AWE policy keys to registers, intake forms, or sections at three levels of granularity (`REGISTER`, `INTAKE_FORM`, `SECTION`); the most specific matching binding wins.
- If no policy binding is found for a change request, it falls through to the existing local approval flow (no AWE submission).
- Two new columns are added to `g2p_register_change_requests`: `awe_request_id` (nullable, indexed; stores the AWE-assigned UUID) and `awe_request_status_summary` (nullable text; stores the last AWE status summary for operator visibility).
- The `AweHelper` singleton exposes methods covering the full AWE runtime surface: create, list tasks (self and all), submit decision, claim, cancel, get request, get events, and search requests.
- Approver interactions are proxied through the registry staff portal using the approver's own Keycloak JWT, so AWE's `sub`-based task ownership and decision authoring are preserved end-to-end.
- Webhook authentication uses HMAC signature (`X-Approval-Signature`, `X-Approval-Timestamp`, `X-Approval-Event-Id`); no JWT is required on the webhook endpoint.
- Webhook deduplication is performed on `X-Approval-Event-Id` to handle AWE's at-least-once delivery; the handler returns `200` without reprocessing on duplicate delivery.
- AWE retries non-2xx webhook responses on an exponential backoff schedule (1m → 5m → 15m → 1h → 6h).
- If AWE is unreachable during change request submission, the change request remains `PENDING` with `awe_request_id = NULL`; no partial state is written.
- The context snapshot sent to AWE is controlled by the `context_field_names` JSON column on the policy configuration row; for policies using only `user`/`role`/`group` rules, an empty context is sufficient.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the external, shared service that owns approval-routing logic including stage modes, approver resolution, SLA enforcement, and delegation.
- **`awe_request_id`** — the UUID returned by AWE when a change request is submitted; stored on the registry change request record for correlation.
- **`g2p_registry_awe_policy_configurations`** — the configuration table that binds AWE policy keys to specific registers, intake forms, or sections.
- **`AwePolicyScopeEnum`** — enumeration with values `REGISTER`, `INTAKE_FORM`, `SECTION` governing the granularity of a policy binding.
- **`AweHelper`** — async HTTP client singleton in `openg2p_registry_core.helpers.awe_helper` wrapping all AWE runtime calls.
- **`G2PAWEWebhookController`** — the registry staff portal controller that receives inbound HMAC-signed webhooks from AWE at `POST /awe/webhooks/decision`.
- **`G2PAwePolicyConfigurationService`** — CRUD service for managing AWE policy configuration bindings at runtime.
- **`AWEClientError`** — the exception type raised when AWE returns a non-2xx or is unreachable.
- **context snapshot** — the subset of change request payload fields (selected by `context_field_names`) included in the AWE submission payload so AWE policy expressions can resolve approvers dynamically.

## Cross-references

- Approval Workflow Engine (AWE) — the external platform service this integration consumes; documented at platform-services level.
- OpenG2P Registry (NSR, Farmer Registry) — the registries that consume the shared AWE instance.
- Registry Staff Portal API (`openg2p-registry-staff-portal-api`) — hosts the webhook controller and proxy endpoints.
- Registry Staff Portal UI (`openg2p-registry-gen2-staff-portal-ui`) — surfaces the approver inbox and decision UI backed by the proxy endpoints.
- Registry Core (`openg2p-registry-core`) — houses `AweHelper`, `G2PAwePolicyConfigurationService`, and the `g2p_register_change_requests` / `g2p_registry_awe_policy_configurations` data models.
- Change Management design — the existing change request model that AWE gates, referenced as a related page.
- Keycloak — the identity provider whose JWTs are forwarded from approvers through the proxy to AWE for `sub`-based task ownership.
- `commons-services` Helm chart — the deployment vehicle for the shared AWE instance per environment.

## Notes for synthesis

- The document supersedes an earlier internal approval model (simple `approval_status` + fixed verifier); entity pages describing the registry change request flow should note this transition and flag the old path as disabled for AWE-gated requests.
- The policy scope resolution order (SECTION → INTAKE_FORM → REGISTER → local fallback) is a key behavioural contract; it should be surfaced in any entity or concept page covering Registry approval flows.
- The at-least-once delivery guarantee from AWE and the deduplication-by-`event_id` pattern is worth capturing in a concept or flow page on webhook reliability if one is created.
- Configuration key prefix is `registry_core_` (not `registry_`); this is a naming detail that could trip up operators and is worth a glossary or entity note.
- The shared-AWE-per-environment model (not bundled per registry) is an architectural decision with deployment implications; the entity page for AWE or for the registry should highlight this to avoid the common assumption of per-service AWE instances.
