---
title: Consent Management — GitBook README
type: source
slug: source-gitbook-consent-management-readme
sources:
  - gitbook/consent-management/README.md
related: []
tags:
  - consent
  - data-sharing
  - pdp
  - pep
  - registry
  - partner-management
  - audit
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2c8da5a9aab50ebc1f9a686d31755cfcc07e23bd8827fbf8cf171d17b4620fd5
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management'
---
## Origin

GitBook documentation page at `gitbook/consent-management/README.md`, the top-level overview of the OpenG2P Consent Management microservice.

## Summary

The Consent Management microservice (CM) is a purpose-built Policy Decision Point (PDP) that governs all outbound data sharing from the OpenG2P registry. The registry and other data-holding services act as Policy Enforcement Points (PEPs): they delegate every consent decision to the CM, which evaluates partner identity, data-share policy, consent validity, and cryptographic proof before returning the effective set of fields that may be released. The CM does not own partner identity or signing keys — those live in Partner Management — but it owns the policy binding, the PDP decision, and the signed receipts. Policy-widening changes are gated by the Approval Workflow Engine (AWE). The CM follows the platform's 4-API audience pattern (staff, partner, beneficiary) and is designed around international standards including Kantara/ISO 27560, GDPR, and DEPA/Account-Aggregator.

## Key claims

- The registry never interprets consent itself; it delegates every consent decision to the Consent Manager.
- No outbound data is shared from the registry without a positive authorization decision from the CM.
- Partner identity and signing keys are owned by Partner Management (PM); the CM holds only a thin policy binding per partner and fetches the partner's public key from PM at verification time by `partner_mgmt_id` + `kid`.
- The CM owns the data-share policy, the PDP decision, and signed receipts; receipts are signed with the CM's own `.p12` key and published at `/.well-known/jwks.json`.
- A policy-widening change (granting more than the current active policy) sits `pending` until the Approval Workflow Engine (AWE) returns an approved outcome, then becomes `active`.
- The CM supports two modes: **Verify & Enforce** (primary — partner-signed consent object embedded in a registry API call) and **Originate** (secondary — CM-originated consent request with OIDC subject authentication).
- In Verify & Enforce mode, the CM: verifies the consent object's signature against PM-fetched public key, evaluates against the partner's data-share policy, checks for revocation/expiry, and returns the effective field set (`consent scope ∩ partner policy`).
- The CM returns the intersection of consented fields and policy-allowed fields — never more (data minimisation).
- Every decision and state transition is logged immutably (append-only audit).
- The partner-facing API (`/validate`) does not use Keycloak — trust is established via the partner-signed object plus `jti` replay guard over mTLS.
- Source code is at `https://github.com/OpenG2P/consent-manager`.

## Terminology introduced

- **Consent Manager (CM)** — the OpenG2P microservice that acts as the Policy Decision Point for all outbound data sharing.
- **Policy Decision Point (PDP)** — the role the CM plays: the authority that evaluates and decides on consent requests.
- **Policy Enforcement Point (PEP)** — the role data-holding services (e.g., the registry) play: they ask the CM and enforce its decision.
- **Partner binding** — the CM's per-partner record holding the versioned data-share policy (allowed fields, purposes, validity ceiling, fetch semantics).
- **Data-share policy** — the versioned, partner-bound policy specifying which fields may be shared, for which purposes, and for how long; widening requires AWE approval.
- **Consent object** — a partner-signed artefact embedded in a data request that encodes the subject's consent; verified by the CM.
- **Consent receipt** — a CM-signed artefact and immutable decision log persisted after each authorization decision; self-verifiable via the CM's JWKS endpoint.
- **jti replay guard** — mechanism to prevent replay attacks on the partner API using the JWT ID (`jti`) claim.
- **Verify & Enforce mode** — primary CM operating mode where the partner provides a pre-signed consent object and the CM validates it.
- **Originate mode** — secondary CM operating mode where the CM creates the consent request and the subject authenticates via OIDC.
- **4-API audience pattern** — the platform convention of splitting APIs by audience: staff, partner, and beneficiary (referenced here as the CM's API split).

## Cross-references

- Partner Management — owns partner identity and signing keys; CM fetches partner public keys from it by `partner_mgmt_id` + `kid`.
- Approval Workflow Engine (AWE) — gates policy-widening changes; a pending binding becomes active only after AWE approval.
- OpenG2P Social Registry / registry — acts as a PEP, forwarding consent objects to the CM and releasing only CM-permitted fields.
- Keycloak — used for staff and beneficiary API authentication; notably absent from the partner-facing PDP API.
- Kantara / ISO 27560 — consent receipt standard the CM aligns with.
- GDPR — data-subject rights framework the design references.
- DEPA / Account-Aggregator — artefact model the CM's consent object design draws from.
- DCI + OAuth2/OIDC — interoperability standards referenced in design principles.

## Notes for synthesis

- The CM is a distinct microservice with its own repository (`OpenG2P/consent-manager`); it warrants its own entity page separate from the registry.
- The design/README.md and api/README.md sub-pages referenced via `content-ref` blocks contain further detail not present here — those should be ingested separately to fill out the entity page.
- The distinction between the CM's own `.p12` signing key (for receipts) and the partner's signing key (fetched from PM) is architecturally significant and should be preserved in any entity page — the CM is "not a PM partner" but does publish its own JWKS.
- The `jti` replay guard on the partner API (no Keycloak) is a non-obvious security design choice worth capturing explicitly in an entity page under Rationale or Public surface.
