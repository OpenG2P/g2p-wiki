---
title: 'Open Agri Stack Administration: Keys'
type: source
slug: source-gitbook-open-agri-stack-administration-keys
sources:
  - gitbook/open-agri-stack/administration/keys.md
related: []
tags:
  - open-agri-stack
  - signing-keys
  - administration
  - security
  - key-rotation
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 487de4b742f3b5ece5195950499a64e5a1c05ad4774de0a6792c9b82cfaf8e68
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/administration/keys
---
## Origin

GitBook page at `gitbook/open-agri-stack/administration/keys.md`, part of the Open Agri Stack administration section covering signing key replacement and rotation.

## Summary

The Open Agri Stack uses three distinct signing keys: the Composite signing key (signs the Composite's calls to registries and answers to partners), the Exchange Consent Manager signing key (signs consent tokens issued for registries), and Partner signing keys (sign partner requests and consents). Trust is distributed dynamically via JWKS URLs — no key material is entered manually into consuming parties; they fetch the current public key on demand. The document provides step-by-step Kubernetes procedures for rotating each key type, including a legacy path for older installs that stored the Composite public key directly in each Partner Management. It also covers emergency revocation procedures for compromised keys.

## Key claims

- The Composite signing key is stored as a Kubernetes Secret named `agri-composite-signing`; if the chart finds this Secret already present at install time it uses it and never generates its own.
- Supported key formats for the Composite signing key are EC P-256, RSA, and Ed25519, supplied as a password-protected `.p12` file.
- Partner Managements cache the Composite's JWKS for up to 5 minutes; rotating the Composite signing key causes up to a 5-minute window where registries may reject the Composite's calls.
- Consent tokens signed by the Exchange CM signing key lapse within their lifetime (stated as 5 minutes), so rotating the Exchange CM signing key requires no active revocation of old tokens.
- For partner key rotation, old and new `kid` values both work simultaneously until the operator explicitly revokes the old `kid` in Partner Management, enabling a zero-downtime cutover.
- Older Agri Stack installs stored the Composite signing key's public key inside each department's Partner Management directly (not via JWKS), so rotation on those installs also requires a key-update request in every Partner Management followed by revocation of the old `kid`.
- Compromising the Exchange CM signing key requires only key rotation; issued tokens self-expire within 5 minutes.
- Compromising a partner signing key requires immediate `kid` revocation in the Exchange's Partner Management, or disabling the partner entirely, before adding the new key.

## Terminology introduced

- **Composite signing key** — the key used by the Agri Stack Composite component to sign its outbound calls to registries and its responses to partners; held as a Kubernetes Secret.
- **Exchange Consent Manager signing key** — the key the Exchange's Consent Manager uses to sign consent tokens distributed to department registries.
- **Partner signing key** — a per-partner key whose public component is held in the Exchange's Partner Management after onboarding; used by partners to sign requests and consents.
- **`kid`** — key identifier included in JWK entries and consent tokens; used to match a token or request to the correct verification key during a rotation window.
- **JWKS URL** — the `.well-known/jwks.json` endpoint from which consuming parties dynamically fetch current public keys; the trust distribution mechanism for Composite and Exchange CM keys.
- **`agri-composite-signing`** — the specific Kubernetes Secret name for the Composite signing key.

## Cross-references

- Composite chart settings (signing key section) — referenced for full configuration options.
- Exchange Commons Services component — where the Exchange CM signing key secret and key ID are configured during rotation.
- Partner Management (per-department) — reads the Composite's JWKS URL; also the target for partner key-update requests.
- Partner Integration Guide (Fetching Farmer Data, Step 2) — partner-side procedure for onboarding and key updates.
- Production deployment guide — referenced for creating the Exchange CM signing key Secret.
- Managing Partners page — referenced for the Disable partner procedure in compromised-key scenarios.

## Notes for synthesis

- The "older install" path for Composite key rotation (direct public key storage in Partner Management rather than JWKS) represents a legacy variant that synthesis passes on the Composite entity should flag; it implies a schema or capability difference between install generations that may affect operator instructions.
- The 5-minute cache/token lifetime figure appears for both JWKS cache time and consent token lifetime — worth verifying whether these are intentionally aligned or coincidentally equal.
- No key escrow, HSM integration, or external secret manager (e.g., Vault) is mentioned; the `.p12`-in-Kubernetes-Secret approach is the documented production path, which may be notable for security-sensitive deployments.
