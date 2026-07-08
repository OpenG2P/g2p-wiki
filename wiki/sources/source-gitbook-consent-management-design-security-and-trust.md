---
title: 'Consent Management: Security & Trust'
type: source
slug: source-gitbook-consent-management-design-security-and-trust
sources:
  - gitbook/consent-management/design/security-and-trust.md
related:
  - concept-consent-management
  - entity-partner-management
tags:
  - consent-management
  - security
  - cryptography
  - trust-model
  - signing
  - key-management
  - replay-protection
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 051ec1b89b5994f8675fdcd09bf8e2dcbba68bb2a25bd9aa0081ea3b5c27e320
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/design/security-and-trust'
---
## Origin

GitBook page at `gitbook/consent-management/design/security-and-trust.md`, part of the Consent Management design documentation.

## Summary

This page defines the cryptographic trust model and security boundaries of the Consent Manager (CM). Authentication (who the partner is) is delegated entirely to Partner Management (PM), which holds partner signing keys; authorisation (what a partner may receive) lives entirely in the CM via data-share policies. All signatures use asymmetric keys only (RS256/ES256/EdDSA). Partner public keys are never stored in CM — they are fetched from PM on demand and cached per pod, so a PM `404` for an unknown or disabled partner causes the CM to fail closed. The CM signs receipts using its own `.p12`-loaded private key and publishes the public half at `/.well-known/jwks.json`, making receipts independently verifiable without PM. Replay protection uses `jti` uniqueness plus a configurable freshness window.

## Key claims

- The CM is a verifier/PDP, not a PM partner — it is not onboarded in PM and does not store partner public keys.
- Partner public keys are fetched from PM's key API (`GET {pm}/keys/{reference_id}`) and cached per pod; the CM never polls a partner `jwks_url`.
- All signing is asymmetric only (RS256, ES256, or EdDSA); symmetric/shared-secret signing is explicitly not used.
- Algorithm safety is enforced: the declared `alg` in the JWS header must match the algorithm PM registered for that `kid`, and must be in the partner's `allowed_signing_algs`; mismatches are rejected to prevent alg-confusion/downgrade attacks.
- The CM's own signing private key is loaded from a PKCS#12 (`.p12`) keystore mounted from a Kubernetes Secret; the private key never leaves the pod.
- CM receipts sign the hash of the canonical artefact (detached proof), binding the receipt to exact content; any tampering invalidates the signature.
- The partner-facing PDP API (`/validate`) does not use Keycloak; trust is the partner-signed consent object itself, and the Registry↔CM channel is secured by Istio mTLS and/or Kubernetes network policy.
- Replay protection: CM rejects any `jti` already processed within the validity window, and rejects objects whose `issued_at` falls outside a configurable freshness window.
- Re-presenting the same valid consent object is idempotent — the CM returns the existing `consent_id`/`receipt_id` rather than minting duplicates.
- ID tokens in the origination flow: only `sha256(id_token)` is persisted; the raw token is never stored.
- Every permit/deny is written to an immutable DecisionLog; permits also yield a CM-signed receipt (Kantara/ISO-27560). A forwarder to OpenG2P Audit Manager (CloudEvents/Kafka) is planned but not yet required.
- The CM returns only `consent_scope ∩ policy_scope` — field minimisation is enforced at the PDP layer.
- Decisions are bound to a purpose code; a consent for one purpose cannot authorise another (purpose limitation).

## Terminology introduced

- **CryptoHelper / `openg2p-fastapi-common` `CryptoHelper`** — shared library component (`build_crypto_helper`, `partner-mgmt` backend) used for JWS verification across the platform.
- **PDP (Policy Decision Point)** — the CM's role when evaluating whether a partner may receive data fields; distinct from authentication.
- **DecisionLog** — immutable in-house audit record of every permit/deny decision made by the CM.
- **Detached proof** — receipt signing pattern where the receipt signs a hash of the artefact rather than the artefact itself.
- **Freshness window** — configurable time bound within which a consent object's `issued_at` must fall; objects outside it are rejected as `replay`.
- **`allowed_signing_algs`** — per-partner policy field listing the algorithms the CM will accept from that partner's consent objects.

## Cross-references

- Partner Management service — owns partner identity, lifecycle, and partner signing keys
- Consent Manager — owns data-share policy and consent decisions
- Partner Management Integration page (`partner-management-integration.md`) — describes the per-pod key cache and PM key fetch mechanism
- Verification & enforcement page — describes the full JWS verification path
- Registry integration page — describes how the Registry↔CM channel uses mTLS
- OpenG2P Audit Manager — planned CloudEvents/Kafka forwarder for centralised compliance; not yet implemented
- OIDC/IdP — provides ID tokens in the origination flow; keys fetched from its JWKS endpoint
- Kubernetes Secrets — mount point for the CM `.p12` keystore
- Istio mTLS — transport-level security on the Registry↔CM channel

## Notes for synthesis

- The explicit removal of `jwks_url` polling is a notable design decision worth capturing in any entity page for the Consent Manager — it signals a deliberate trust boundary tightening.
- The Audit Manager forwarder is described as **planned**, not implemented; entity pages should not present it as a current capability.
- The idempotency guarantee on re-presented consent objects (same `jti` → same `consent_id`/`receipt_id`) is a non-obvious business rule that belongs in the state/lifecycle section of any CM entity page.
- The threat model table is comprehensive and maps 1:1 to the mitigation mechanisms described in the body; useful cross-check for entity pages on CM verification logic.
- The split of `/validate` (no Keycloak, signature-based) vs admin APIs (Keycloak `CONSENT_MANAGER_ADMIN` role) vs subject APIs (bearer token) vs public endpoints is a key architectural decision that should be captured in the CM entity's public surface section.
