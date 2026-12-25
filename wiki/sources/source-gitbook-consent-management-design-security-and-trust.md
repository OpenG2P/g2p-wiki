---
title: 'Consent Management Design: Security & Trust'
type: source
slug: source-gitbook-consent-management-design-security-and-trust
sources:
  - gitbook/consent-management/design/security-and-trust.md
related: []
tags:
  - consent-management
  - security
  - cryptography
  - trust-model
  - signing
  - replay-protection
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: dc9d36830ad514e5d52134de128dbd480e01c6c14a8eb6faf9c7d7b047f4a2c1
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/security-and-trust
---
## Origin

GitBook page at `gitbook/consent-management/design/security-and-trust.md`, part of the Consent Management design section.

## Summary

This source defines the Consent Manager's (CM) cryptographic trust model and security controls. Three keyholders exist: partners (keys managed in Partner Management), the CM itself (a `.p12` PKCS#12 keystore), and the OIDC Provider. The CM stores only its own private key; partner public keys are always fetched live from PM's key API and never persisted in the CM database. All signatures use asymmetric algorithms (RS256/ES256/EdDSA); symmetric signing is explicitly excluded. Replay protection combines a `jti` claim with a freshness window, and the PDP `/validate` endpoint is never exposed through ingress — it is in-cluster only, protected by Istio mTLS or Kubernetes network policy rather than Keycloak. The source enumerates a threat model covering forged consents, algorithm confusion, PM outage, over-scoped requests, replay, audience mismatch, and tampered artefacts.

## Key claims

- The division of authority is strict: "Is this a known party and what may they receive?" is answered by PM; "Did the subject consent and what is released now?" is answered by the CM.
- Partner public keys are **fetched from PM's key API on each decision** and never stored in the CM database; PM returning `404` causes the CM to fail closed.
- The CM publishes its own public keys at `GET /.well-known/jwks.json` so verifiers can check receipts without involving PM.
- All signing is asymmetric only (RS256/ES256/EdDSA); no symmetric/shared-secret signing is used anywhere in the consent flow.
- Artefacts are serialised as canonical JSON (sorted keys) before hashing to ensure deterministic byte output.
- CM receipts sign the **hash** of the canonical artefact (detached proof), not the artefact itself, binding the receipt to exact content.
- The PDP API (`/validate` and status) uses **no Keycloak**; authentication relies on the partner-signed consent object verified against PM keys and `jti` replay guard, with transport-level security (Istio mTLS / network policy) enforcing in-cluster-only access.
- ID tokens in the origination flow are stored only as `sha256(id_token)`, never in full.
- A `jti` is recorded per data controller (unique on `(jti, data_controller)`), so re-presenting the same consent object to the same registry returns the existing decision rather than creating a duplicate; a different registry named in the same consent's grants receives its own decision.
- Policy intersection caps scope: the CM releases only `consent_scope ∩ policy_scope`.
- Every permit and deny is written to an immutable decision log; each consent has a signed receipt as the authoritative audit record.
- Partner keys are rotated in PM (register new `kid`, retire old); the CM refetches on encountering an unknown `kid`.
- An Exchange consent token already issued lapses within its lifetime (default 5 minutes), limiting the exposure window for revoked consents.
- PM outage is handled by a per-pod cache that serves the last-known keys and policies within a hard TTL; beyond that TTL the CM fails closed (`policy_unavailable`).

## Terminology introduced

- **Algorithm guard** — enforcement that the JWS `alg` header must match what PM registered for the `kid` and be in the policy's `allowed_signing_algs`; stops algorithm-confusion and downgrade attacks.
- **Canonical JSON** — JSON serialised with sorted keys before hashing, ensuring deterministic bytes for signature verification.
- **Detached proof** — a receipt that signs the hash of the artefact rather than the artefact inline, binding the receipt to exact content.
- **Freshness window** — configurable time window checked against `issued_at`; consent objects outside it are rejected with reason `replay`.
- **`jti`** — JWT ID claim; recorded per data controller to enable replay detection without duplicating decisions.
- **PKCS#12 (`.p12`) keystore** — the file format used to store and mount the CM's private signing key in Kubernetes.
- **`consent_scope ∩ policy_scope`** — the intersection that the CM enforces; a registry may never receive more data than the policy permits, regardless of what the consent claims.
- **`token_validated: false`** — flag recorded on an `AuthContext` when no JWKS URL is configured and an ID token is accepted unverified (development-only mode).
- **`CONSENT_MANAGER_ADMIN`** / **`CONSENT_MANAGER_APPROVER`** — configurable roles checked against the staff realm's JWKS for access to the decision log and assisted-consent verification endpoints respectively.

## Cross-references

- Partner Management (PM) — source of partner public keys and policies; the CM reads from PM's key API and fails closed on `404`.
- Partner Management integration — caching layer between CM and PM for keys and policies.
- Verification & enforcement — validation pipeline where the algorithm guard and signature check sit.
- Consent collection — national-ID authentication path in the Partner Consent Portal, checked separately from the ID-token flow.
- Deployment (signing key / `.p12`) — where the CM's own key rotation is documented.
- openg2p-fastapi-common `CryptoHelper` (`partner-mgmt` backend) — shared library used to verify partner-signed JWS objects.
- DCI sync-search / G2P Bridge — platform contexts where the compact JWS format is also used.
- Istio — mTLS enforcer for the in-cluster-only `/validate` endpoint.
- Keycloak — used for staff and subject APIs but explicitly **not** used on the PDP path.

## Notes for synthesis

- The strict "CM stores no partner keys" claim is load-bearing for the trust model; entity synthesis for the CM should call this out as a deliberate design decision, not an omission.
- The in-cluster-only constraint on `/validate` (never through ingress) is an operational requirement that should surface in the CM's deployment shape section.
- The per-pod PM cache with a hard TTL (fail-closed beyond it) is a resilience/consistency tradeoff worth capturing in the CM's rationale section.
- The threat model table is unusually complete for a design doc; entity synthesis should summarise the shape of the threat model rather than reproducing the table.
- The `token_validated: false` development-only mode is a gap worth flagging — it means un-verified ID tokens can enter the system if the JWKS URL is left unconfigured, which could be a misconfiguration risk in staging environments.
