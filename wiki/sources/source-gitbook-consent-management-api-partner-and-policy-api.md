---
title: 'Consent Management: Partner & Policy API'
type: source
slug: source-gitbook-consent-management-api-partner-and-policy-api
sources:
  - gitbook/consent-management/api/partner-and-policy-api.md
related:
  - concept-consent-management
  - entity-awe
  - entity-partner-management
tags:
  - consent-management
  - partner
  - policy
  - awe
  - staff-api
  - keycloak
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: ce541cbf7ed51ca819afe76a79697b9d403e1a7c7cb036ce0adf366bf742a40c
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/api/partner-and-policy-api
---
## Origin

GitBook page at `gitbook/consent-management/api/partner-and-policy-api.md`, part of the Consent Management API documentation set.

## Summary

This document describes the staff-facing API surface for onboarding and governing partner bindings within the Consent Management (CM) system. A CM partner is a binding that references a Partner Management (PM) record and layers a versioned CM policy on top; signing keys remain in PM. Policy changes that widen the permitted scope are routed through an Approval Workflow Engine (AWE) before taking effect, while non-widening changes become active immediately. The API also proxies AWE so approvers can act on pending policy decisions through the staff portal, and exposes a decision audit log. Auth is Keycloak bearer token against the staff realm, with distinct `CONSENT_MANAGER_ADMIN` and `CONSENT_MANAGER_APPROVER` roles; AWE decision webhooks use HMAC-only signing with no bearer token.

## Key claims

- A CM partner is a **binding** that references a Partner Management record via `partner_mgmt_id` (or falls back to `audience`) and adds a CM-level policy on top; it does not own signing keys.
- Partner bindings carry a `status` of `active` or `suspended`; suspending a partner causes all its consent objects to fail with `unknown_partner`.
- Policy is versioned; a `PUT /partners/{partner_id}/policy` upserts the policy — a widening change (adding scopes, purposes, longer validity, etc.) produces a `pending` version tied to an AWE approval request, while a non-widening change goes `active` immediately.
- Policy lifecycle statuses are: `pending`, `active`, `superseded`, `rejected`.
- Policy validity durations are expressed as ISO-8601 duration strings (e.g. `P1Y`, `P30D`).
- The AWE approver proxy endpoints (`/awe/tasks`, `/awe/tasks/{task_id}/claim`, `/awe/tasks/{task_id}/decision`) require the `CONSENT_MANAGER_APPROVER` role, distinct from the `CONSENT_MANAGER_ADMIN` role used for partner/policy management.
- AWE calls back to `POST /awe/webhooks/decision` with HMAC-signed bodies (no bearer token); on approval the pending policy version flips to `active`, on rejection it becomes `rejected`.
- `GET /decisions` exposes the CM decision audit log, capturing consent permit/deny decisions with the policy version that was evaluated.
- Base path for all endpoints is `/consent/v1`.

## Terminology introduced

- **Partner binding** — a CM record that links to a Partner Management record and attaches a versioned CM policy; distinct from the underlying PM partner entity.
- **Policy widening** — any policy change that expands what a partner may be granted (adding scopes, purposes, subject ID types, longer validity, etc.); triggers AWE approval flow.
- **AWE (Approval Workflow Engine)** — shared service for multi-step approval routing; CM proxies it for policy widenings.
- **`CONSENT_MANAGER_ADMIN`** — Keycloak role required for partner binding and policy management operations.
- **`CONSENT_MANAGER_APPROVER`** — Keycloak role required to claim and decide on AWE approval tasks via the CM proxy.
- **`unknown_partner`** — error/reason code returned when a consent object references a suspended partner.
- **`fetch_type`** — policy field controlling how data fetches are permitted (e.g. `oneshot`).
- **`data_life`** — ISO-8601 duration field in policy governing how long fetched data may be retained by the partner.

## Cross-references

- Partner Management (PM) — the external system that owns signing keys and primary partner records; CM partner bindings reference PM via `partner_mgmt_id`.
- Approval Workflow Engine (AWE) — shared approval service proxied by the CM staff API for policy widening decisions.
- Consent Management design document: Partner onboarding & policy (`consent-management/design/partner-onboarding-and-policy.md`).
- Consent Management API conventions and error/decision model (`consent-management/api/README.md`).
- Keycloak (staff realm) — identity provider for staff API authentication.

## Notes for synthesis

- The relationship between CM partner bindings and PM partner records is a foreign-key-style reference (`partner_mgmt_id`), but the two systems are independently deployable; the nature of that coupling (sync, async, validation-at-write vs. at-use) is not specified here and warrants a cross-reference to PM entity documentation.
- The exact definition of "widening" is critical for understanding when AWE is triggered but is only described by example here; the design document (`partner-onboarding-and-policy.md`) likely has the authoritative definition.
- `org_name` is noted as no longer existing (replaced by `name`); this is a deprecation signal worth flagging if any other source or entity page still references `org_name`.
- The HMAC webhook mechanism for `POST /awe/webhooks/decision` is referenced but the key management and verification details are deferred to an AWE integration design document not yet ingested.
