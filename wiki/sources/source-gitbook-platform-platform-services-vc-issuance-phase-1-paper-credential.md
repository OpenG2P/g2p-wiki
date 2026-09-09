---
title: Phase 1 — Paper Credential (VC Issuance)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-phase-1-paper-credential
sources:
  - gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md
related: []
tags:
  - vc-issuance
  - credential
  - agent-portal
  - inji-certify
  - eSignet
  - qr
  - claim-169
  - registry-platform
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 05aaad030bf07aada5d28aed420672b212ebb5c7bfd39f20251d486ceb733f2f
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/phase-1-paper-credential
---
## Origin

GitBook page at `raw/gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md`, describing agent-assisted issuance of a signed printable PDF credential with an offline-verifiable QR from OpenG2P Registry data.

## Summary

Phase 1 is the lowest-common-denominator VC issuance path: a citizen with no device receives a printed credential bearing a COSE/CWT-signed claim-169 QR that a verifier can validate offline. The Agent Portal API orchestrates the entire flow — it resolves the citizen in the Registry by `foundational_id`, initiates eSignet authentication for the beneficiary (biometric at the counter or OTP), binds the eSignet response to the registry record, pushes claims to Inji Certify via an OpenID4VCI pre-authorized-code grant, and renders the PDF server-side. Certify never connects to the Registry. Verification uses Inji Verify, which is a web portal (not a phone app) deployed by the relying party. The page is authoritatively proven end-to-end but several components — the mandatory eSignet gate, issuance event log, and reference agent portal — were still in progress at time of writing.

## Key claims

- Issuance always requires beneficiary eSignet authentication (biometric or OTP); holding the credential requires no device.
- The agent logs in under Keycloak's `agent` realm, which is distinct from the staff realm, a different API, and a different portal.
- Lookup is by `foundational_id`; only records with `record_status == ACTIVE` can be issued a credential; records ingested without a `foundational_id` cannot be issued at all.
- The eSignet `individual_id` is checked against the record's `foundational_id` before claims are read, preventing an agent from pairing one person's authentication with another person's record.
- A configurable VC window (default 5 minutes, measured from `completed_at`) governs how long after authentication issuance may proceed; this is a VC-layer control independent of any eSignet-side expiry.
- Issuance is keyed on `internal_record_id`, not on the national ID the agent typed; the national ID only locates the record.
- Claims are pushed from the Agent Portal API to Certify; Certify holds no database credentials and never reads the Registry.
- Every issuance is recorded as an event log entry (record, credential id, authentication, agent, timestamp); the log stores a reference, never a copy of claims.
- The PDF is rendered server-side by the Agent Portal API using `cairosvg` from an SVG ConfigMap; it is streamed directly to the agent's browser and never written to the pod.
- The QR carries a compact claim-169 payload (CBOR/COSE/CWT, ES256), not the full JSON-LD VC; the QR payload is too small to carry most identifiers.
- The `CLAIM_169_KEY_MAPPER` in `pixelpass-jar-0.8.0` is a compiled-in Kotlin constant; it covers name, date of birth, gender, address, contact, biometrics, and a `Data`/`Data format`/`Data sub format`/`Data issuer` group, but **no ID or UIN field**. The registry ID must travel in `Data` and in `Data` alone.
- Writing `Data issuer` at the top level of `qrSettings` silently replaces Language (both map to integer key 3 in claim-169), corrupting every credential issued; this was observed on a real issued QR.
- The `Data` field lands on key 0 in claim-169, outside the standard top-level attribute numbering but safe from collision; the Agent Portal relabels it for display using the `qr_data_label` in the credential definition.
- Claim-169 QR verification does not use JWKS discovery or DID resolution at scan time; the verifier must pre-load the issuer's ES256 key from `https://<certify-host>/.well-known/jwks.json` as a trust anchor.
- Two separately signed documents are produced per issuance: the JSON-LD credential (Ed25519) and the embedded claim-169 QR (COSE_Sign1/CWT, ES256). On paper, only the QR signature is checked.
- Registry manifestations supply four things: the VC view, VC definitions (type, template, fields, scope), the SVG card design, and the issuer DID. The platform owns everything else.
- The VC view must flatten joins and expose only claimable columns keyed on `internal_record_id`; five column names are reserved (`internal_record_id`, `foundational_id`, `record_status`, `record_name`, `register_id`).
- When `claim_columns` is set in the VC definition, only those named columns become claims; widening the view for reporting cannot silently widen the issued credential.
- Template variables use `${...}` notation; view column aliases must match exactly (camelCase aliases must be double-quoted in Postgres or they fold to lowercase). An unresolved `${...}` placeholder causes the Agent Portal API to reject the credential rather than print it.
- MDS is not used at issuance runtime; it is consulted only at seed time (populating attribute tables) and in reporting.
- Certify signs with an embedded keymanager backed by a `.p12` keystore (no HSM); this is the issuer identity and must be persisted, backed up, and published at a stable URL for offline verification.
- Photograph in the QR, revocation, the Android agent app, and non-digital fallback are explicitly deferred to Phase 2.

## Terminology introduced

- **claim-169 / claim169** — MOSIP's compact identity QR format: CBOR-encoded, COSE/CWT-signed, base45-packaged, carried as a field in the JSON-LD credential.
- **PixelPass** — library (`pixelpass-jar-0.8.0`) that encodes and signs claim-169 QR payloads; the key mapper is a compiled-in Kotlin constant.
- **CLAIM_169_KEY_MAPPER** — compiled-in Kotlin constant in PixelPass mapping claim-169 attribute names to integer CBOR keys; not configurable via a property file.
- **pre-authorized-code grant** — OpenID4VCI grant type used for server-side (machine-to-machine) claim push to Certify; no device holder key; credential is a bearer document.
- **foundational_id** — the national (foundational) ID; the entry point for registry lookup and the field the eSignet subject is checked against; required for VC issuance.
- **internal_record_id** — the registry's internal primary key for a record; what claims are fetched by and what the issuance event log records.
- **record_status** — lifecycle field on a registry record; only `ACTIVE` records may be issued a credential.
- **VC view** — a database view exposing claim columns for one registry manifestation, keyed on `internal_record_id`; the contract between the registry manifestation and the Agent Portal API.
- **claim_columns** — optional VC definition field listing the exact view columns to issue as claims; restricts credential scope independent of view width.
- **qr_data_label** — per-credential-definition string controlling how the `Data` field (key 0) is labelled in the verification UI; defaults to `ID`.
- **qr_settings + qr_signature_algo** — Certify `credential_config` columns that control QR template rendering and signing; the mechanism for enabling claim-169 output.
- **credential-config-register** — Helm Job that registers VC definitions with Certify via POST on install and upgrade; a type unknown to Certify fails at first issuance.
- **PreAuthDataProviderPlugin** — Certify built-in plugin that treats pushed claims as the credential subject, enabling zero-Registry-access issuance.
- **cairosvg** — Python library used by the Agent Portal API to render SVG card designs to a printable PDF.
- **agent realm** — Keycloak realm for field/kiosk agents; separate from the staff realm, with a different API and portal.
- **VC window** — configurable time window (default 5 minutes from `completed_at`) within which issuance must complete after eSignet authentication; a VC-layer control, not an eSignet-layer one.
- **COSE_Sign1 / CWT** — signing envelope for claim-169 QR payloads; uses ES256 in the OpenG2P implementation.
- **pixel-pass** — alternate name / NPM package name for the PixelPass library used to encode QR payloads.

## Cross-references

- Inji Certify (issuer service; signs credentials and produces claim-169 QR)
- OpenG2P Registry (source of claim data; read by Agent Portal API only)
- eSignet (beneficiary authentication via biometric or OTP)
- Inji Verify (verifier — a web portal deployed by relying parties; also available as React/NPM SDK)
- Inji Wallet (phone holder app — stores owner's own credentials; explicitly out of scope for Phase 1 verification)
- Keycloak (authentication for agents via `agent` realm)
- Agent Portal API (issuance backend; part of the Registry Platform)
- Registry Platform (the platform that owns Agent Portal API and serves all registry manifestations)
- Master Data Service (MDS; used at seed time and reporting, not at issuance runtime)
- Phase 2 — Device Wallet (next phase; deferred scope including photo in QR)
- Signatures, Keys and the QR (companion document explaining two-signature architecture and key publishing)
- Registry Data Connector (wallet-oriented Certify path using a pull plugin; contrast with Phase 1 push)
- Agent Portal (portal documentation covering Keycloak `agent` realm and agent UX)

## Notes for synthesis

- The document is authoritative but partially describes in-progress work: eSignet as a mandatory gate, the issuance event log, and the reference agent portal were still being completed at time of writing. Claims about these should carry `medium` confidence until confirmed shipped.
- The `Data issuer` / Language key-3 collision is a real, observed production bug. Entity and playbook pages covering VC issuance should surface this as a known sharp edge in `qrSettings` authoring.
- The distinction between Inji Verify (web portal / SDK, deployed by relying party) and Inji Wallet (phone holder app) is repeatedly emphasised; synthesis should ensure no entity page conflates them.
- The two-signature architecture (Ed25519 on JSON-LD, ES256 on QR) is architecturally non-obvious and load-bearing; it is the reason verifier trust-anchor setup is ES256-specific, not the credential's Ed25519 key.
- The VC view contract (five reserved columns, `claim_columns` gating, camelCase Postgres alias rule) is an integration contract between registry manifestations and the platform; it should be captured on an entity page for the Registry Platform or Agent Portal API.
- MDS not being involved at issuance runtime is counterintuitive given MDS appears in other registry flows; worth a note on the MDS entity page.
