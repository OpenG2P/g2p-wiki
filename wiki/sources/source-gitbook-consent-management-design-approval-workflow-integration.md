---
title: 'Consent Manager: Approval Workflow (AWE) Integration'
type: source
slug: source-gitbook-consent-management-design-approval-workflow-integration
sources:
  - gitbook/consent-management/design/approval-workflow-integration.md
related:
  - entity-awe
  - entity-openg2p-deployment
  - entity-partner-management
  - entity-spar
tags:
  - consent-management
  - awe
  - approval-workflow
  - policy
  - integration
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 96c745f2ce204d133ef08f5e38c84d54806175a9b55e0b8336e4b8d230779ea4
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/approval-workflow-integration
---
## Origin

GitBook page at `gitbook/consent-management/design/approval-workflow-integration.md`, part of the Consent Manager design documentation.

## Summary

The Consent Manager (CM) integrates the shared Approval Workflow Engine (AWE) to gate data-share policy changes behind configurable, multi-stage human approval. When an admin widens a partner's policy (granting more scopes, purposes, subject-id types, signing algorithms, or longer validity), CM creates a new `PartnerPolicy` version in `pending` status and submits a request to AWE using a service token; the prior active version remains in force during the review. Approvers act entirely within CM's own UI — CM proxies AWE's task-list and decision endpoints, forwarding the approver's own Keycloak JWT so AWE can resolve task ownership. AWE signals the terminal outcome via an HMAC-signed webhook; on approval the pending version becomes active, on rejection the prior version remains. AWE integration is disabled by default (`consent_manager_awe_enabled = false`), and enabling it requires out-of-band registration of an AWE approval policy and approver role assignments.

## Key claims

- AWE gates **policy widening only** — pure narrowing changes and environments with AWE disabled activate immediately without involving AWE.
- The prior active `PartnerPolicy` version stays in force while a widening change is `pending`; the hot (consent evaluation) path is unaffected.
- CM submits requests to AWE with a **service token** (client-credentials flow) and proxies all approver interactions with the **approver's own forwarded Keycloak JWT**.
- AWE ships no approver UI; CM exposes its own **approver inbox** and proxies five AWE endpoints under `/consent/v1/awe/…`, gated on the `CONSENT_MANAGER_APPROVER` role.
- The inbound terminal webhook from AWE is authenticated by **HMAC-SHA256** only (no bearer token); CM verifies against raw request bytes, enforces timestamp skew, and deduplicates by event id.
- AWE is deployed **once per environment** (part of `commons-services`); one shared AWE instance serves CM, the registry, SPAR, and other callers via per-request callback URLs and `callback_secret_id`.
- The `callback_secret_id` and HMAC secret are registered into the shared AWE database out-of-band; CM holds the raw secret for verification.
- Terminal webhook events: `request_approved`, `request_rejected`, `request_cancelled`.
- If AWE has no **active** policy for the configured `policy_key`, `create_request` returns 404 and CM leaves the pending version with no AWE request id.
- Token issuer alignment is required: CM's `awe_token_url` and AWE's configured Keycloak issuer must resolve to the same realm; mismatch surfaces as `Invalid issuer`.

## Terminology introduced

- **CM data-share policy** — the artifact governing `allowed_data_scopes`, purposes, subject-id types, signing algorithms, validity, fetch semantics, and `data_life`; versioned per partner binding, stored as `PartnerPolicy` in CM.
- **AWE approval policy (`policy_key`)** — the workflow definition in AWE: stages, approvers, SLA, delegation rules; referenced by key, not embedded in CM.
- **Widening** — a policy change that grants more permissions than the current active version; requires AWE approval when AWE is enabled.
- **Approver inbox** — CM's own UI surface for approvers to list, claim, and decide on pending policy-change tasks; a proxy over AWE's task API.
- **`callback_secret_id`** — the identifier AWE uses to look up the per-caller HMAC secret for signing terminal webhooks.
- **`consent_manager_awe_enabled`** — master configuration switch; `false` means all policy changes activate immediately (legacy behaviour).
- **`CONSENT_MANAGER_APPROVER`** — the CM Keycloak role that gates access to the approver inbox and proxy routes.

## Cross-references

- Approval Workflow Engine (AWE) — shared platform service, part of `commons-services`
- Consent Manager — the caller service integrating AWE
- Partner Management service — handles partner identity, keys, and onboarding (explicitly excluded from AWE gating in CM)
- Keycloak — identity provider used for both service tokens and approver JWTs
- SPAR, registry — other AWE callers in the same environment
- `PartnerPolicy` — CM's internal data model for versioned partner data-share policies

## Notes for synthesis

- The document draws a sharp distinction between two meanings of "policy" (CM data-share policy vs. AWE approval policy/`policy_key`); entity and concept pages for CM should preserve this disambiguation to avoid confusion.
- The proxy architecture (CM as the only UI surface for approvers, forwarding JWTs to AWE) is a non-obvious design choice worth surfacing in the entity page rationale section.
- AWE out-of-band setup steps (registering the approval policy, designating approvers, token issuer alignment) are operational requirements not auto-provisioned by CM — worth flagging in deployment/operations context.
- The e2e sanity test behaviour (first widening policy goes `pending`, skipping the signed permit round-trip) is a testability constraint worth noting for integration testing guidance.
