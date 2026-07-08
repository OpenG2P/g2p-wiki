---
title: 'Consent Manager: Data Model'
type: source
slug: source-gitbook-consent-management-design-data-model
sources:
  - gitbook/consent-management/design/data-model.md
related:
  - entity-awe
  - entity-openg2p-deployment
  - entity-partner-management
tags:
  - consent-management
  - data-model
  - json-ld
  - kantara
  - iso-27560
  - jws
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: cfa8a547a46dac7e49395c3b79e23fda992364e202966215863dcdcfe93e9203
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/design/data-model'
---
## Origin

GitBook page at `gitbook/consent-management/design/data-model.md`, part of the Consent Manager design documentation.

## Summary

The Consent Manager (CM) operates on two kinds of structures: stored relational entities (partners, policies, artefacts, receipts, logs) and exchanged JSON-LD documents (consent objects, ID tokens, artefacts, receipts). All status transitions are append-only — prior timestamps are never overwritten and the decision log is immutable. The CM does not store partner signing keys locally; it fetches them at verification time from the Partner Management (PM) service. Consent can never grant more than the policy allows, and the effective data scopes are computed as the intersection of the subject's requested scopes and the partner's policy at decision time. The CM signs consent receipts with its own `.p12` key and publishes its public keys at `GET /.well-known/jwks.json`, making receipts self-verifiable without PM.

## Key claims

- The CM's `Partner` record is a thin policy binding mapping a PM partner to a CM authorization context; partner identity and signing keys live in PM, not the CM.
- At verification time the CM fetches the partner's public key (PEM) from PM using `partner_mgmt_id` + the JWS `kid`; there is no local `PartnerKey` table and no `jwks_url` polling.
- `PartnerPolicy` is versioned; the hot path evaluates only the `active` version, and a widening change must sit `pending` until approved via the Approval Workflow Engine before becoming `active`.
- `ConsentArtefact.effective_data_scopes` = `data_scopes ∩ policy.allowed_data_scopes` at issue time — data minimisation is enforced at the point of decision.
- The `AuthContext` record stores only the SHA-256 hash of the ID token (`id_token_hash`), never the raw token itself.
- `ConsentReceipt` is Kantara/ISO-27560-aligned, signed with the CM's own `.p12` key, and is self-verifiable via `GET /.well-known/jwks.json` without involving PM.
- The `DecisionLog` is immutable; every decision records the policy version evaluated.
- The primary consent flow is partner-embedded: the partner signs a JWS consent object and embeds it in the registry request; the origination flow (CM-collected) is the alternative.
- `ConsentArtefact.source` distinguishes `embedded` (partner-signed) from `originated` (CM-collected) consents.
- The consent object wire form is a compact JWS (RFC 7515); `jti` + `issued_at` provide replay protection; there is no inline `signature` field — the JWS wrapper carries it.
- Supported receipt signing algorithms: `EdDSA` (ed25519), `ES256`, `RS256`.

## Terminology introduced

- **ConsentArtefact** — the CM's canonical stored decision document for a consent grant, keyed by `consent_id`.
- **ConsentReceipt** — Kantara/ISO-27560-aligned signed proof of consent, issued alongside the artefact and self-verifiable via the CM's JWKS endpoint.
- **AuthContext** — the CM's record of a completed subject authentication event (origination flow), storing only the ID token hash.
- **PartnerPolicy** — the versioned data-share contract under which a partner is onboarded; bounds what consent may grant.
- **DecisionLog** — immutable append-only record of every consent evaluation, including the policy version used.
- **RevocationRecord** — record of a consent revocation, noting whether it was originated by subject, controller, or partner.
- **ConsentRequest** — an origination-flow request representing a subject's in-progress consent decision.
- **effective_data_scopes** — the policy-intersection result: scopes the CM will actually honour, as opposed to those the subject or partner requested.
- **embedded consent** — the primary flow in which the partner signs and embeds the consent object in the registry request.
- **originated consent** — the alternative flow in which the CM collects consent directly from the subject.
- **fetch_type** — `oneshot` or `periodic` (DEPA-style), governing how many times a partner may fetch data under a consent.
- **widening change** — a policy update that expands what a partner may access, requiring Approval Workflow Engine approval before activation.

## Cross-references

- Partner Management (PM) service — owns partner identity and signing keys; CM fetches keys from PM at verification time.
- Approval Workflow Engine (AWE) — gates widening policy changes; the `PartnerPolicy` record carries the `awe_request_id` for such changes.
- Consent Manager API (subject, partner, consent lifecycle, verification APIs) — the surface through which artefacts and receipts are issued and queried.
- Keycloak / IdP — issues ID tokens consumed by the origination flow.
- OpenG2P registry — the data controller and the consumer of CM verification decisions.

## Notes for synthesis

- The entity page for Consent Manager should highlight the append-only status transition design as a key architectural invariant, not just an implementation detail.
- The distinction between `data_scopes` (requested) and `effective_data_scopes` (policy-intersected) is a critical data-minimisation mechanism that the entity page should carry explicitly.
- The CM's self-signing posture (own `.p12`, own JWKS endpoint, not a PM partner) is architecturally significant — it decouples receipt verification from PM availability.
- The source does not specify the database technology or ORM used; synthesis should flag this as unknown if it matters for deployment guidance.
- JSON-LD `@context` URLs (e.g. `https://openg2p.org/contexts/consent_artefact.jsonld`) are cited but their published schemas are not shown in this source; it is unclear whether they are live.
