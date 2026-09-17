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
  - certify
  - esignet
  - agent-portal
  - claim-169
  - qr
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: e9397750f03fe2e875770e96710f73c01fe1eebb7068e43db255f9b4ae3aee74
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/phase-1-paper-credential
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md`, documenting the agent-assisted paper credential issuance path for beneficiaries who hold no digital device.

## Summary

Phase 1 is the lowest-common-denominator VC issuance path: a citizen who owns no device receives a printed credential with an offline-verifiable QR, while issuance itself is always gated by the beneficiary authenticating digitally through eSignet (biometric at the agent counter or OTP). The Agent Portal API orchestrates the flow: it resolves the citizen in the Registry by foundational_id, initiates eSignet authentication for the beneficiary, binds the authentication result to the record (within a 5-minute window), reads claims from a registry-supplied VC view, and pushes those claims into Inji Certify via the pre-authorized-code grant. Certify signs the VC and produces a compact claim-169 QR (CBOR, COSE/CWT, ES256); the Agent Portal API renders a PDF and streams it to the agent's browser for printing. Verification is offline: the verifier scans the QR against a pre-loaded ES256 trust anchor using Inji Verify (a web portal, not a phone app). Wallets, Mimoto, and OpenID4VCI redirect flows are explicitly out of scope for Phase 1.

## Key claims

- The entry point for issuance is the citizen's **national ID matched against `foundational_id`** in the Registry; a record must exist and have `record_status == ACTIVE` to proceed.
- `foundational_id` is **required** for VC issuance — a record ingested without one cannot be issued a credential.
- The beneficiary's eSignet `individual_id` is checked against the record's `foundational_id` before issuance; without this binding check an agent could pair one person's authentication with another person's record.
- The authentication window is **5 minutes from `completed_at`** (`now − completed_at ≤ 5 min`); this is VC configuration, independent of any expiry the authentication carries for other consumers.
- Claims are **pushed** to Certify (pre-authorized-code grant); Certify never connects to the Registry, keeping the issuer decoupled from registry data.
- Certify's built-in `PreAuthDataProviderPlugin` makes the pushed claims the credential subject.
- An issuance produces **two separately signed documents**: a JSON-LD credential (Ed25519 proof) and an embedded compact claim-169 QR (COSE/CWT, ES256). On paper, only the QR signature is checked by verifiers.
- The claim-169 QR carries **no identifier key** in the standard PixelPass key space (`CLAIM_169_KEY_MAPPER` is a Kotlin constant, not configurable); the registry's id must travel in the `Data` field (key 0 in CBOR).
- Adding `Data issuer` at the top level of `qrSettings` is a silent bug: it collides with key 3 (Language) and replaces `eng` with the issuer string — observed on a real issued QR.
- The PDF is rendered server-side by the Agent Portal API using `cairosvg` from the manifestation's SVG card design (mounted as a ConfigMap); it is streamed to the agent's browser and never written to the pod.
- Every issuance is recorded as an event log entry (record, credential id, authentication, agent, timestamp); no copy of the credential or claims is stored.
- A **VC view** is the required interface between the platform service and each registry manifestation; it flattens joins, filters claim columns, and keys records on `internal_record_id`.
- With `claim_columns` set in the VC definition, only those named columns become credential fields; a column added to the view is not issued unless the definition asks for it by name.
- If a Velocity template variable has no matching view column, Certify returns the literal `${...}` in the credential; the Agent Portal API **rejects** such a credential rather than printing it.
- The credential template is authored in Helm values (`vcDefinitions`), base64-encoded by a `credential-config-register` Job that POSTs it to Certify on install/upgrade; Certify must know the type before the first issuance.
- Inji Verify is a **web portal** (plus React/NPM SDK), not a phone app; Inji Wallet is a holder app for storing one's own credentials and does not verify paper credentials.
- Claim-169 QR verification does **not** use DID discovery; the verifier must hold the issuer's ES256 key as a pre-loaded trust anchor, taken from `https://<certify-host>/.well-known/jwks.json`.
- The Agent Portal API is **disabled by default** and switched on per deployment; agents authenticate via Keycloak in the `agent` realm (distinct from the `staff` realm).
- MDS is **not used at run time** during issuance; it is only involved at seed time (populating attribute tables) and in reporting (dashboard joins).
- Re-issuance on demand is supported: a fresh authentication produces a new credential linked to the previous one in the issuance log.
- Photograph in the QR is **deferred to Phase 2**; the photo would come from the eSignet KYC response and be pushed to Certify as the `face` claim.

## Terminology introduced

- **claim 169** — MOSIP's compact identity QR format: CBOR-encoded, COSE/CWT-signed (ES256), Base45-encoded; the same family as mDL / COVID certificates.
- **pre-authorized-code grant** — OpenID4VCI grant type used here for server-side (machine-to-machine) issuance where the Agent Portal API pushes claims directly to Certify without a device holder key.
- **bearer document** — a credential whose trust derives from the issuer's signature alone, with no device/holder key; the paper credential is a bearer document.
- **PixelPass / pixel-pass** — the library Certify uses to encode and sign the claim-169 QR; `CLAIM_169_KEY_MAPPER` is a compiled Kotlin constant defining the CBOR key space.
- **`Data` field (key 0)** — the claim-169 attribute used to carry an arbitrary registry identifier that has no dedicated slot in the standard key map.
- **`qr_data_label`** — per-VC-definition config that lets each registry manifestation label the `Data` field for verifiers (e.g., "Farmer ID"); defaults to "ID".
- **VC view** — a SQL view that each registry manifestation must supply to the platform, exposing claim columns keyed on `internal_record_id`; the platform's claim-read path never touches registry tables directly.
- **`claim_columns`** — optional list in the VC definition restricting which view columns become credential fields; safer than letting the view alone define the claim surface.
- **`credential-config-register` Job** — a Helm Job that POSTs encoded VC definitions to Certify on install/upgrade, so the credential type is known before first issuance.
- **VC window** — the 5-minute window from `completed_at` within which a successful eSignet authentication authorises an issuance.
- **`PreAuthDataProviderPlugin`** — Certify's built-in plugin that makes pushed claims the credential subject, enabling push-mode issuance without Certify needing Registry access.
- **`qr_settings` + `qr_signature_algo`** — Certify `credential_config` columns that control compact QR generation: `qr_settings` is a list of Velocity-template entries; `qr_signature_algo` selects the signing algorithm.

## Cross-references

- Agent Portal API (Registry Platform service)
- OpenG2P Registry (foundational_id, internal_record_id, registrant-authentication subsystem)
- eSignet (beneficiary biometric/OTP authentication)
- Inji Certify (VC signing, claim-169 QR, keymanager, .p12 keystore, PreAuthDataProviderPlugin)
- Inji Verify (web portal and SDK for QR verification)
- Inji Wallet (holder phone app — explicitly not the verifier)
- Keycloak `agent` realm (agent authentication)
- Master Data Service (MDS — seeding only, not on the issuance path)
- MOSIP claim-169 / PixelPass library
- OpenID4VCI (pre-authorized-code grant)
- COSE/CWT (compact signing format for the QR)

## Notes for synthesis

- The source is unusually detailed and internally consistent; confidence is high throughout.
- The `Data issuer` key-collision bug is documented as an observed real-world incident — synthesis should flag this as an operational pitfall when writing entity or playbook pages covering credential configuration.
- Phase 1 status is partially in-progress: the end-to-end chain (claims → Certify → PDF) is proven; eSignet beneficiary authentication as a mandatory gate and the issuance event log are stated as "in progress" at the time of writing.
- The document cross-links to `signatures-keys-and-the-qr.md`, `phase-2-device-wallet.md`, `registry-data-connector.md`, `local-setup.md`, `verification.md`, and `agent-portal.md` — those pages are separate sources and should be ingested independently.
- The claim-169 QR verification path (pre-loaded trust anchor, no DID resolution) differs from the JSON-LD VC path (did:web, `proof.verificationMethod`); synthesis of an entity page for Inji Certify should distinguish these two verification paths clearly.
- The view contract table (five reserved columns, `claim_columns` behaviour) is precise enough to serve as a normative reference for the Registry Platform entity page.
