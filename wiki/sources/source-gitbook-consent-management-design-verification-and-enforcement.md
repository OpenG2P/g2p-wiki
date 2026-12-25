---
title: 'Consent Management Design: Verification & Enforcement'
type: source
slug: source-gitbook-consent-management-design-verification-and-enforcement
sources:
  - gitbook/consent-management/design/verification-and-enforcement.md
related: []
tags:
  - consent-management
  - verification
  - enforcement
  - validation-pipeline
  - caller-terms
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 1274608e35020ed6c39a3ae964d3fd4ae32a6e72ef2633f1ebc4c7d3fe4e8be5
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/verification-and-enforcement
---
## Origin

GitBook page at `gitbook/consent-management/design/verification-and-enforcement.md`, part of the Consent Management design section.

## Summary

The Consent Manager (CM) exposes `POST /consent/v1/validate` as the enforcement point for data-sharing decisions: a registry calls it with the partner identity, the calling registry as `data_controller`, and whatever consent material the partner presented. The CM classifies the request into one of four consent types — consent by ID, consent by lookup, consent token (from an Exchange), or partner-signed JWS — and runs the appropriate validation pipeline. For partner-signed consents the pipeline has 14 ordered checks drawing on the partner's scope policy from Partner Management (PM); the first failure returns a typed `reason_code`. A special "caller-terms mode" applies when the caller is a configured presenter (such as the Composite in an Exchange): in this mode the CM applies the caller's own `limits` and reads no policy from PM. Every evaluation writes an immutable decision log entry; permits on partner-signed consents additionally store a consent artefact and a CM-signed receipt. The effective data scopes returned are the intersection of the consent's grant and the policy ceiling, never exceeding it.

## Key claims

- Registries call `POST /consent/v1/validate`, naming themselves as `data_controller`; the CM returns effective data scopes and the registry releases only those fields.
- Four consent types are distinguished by what the request carries: a `consent_id` (CM-held consent), nothing (lookup), a JWS with `typ: consent-token+jwt` or `consent-receipt+jwt` (Exchange consent token), or any other JWS (partner-signed consent).
- The partner-signed consent validation pipeline has 14 ordered checks; the first failure returns a `deny` with a typed `reason_code` and is logged.
- Partner Management provides one active scope policy per partner+registry; the CM caches it per pod. A `404` from PM fails closed (`unknown_partner`); PM unreachable with no cache returns `policy_unavailable`.
- Caller-terms mode activates when the caller is listed in `receipt_presenters` **and** `request_context.purpose` is sent; in this mode the CM applies the request's `limits` instead of reading a scope policy from PM.
- In caller-terms mode the decision records `policy_ref: template:<code>` and no `policy_id` or `policy_version`.
- `jti` replay detection: a `jti` already decided for the same `data_controller` returns the cached decision; a different consent reusing the `jti` returns `replay`.
- Consent lookup at a registry (no consent sent) selects the active consent by (partner, subject, controller) with the latest `valid_until`; it does not find template-derived consents.
- Consent lookup in caller-terms mode (Composite sends nothing) selects the active consent by (partner, subject, purpose).
- Every evaluation writes an immutable decision log entry with `data_controller` and policy reference.
- A permit on a partner-signed consent stores a consent artefact (one per `jti`+`data_controller`) and signs a consent receipt with the CM's `.p12` key.
- Once stored, a partner-signed consent is used like a CM-held consent (by `consent_id` or lookup) until it expires or is revoked.
- Multi-grant consents: each registry gets its own decision, artefact, and receipt; revoking one grant leaves the others in force.
- Revocation is effective immediately on the next `/validate` call; enforcement points that cache decisions should poll consent status.
- The CM treats data scope IDs (`<controller>.<name>`) as opaque strings; each registry defines its own scope catalogue.
- Evaluation is deterministic: the same consent, policy version, and request context always produce the same decision.

## Terminology introduced

- **`data_controller`** — the identifier of the calling registry, sent by the registry to `/validate` to name itself as the data controller.
- **consent token** — a JWS with header `typ: consent-token+jwt` (or legacy `consent-receipt+jwt`), issued by an Exchange CM and presented by its Composite.
- **partner-signed consent (`consent_jws`)** — a consent the partner collected and signed itself, presented as an arbitrary JWS.
- **caller-terms mode** — validation mode where a configured `receipt_presenters` caller supplies `limits` (scope ceiling, signing algs, subject types, max validity) instead of PM scope policies being read.
- **receipt presenter (`receipt_presenters`)** — a configured caller identity (e.g., `agri-composite`) that is permitted to use caller-terms mode.
- **consent artefact** — the CM's stored copy of a verified partner-signed consent or consent token, one record per (`jti`, `data_controller`).
- **consent receipt** — a CM-signed record returned on a permit, verifiable against the CM's JWKS.
- **decision log** — the immutable per-evaluation log entry written on every `/validate` call, permit or deny.
- **effective data scopes** — the intersection of the consent grant's scopes and the policy ceiling (or `requested_scopes` in caller-terms mode); the value returned to the registry.
- **scope policy** — per-partner, per-registry policy in Partner Management controlling allowed scopes, purposes, subject ID types, signing algorithms, and validity duration.
- **`policy_ref`** — recorded on every decision; `data_controller:<registry>` for normal mode, `template:<code>` for caller-terms mode.
- **consent template** — a template from which subject-facing consents are instantiated; template-derived consents carry the template code as a label and are not found by direct registry lookup.

## Cross-references

- Consent Manager (the service exposing `/validate`)
- Registry integration (how registries call `/validate` and apply returned scopes)
- Partner Management (source of scope policies per partner+registry)
- Verification API (request/response schema for `/validate`)
- Exchange (issues consent tokens; its Composite uses caller-terms mode)
- Composite (AgriStack Composite is the canonical `receipt_presenters` caller)
- Partner Consent Portal (UI that shows CM-held consents; does not list partner-signed consent artefacts)
- Data Scopes (Registry design; defines the scope catalogue each registry publishes)
- Open Agri Stack data-sharing policies (broader architectural context for the Exchange/Composite pattern)

## Notes for synthesis

- The 14-step validation pipeline is fully specified in the source with reason codes; synthesis passes for the Consent Manager entity page should characterise the pipeline rather than replicate the full table, pointing here for detail.
- Caller-terms mode is the architectural bridge that allows Exchange-pattern deployments without each department's CM holding partner policies; this design decision is worth capturing in the CM entity's Rationale section.
- The distinction between consent tokens and partner-signed consents maps to trust origin: tokens carry an Exchange CM's trust, partner-signed consents carry only the partner's signature — a meaningful assurance difference the entity page should name.
- The `jti` replay detection effectively caches partner-signed consents across calls; combined with the artefact store, a partner-signed consent becomes a first-class CM-held consent after first validation. This state transition is worth flagging in the entity's State and lifecycle section.
- The Partner Consent Portal's non-listing of partner-signed consents (only the Access Log shows their use) is a UI/auditability distinction not obvious from the API alone.
