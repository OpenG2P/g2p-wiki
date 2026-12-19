---
title: Phase 1 — Paper Credential (VC Issuance)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-phase-1-paper-credential
sources:
  - gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md
related: []
tags:
  - vc-issuance
  - paper-credential
  - eSignet
  - certify
  - registry-platform
  - agent-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 677286d586722b3cf00f8e850d989c5bddf6c9e951d196168269834f18f2bb37
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/phase-1-paper-credential
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md`, documenting the Phase 1 agent-assisted paper credential issuance flow for the OpenG2P Registry Platform.

## Summary

Phase 1 defines the lowest-common-denominator VC issuance path: a citizen who owns no device receives a printed credential with an offline-verifiable QR code (MOSIP claim-169 / COSE/CWT format), issued by a field agent at a counter. Issuance is always gated by the beneficiary authenticating digitally through eSignet (biometric or OTP); the Agent Portal API resolves the citizen in the Registry, drives the eSignet authentication, pushes claims into Inji Certify, and renders a PDF. Wallets, Mimoto, and OpenID4VCI redirect flows are explicitly out of scope for this phase. The credential produces two independently signed documents: a JSON-LD VC (Ed25519) and an embedded compact claim-169 QR (COSE/CWT ES256), where the QR signature is the only one verified offline. The Agent Portal API is part of the Registry Platform and is off by default; individual registry manifestations (e.g., Farmer Registry) enable and configure it with a VC view, credential template, card SVG, and issuer DID.

## Key claims

- Issuance requires the beneficiary to have a `foundational_id` in the Registry; records ingested without one cannot be issued a credential.
- Only records with `record_status == ACTIVE` may be issued a credential.
- eSignet authenticates the beneficiary; the Registry's `registrant-auth/callback` checks that the subject returned by eSignet matches the `foundational_id` of the record being issued — without this binding, an agent could pair one person's authentication with another person's record.
- The authorisation window is **5 minutes** from `completed_at` (VC configuration, independent of authentication record expiry elsewhere).
- Claims are **pushed** to Certify by the Agent Portal API via the OpenID4VCI pre-authorized-code grant; Certify never connects to the Registry.
- Certify uses its built-in `PreAuthDataProviderPlugin` — no custom connector is needed for Phase 1.
- The credential template lives in Helm values, not in code or the database; it is base64-encoded and POSTed to Certify by the `credential-config-register` Job on install/upgrade.
- OpenG2P issues **VC Data Model 1.1**, not 2.0; the template must use `issuanceDate` / `expirationDate` and the v1 context URL.
- The compact QR uses MOSIP claim-169 (CBOR/COSE). PixelPass's `CLAIM_169_KEY_MAPPER` is a compiled Kotlin constant (not config-extensible); the registry's functional ID must travel in the `Data` field (key 0).
- Adding `Data issuer` at the top level of `qrSettings` silently corrupts the `Language` field (key 3 collision) — observed on a real issued QR.
- `verify-service` resolves the ES256 signing key from `https://<certify-host>/.well-known/jwks.json`; no key is pre-loaded into the verifier.
- The PDF is rendered server-side by the Agent Portal API using `cairosvg` from a mounted SVG ConfigMap; it is streamed to the agent's browser and never written to pod disk.
- Every issuance is recorded in an event log (record, credential id, authentication, agent, timestamp); the log stores a reference, never a copy of the credential or its claims.
- A registry manifestation must supply a VC view (flattening joins, filtering to issuable columns, keying on `internal_record_id`); the Agent Portal API uses the view, not the underlying tables, so it remains manifestation-agnostic.
- With `claim_columns` set in the VC definition, only listed columns become claims; a column added to the view is not issued unless explicitly listed.
- camelCase column aliases in the VC view must be double-quoted in Postgres or they fold to lowercase and break template variable matching.
- If a Certify template variable has no matching column, Certify returns the literal `${...}` in the credential; the Agent Portal API rejects such a credential rather than printing it.
- Certify signs with an embedded keymanager backed by a `.p12` keystore (no HSM); the `.p12` must be persisted, backed up, and the public key published at a stable URL.
- Photograph in the QR (claim-169 `face`) and revocation/status lists are explicitly deferred to Phase 2.
- Inji Verify is a web portal (webcam or image upload), not a phone app; Inji Wallet is a holder app for the citizen's own credentials.
- An optional wallet handover channel (`agentPortalApi.walletIssuance.enabled`) can run alongside paper at the same counter — it is off in the platform chart and on in the Farmer Registry's.
- Master Data Service is not called at credential issuance runtime; a MDS outage does not block credential issuance.

## Terminology introduced

- **Phase 1 paper credential** — the lowest-common-denominator VC issuance path: printed credential with offline-verifiable QR, no citizen device required for holding; device required only for OTP-based authentication.
- **claim-169 / claim 169** — MOSIP's compact QR identity format; CBOR-encoded, COSE/CWT-signed, Base45-encoded.
- **CLAIM_169_KEY_MAPPER** — compiled Kotlin constant in `pixelpass-jar-0.8.0` mapping human-readable claim-169 field names to their CBOR integer keys; not extensible via config.
- **`Data` field (claim 169)** — the only viable carrier for a registry's functional ID within claim-169; maps to CBOR key 0.
- **VC view** — a database view the registry manifestation must supply, exposing exactly the columns that may become VC claims, keyed on `internal_record_id`.
- **`claim_columns`** — explicit whitelist of view column names that become credential fields; columns outside the list are not issued.
- **`credential-config-register` Job** — Kubernetes Job that base64-encodes and POSTs VC definitions to Certify on chart install/upgrade.
- **`qr_settings` / `qr_signature_algo`** — Certify `credential_config` columns controlling the claim-169 QR template and signing algorithm.
- **pixel-pass / pixelpass** — library used by Certify to encode and sign the compact QR payload.
- **PreAuthDataProviderPlugin** — Certify's built-in plugin that uses pushed claims as the credential subject, requiring no Registry access from Certify.
- **pre-authorized-code grant** — the OpenID4VCI grant variant used for server-to-server (machine-to-machine) claim push to Certify.
- **`qr_data_label`** — per-manifestation label for the `Data` field on the verification screen (e.g., "Farmer ID"); defaults to "ID".
- **VC Data Model 1.1** — the W3C VC version OpenG2P currently issues (context `https://www.w3.org/2018/credentials/v1`, properties `issuanceDate` / `expirationDate`).
- **`registrant-auth/callback`** — the Registry staff API endpoint that receives the eSignet redirect and binds the returned subject to the record's `foundational_id`.
- **agent realm** — the Keycloak realm for field/kiosk operators; distinct from the staff realm, different portal, different API.
- **`reprint_of`** — optional parameter on the issue API to link a re-issuance to the previous issuance in the event log.

## Cross-references

- Inji Certify — VC issuance and signing component; uses embedded keymanager with PKCS12 keystore
- Inji Verify — web portal for QR verification (webcam or image upload); verify-service component resolves ES256 key from Certify JWKS
- Inji Wallet — citizen holder app (explicitly not the verifier)
- eSignet — beneficiary authentication (biometric or OTP); separate from agent authentication
- Keycloak — agent authentication (agent realm); staff authentication handled separately
- OpenG2P Registry — source of claim data; Agent Portal API reads via VC view
- Agent Portal API — issuance backend, part of Registry Platform
- Registry Platform — owns the Agent Portal API service and chart; individual manifestations configure it
- Farmer Registry — reference manifestation that enables the Agent Portal API
- Master Data Service (MDS) — involved at seed time and reporting, not at issuance runtime
- Commons Services — installs verify-service (Inji Verify) by default
- PixelPass — library for claim-169 QR encoding; `pixelpass-jar-0.8.0`
- Phase 1.5 Wallet Handover — optional wallet delivery channel alongside paper
- Phase 2 Device Wallet — deferred phase covering photograph in QR
- Signatures, Keys and the QR — companion page explaining two-signature architecture
- Registry Data Connector — Certify's pull connector used in wallet flows (not Phase 1)
- Agent Portal (product page) — documents the agent realm, portal UX, and authentication model

## Notes for synthesis

- The `CLAIM_169_KEY_MAPPER` being a compiled Kotlin constant (not a config file) is a significant constraint: any entity page for the VC issuance subsystem should flag this as a hard extensibility limit, not a configuration gap.
- The key collision bug (`Data issuer` at top level → corrupts Language field, key 3) was observed on a real issued QR — this is an operational finding worth carrying as a known pitfall in any entity or playbook page covering credential configuration.
- The Agent Portal API is "off by default" in the platform chart and "on" in the Farmer Registry chart — this per-manifestation toggle pattern is worth capturing in entity pages for both the Registry Platform and the Farmer Registry.
- The two-signature architecture (Ed25519 JSON-LD + ES256 COSE/CWT QR) means that any entity page must distinguish which key is used for which verification path; synthesis should not conflate the two.
- VC Data Model 1.1 vs 2.0 is a template-level decision; entity and concept pages should note that upgrading is a template + Job re-run, not a code change, but requires verifier compatibility checks first.
- The `cairosvg`-based PDF rendering with a ConfigMap-mounted SVG is an operational detail relevant to deployment entity pages; card redesign does not require a code rebuild.
- The source is detailed and internally consistent; confidence is high. No contradictions detected within this document, though cross-document synthesis should verify alignment with the Signatures/Keys page and the wallet-handover page.
