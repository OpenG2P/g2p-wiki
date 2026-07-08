---
title: Consent Management — Overview
type: source
slug: source-gitbook-consent-management-readme
sources:
  - gitbook/consent-management/README.md
related:
  - concept-consent-management
  - entity-awe
  - entity-partner-management
tags:
  - consent
  - data-sharing
  - policy
  - cryptography
  - registry
  - microservice
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 60daee49fd28d595917b0e2effa038fb7d4438169c7f5be9f1929ceb4432c6e0
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management'
---
## Origin

GitBook documentation page at `gitbook/consent-management/README.md` — the top-level overview of the OpenG2P Consent Management microservice.

## Summary

OpenG2P includes a dedicated Consent Management microservice (CM) that acts as the system's Policy Decision Point (PDP) for all outbound data sharing from the registry. No data leaves the registry without a positive authorization decision from the CM; the registry is a Policy Enforcement Point (PEP) that merely enforces the CM's decisions. The CM owns the data-share policy, PDP decision logic, and signed receipts, while Partner Management owns partner identity and signing keys, and the Approval Workflow Engine gates any policy-widening changes. The CM operates in two modes: a primary Verify & Enforce mode where partners embed signed consent objects in requests, and a secondary Originate mode for first-party consent collection via OIDC. Consent objects are partner-signed (keys sourced from PM), receipts are CM-signed with its own `.p12` key and published via JWKS, and all decisions are logged immutably.

## Key claims

- The registry never interprets consent itself — it delegates every consent decision to the CM.
- The CM is the system's Policy Decision Point (PDP); the registry and other data-holding services are Policy Enforcement Points (PEPs).
- Partner Management (PM) owns partner identity and signing keys; the CM holds only a thin policy binding per partner and fetches the partner's public key from PM at verification time.
- The CM owns the data-share policy (versioned, with allowed fields, purposes, validity ceiling, fetch semantics), the PDP decision, and signed receipts.
- Policy-widening changes sit `pending` until the Approval Workflow Engine (AWE) returns an approved outcome, then become `active`.
- The CM follows the platform's 4-API audience pattern: staff, partner, and beneficiary audiences; the partner PDP endpoint (`/validate`) uses no Keycloak — trust is the partner-signed object plus `jti` replay guard over mTLS.
- The PDP decision returns the intersection of consented scope and active partner policy — never more than policy allows.
- Every decision and state transition is logged immutably (append-only audit).
- Receipts are CM-signed with the CM's own `.p12` key and published at `/.well-known/jwks.json` (self-verifying; the CM is not a PM partner).
- The CM is standards-aligned: Kantara/ISO 27560 consent receipts, GDPR data-subject rights, DEPA/Account-Aggregator artefact model, DCI, and OAuth2/OIDC.

## Terminology introduced

- **Consent Manager (CM)** — the dedicated OpenG2P microservice that acts as the PDP for all outbound data sharing.
- **Policy Decision Point (PDP)** — the role the CM plays; answers "may this data be released?" for every request.
- **Policy Enforcement Point (PEP)** — the role the registry and other data-holding services play; they enforce, not interpret, the CM's decision.
- **Partner binding** — the thin record the CM holds per partner, containing the versioned data-share policy (not the partner's identity or keys).
- **Data-share policy** — versioned policy attached to a partner binding; specifies allowed fields, purposes, validity ceiling, and fetch semantics.
- **Consent receipt** — a signed artefact produced by the CM after a decision; signed with the CM's own `.p12` key and verifiable via JWKS.
- **jti replay guard** — mechanism used at the partner PDP endpoint to prevent replay of previously-used consent objects.
- **Verify & Enforce mode** — primary CM operating mode; the partner embeds a signed consent object in the request and the CM validates and decides.
- **Originate mode** — secondary CM operating mode; the CM creates a consent request and collects subject consent via OIDC.

## Cross-references

- Partner Management — owns partner identity and signing keys; CM fetches public keys from it at verification time.
- Approval Workflow Engine (AWE) — gates policy-widening changes; CM sits `pending` until AWE approves.
- Social Registry / beneficiary registry — acts as the PEP; delegates consent decisions to the CM.
- Keycloak — used for staff and beneficiary audiences; explicitly absent from the partner PDP endpoint.
- MOSIP / OIDC provider — used in Originate mode for subject authentication.

## Notes for synthesis

- The source references two sub-pages (`design/README.md` and `api/README.md`) that likely contain the detailed design and API surface; those should be ingested to complete the entity page for the CM.
- The 4-API audience pattern is mentioned ("staff, partner, beneficiary") but only three audiences are named — the source says "4-API audience pattern" which may imply a fourth audience (possibly internal/system). Worth checking `design/README.md`.
- The relationship between CM and PM is described at a high level but the `partner_mgmt_id` + `kid` fetch mechanism warrants deeper capture when the design sub-pages are ingested.
