---
title: 'G2P Bridge Deployment: Onboarding Partners'
type: source
slug: source-gitbook-g2p-bridge-deployment-onboarding-partners
sources:
  - gitbook/g2p-bridge/deployment/onboarding-partners.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - partner-manager
  - jws
  - signature-verification
  - deployment
  - onboarding
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8f127f1816b76d6b2c0f1298d4a3fed4343f8d006f58c16a1f47bd1f2acb0faa
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/deployment/onboarding-partners
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/onboarding-partners.md`, part of the G2P Bridge deployment guide covering operational steps for partner registration.

## Summary

The G2P Bridge verifies a detached JWS signature on every inbound partner request and signs its own outbound requests to SPAR. Neither the Bridge nor SPAR store partner public keys directly — keys are held exclusively in the Partner Manager (PM) service, which the Bridge fetches at runtime. "Onboarding a partner" therefore means registering that partner and its public key in Partner Manager via a two-step request/approve API flow. The partner ID registered in PM must follow the pattern `PARTNER_<MNEMONIC>` exactly matching the `sender_app_mnemonic` the partner embeds in its request envelope, or signature verification will fail. The Bridge itself must also be registered in PM as `PARTNER_G2P_BRIDGE` so SPAR can verify Bridge-signed resolve requests. Key rotation and partner revocation are handled entirely in PM with no Bridge redeploy required.

## Key claims

- The Bridge does not store partner public keys; it fetches them live from Partner Manager at `GET /keys/PARTNER_<MNEMONIC>` with a short cache TTL.
- PM partner IDs must be of the form `PARTNER_<MNEMONIC>` where `<MNEMONIC>` is the upper-cased `sender_app_mnemonic` from the request envelope; a mismatch produces a `rjct.jwt.invalid` error.
- The JWS header `kid` must match a `kid` registered for that partner in PM.
- Registering an inbound partner is a two-step flow in PM: `POST /partners/requests/onboarding` followed by `POST /partners/requests/<request_id>/approve`; both require a Keycloak staff-realm token with the `partner_manager` role.
- Inbound JWS verification is controlled by the Helm value `global.g2pBridgeSignatureValidationEnabled` (default `true`); partners must be onboarded before this flag is enabled.
- The Bridge registers itself with SPAR under mnemonic `g2p_bridge` (`PARTNER_G2P_BRIDGE`) using the same request/approve flow, with its public cert from the partner signing key setup.
- The trial/bundled install uses a `pm-seed` Kubernetes Job to auto-onboard `PARTNER_G2P_BRIDGE`, `PARTNER_TEST_SANITY`, and `PARTNER_TRAINING` using committed test certs; it authenticates via the `commons-services-staff-portal` Keycloak client which must hold the `partner_manager` role.
- Key rotation uses `POST /partners/requests/key-update` with a `revoke_kids` list; multiple active kids per partner are supported simultaneously.
- Partner disablement uses `POST /partners/{partner_id}/disable`; PM then serves no keys and the partner's signatures immediately stop verifying (within the cache TTL).
- Verification is signature-validity only — there is no CA or trust-root chain check.

## Terminology introduced

- **Detached JWS** — the signature format the Bridge and SPAR use to authenticate partner requests; the payload is not embedded in the token.
- **`sender_app_mnemonic`** — the caller identifier embedded in the request envelope; upper-cased and prefixed with `PARTNER_` to form the PM key lookup ID.
- **`kid`** — the key identifier in the JWS header; must match a registered `kid` in PM for the given partner.
- **`pm-seed` Job** — a Helm-chart-bundled Kubernetes Job that auto-onboards trial partners in Partner Manager on install/upgrade.
- **`PARTNER_G2P_BRIDGE`** — the PM partner ID under which the Bridge registers its own public key so SPAR can verify Bridge-signed requests.
- **`global.g2pBridgeSignatureValidationEnabled`** — Helm value that enables/disables inbound JWS verification on the Bridge.
- **`global.g2pBridgeSigningKeyKid`** — Helm value specifying the `kid` the Bridge uses when signing outbound requests.

## Cross-references

- Partner Manager (PM) — the service that stores and serves all partner public keys; central to the onboarding process.
- G2P Bridge Partner API — the inbound API whose requests require verified JWS signatures.
- SPAR — reads Partner Manager to verify Bridge-signed resolve requests; both SPAR and Bridge share the same PM instance.
- PyJWTCryptoHelper — the crypto engine used for JWS signing and verification (referenced for wire-format detail).
- Keycloak — provides staff-realm tokens required to call PM admin APIs; the `partner_manager` role gates onboarding actions.
- G2P Bridge partner signing key setup — the preceding deployment step that generates the Bridge's keypair (referenced as `partner-signing-key.md`).

## Notes for synthesis

- The source explicitly separates the conceptual design (sequence diagrams, wire format) into a different page (`partner-apis.md`) and restricts this page to operational steps only — synthesis of the Bridge entity page should draw on both.
- The cache TTL for PM key lookups is mentioned but not quantified; this is a gap for operators tuning revocation latency.
- The `pm-seed` Job authentication dependency on a `<release>-staff-portal` Keycloak client holding the `partner_manager` role is a non-obvious install prerequisite that could cause silent failures if the role is missing.
