---
title: 'G2P Bridge Deployment: Partner Signing Key (.p12)'
type: source
slug: source-gitbook-g2p-bridge-deployment-partner-signing-key
sources:
  - gitbook/g2p-bridge/deployment/partner-signing-key.md
related: []
tags:
  - g2p-bridge
  - deployment
  - signing-key
  - pkcs12
  - spar
  - cryptography
  - helm
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 6002ca4855c95437305e3ecd93b7e6d8481b85a44dbebd388ecb0fddca618337
source_urls:
  - 'https://docs.openg2p.org/products/g2p-bridge/deployment/partner-signing-key'
---
## Origin

GitBook documentation page at `gitbook/g2p-bridge/deployment/partner-signing-key.md` — an operational how-to under the G2P Bridge deployment section.

## Summary

This page describes how to supply the G2P Bridge's own outbound signing key — a PKCS#12 (`.p12`) file — during Helm chart installation or upgrade. The Bridge uses this key to sign its resolve requests to SPAR. The chart ships a public demo key for testing only, and any real deployment must replace it using either `inline` mode (base64-encoded key pasted into Helm values) or `existing` mode (a pre-created Kubernetes Secret). The process involves generating an RSA-2048 keypair, feeding the `.p12` to the chart, and separately registering the public certificate with SPAR so that SPAR can verify inbound signed requests from the Bridge.

## Key claims

- The chart's default signing key mode is `demo`, which mounts a bundled **public** `.p12` file (`files/test-partner.p12`); this is explicitly not for production.
- Production deployments must set `global.g2pBridgeSigningKey.mode` to either `inline` or `existing` and set `global.testPartnerEnabled: false`.
- Three supported modes for `g2pBridgeSigningKey.mode`: `demo`, `inline` (base64 of `.p12` + password in values), and `existing` (name of a pre-created Kubernetes Secret).
- The only accepted algorithm for the Bridge and SPAR is RSA-2048 / RS256.
- A helper script `deployment/scripts/generate-signing-keypair.sh` is provided for keypair generation; plain `openssl` commands are also documented.
- Keypair generation produces two files: `g2p-bridge.p12` (private keystore, the secret) and `g2p-bridge.crt` (public certificate, shared with SPAR).
- In `existing` mode, the Kubernetes Secret must hold the `.p12` under key `signing-key.p12` and the password under key `password` (both keys are configurable via chart values).
- The signing key ID (`kid`) Helm value `global.g2pBridgeSigningKeyKid` is optional; it defaults to the certificate's SHA-256 thumbprint.
- Inbound signature validation is controlled by `global.g2pBridgeSignatureValidationEnabled` (on by default); outbound signing to SPAR is controlled by `global.g2pBridgeSparSignRequestsEnabled` (on by default).
- Switching from `demo` to a real key requires a `helm upgrade` plus re-registration of the new public cert with SPAR; the worker picks up the new key on restart.
- Registering the Bridge's public certificate with SPAR (as `PARTNER_G2P_BRIDGE`) is a separate step covered in `onboarding-partners.md`.

## Terminology introduced

- **`g2pBridgeSigningKey.mode`** — Helm values field controlling how the Bridge's outbound signing key is sourced; valid values are `demo`, `inline`, `existing`.
- **`inline` mode** — signing key supplied as a base64-encoded `.p12` and password directly in Helm values or the Rancher form.
- **`existing` mode** — signing key supplied by referencing a pre-created Kubernetes Secret by name.
- **`demo` mode** — chart-bundled public test key; ships by default for trials/smoke tests only.
- **`global.testPartnerEnabled`** — Helm flag that must be set to `false` to disable the demo key in production.
- **`global.g2pBridgeSigningKeyKid`** — optional Helm field for the signing key ID (`kid`); defaults to the certificate's SHA-256 thumbprint.
- **`PARTNER_G2P_BRIDGE`** — the identifier under which the Bridge's public cert is registered with SPAR.
- **Partner Signatures group** — Rancher UI grouping for the signing key configuration fields (visible only when Crypto Backend = local).

## Cross-references

- G2P Bridge product and its design specifications (Partner APIs → Authentication section)
- PyJWTCryptoHelper platform service (privacy and security)
- Onboarding Partners deployment page (for SPAR registration and inbound partner trust)
- SPAR (G2P bridge sends signed resolve requests to SPAR)
- Helm / Rancher chart for G2P Bridge deployment
- Kubernetes Secrets management

## Notes for synthesis

- This page covers only the Bridge's **outbound** signing key. Trusting inbound partners and registering the Bridge with SPAR are deferred entirely to `onboarding-partners.md`.
- The cryptographic design rationale (detached JWS, Partner Manager service) is intentionally not described here — this page links to the design spec rather than reproducing it.
- The page does not specify which Helm chart version introduced the three-mode signing key mechanism; synthesis of an entity page for G2P Bridge should note this as a gap if versioning matters.
- The `deployment/scripts/generate-signing-keypair.sh` helper script is referenced but its full path relative to the chart repo is not given; this may be worth clarifying in an entity page.
