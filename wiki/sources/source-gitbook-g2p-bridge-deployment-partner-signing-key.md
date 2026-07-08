---
title: 'G2P Bridge Deployment: Partner Signing Key (.p12)'
type: source
slug: source-gitbook-g2p-bridge-deployment-partner-signing-key
sources:
  - gitbook/g2p-bridge/deployment/partner-signing-key.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - deployment
  - security
  - signing-key
  - pkcs12
  - spar
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c8dc67a59e66a0bc18d5db059a6371fbad966bbaa4c16313433301d9d4a6ec21
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment/partner-signing-key'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/partner-signing-key.md` — the operational guide for supplying the G2P Bridge's outbound PKCS#12 signing key at install time.

## Summary

The G2P Bridge signs its outbound resolve requests to SPAR using a PKCS#12 (`.p12`) keystore containing an RSA-2048 / RS256 keypair. The Helm chart ships a bundled demo key that is public and must never be used in production. Operators choose one of three modes via `global.g2pBridgeSigningKey.mode`: `demo` (testing only), `inline` (base64-encoded `.p12` and password pasted directly into values), or `existing` (reference to a pre-created Kubernetes Secret). After generating the keypair and feeding the `.p12` to the chart, the operator must also register the Bridge's public certificate with SPAR so that SPAR can verify incoming signed requests. Switching from `demo` to a real key can be done at any time via `helm upgrade` without reinstalling.

## Key claims

- The chart's default mode is `demo`, which mounts a publicly known test `.p12`; `global.testPartnerEnabled` must be set to `false` for any real deployment.
- The only accepted algorithm is RSA-2048 / RS256; the helper script `deployment/scripts/generate-signing-keypair.sh` automates keypair generation.
- `inline` mode requires the `.p12` base64-encoded and its password provided in chart values; the chart builds the Kubernetes Secret from those values.
- `existing` mode requires a pre-created Kubernetes Secret holding `signing-key.p12` and `password` keys (key names are configurable); the chart mounts the Secret without creating any key material.
- The public certificate (`g2p-bridge.crt`) is not secret and must be onboarded with SPAR as `PARTNER_G2P_BRIDGE` before signed resolve calls will be accepted.
- `global.g2pBridgeSigningKeyKid` is optional; if left empty the kid defaults to the certificate's SHA-256 thumbprint.
- Two related toggles exist: `global.g2pBridgeSignatureValidationEnabled` (inbound validation, on by default) and `global.g2pBridgeSparSignRequestsEnabled` (outbound signing, on by default).

## Terminology introduced

- **`g2pBridgeSigningKey.mode`** — Helm value controlling the source of the Bridge's signing key (`demo`, `inline`, or `existing`).
- **`inline` mode** — chart mode where the `.p12` and password are supplied directly as base64 values in values.yaml or the Rancher form.
- **`existing` mode** — chart mode where the chart references a caller-managed Kubernetes Secret rather than creating one.
- **`testPartnerEnabled`** — Helm flag (`global.testPartnerEnabled`) that must be `false` to disable the bundled demo key in production.
- **`g2pBridgeSigningKeyKid`** — optional Helm value for the key ID (`kid`) header; defaults to the certificate's SHA-256 thumbprint.

## Cross-references

- G2P Bridge design: Partner APIs → Authentication (detached JWS, signature verification via Partner Manager service)
- PyJWTCryptoHelper (platform service handling JWT/JWS crypto operations)
- Onboarding Partners page (registering the Bridge's public cert with SPAR as `PARTNER_G2P_BRIDGE`)
- SPAR (the recipient of signed resolve requests from the Bridge)
- Partner Manager service (serves partner public keys used for inbound signature verification)

## Notes for synthesis

- The page explicitly cross-references two other GitBook sources (`partner-apis.md#authentication` and `pyjwtcryptohelper.md`) for the design rationale behind detached JWS; the entity page for G2P Bridge should link to those sources for the "why" rather than duplicating it here.
- The three-mode key supply pattern (`demo` / `inline` / `existing`) is a recurring deployment pattern in OpenG2P Helm charts and may be worth capturing as a concept page.
- The warning that `demo` mode uses a publicly known key is a production safety concern worth surfacing prominently in any entity or deployment playbook page.
