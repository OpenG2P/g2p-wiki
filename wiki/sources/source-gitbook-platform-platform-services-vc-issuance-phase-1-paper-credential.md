---
title: Phase 1 — Paper Credential (VC Issuance)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-phase-1-paper-credential
sources:
  - gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md
related:
  - entity-openg2p-deployment
tags:
  - vc-issuance
  - paper-credential
  - inji-certify
  - registry
  - offline-verification
  - phase-1
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b6ce6e328c8d1dcf90ed04d296045be4cecbd38bd7b435acdb697932a5b10874
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/phase-1-paper-credential
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md`, describing the assisted, paper-credential issuance path of the OpenG2P VC issuance system.

## Summary

Phase 1 is the "lowest-common-denominator" issuance path: a citizen with no device receives a printed credential with an offline-verifiable QR code, issued on their behalf by an authenticated agent at a kiosk. The Agent Portal API (`agent-portal-api`, FastAPI) is the sole Registry-connected component — it reads citizen claims from a read-only `beneficiary_vc_view`, fetches and compresses any photograph from MINIO, and pushes everything to Inji Certify via the OpenID4VCI pre-authorized-code grant (server-to-server, no interactive redirect). Certify builds the VC from a Velocity template, signs it with an Ed25519 key from a PKCS12 `.p12` keystore, and returns it; the Agent Portal API then renders a printable PDF. Verification is offline: a relying party scans the QR with Inji Verify, which validates the COSE/CWT signature against the issuer's pre-distributed key or DID — no call back to OpenG2P at scan time. The flow is proven end-to-end as of the document date, but the compact signed QR encoding (claim-169/CWT) has not yet been switched from the current full-VC-in-QR format.

## Key claims

- The Agent Portal API is the **only** component that reads the OpenG2P Registry; Inji Certify has no Registry access.
- Registry citizen data is accessed through a read-only database view named `beneficiary_vc_view` (fields include `functionalRecordId`, `fullName`, `dateOfBirth`).
- Citizen photographs are stored in MINIO; the Agent Portal API fetches them, downscales and compresses to a ~1–2 KB WEBP/AVIF/JPEG thumbnail, base64-encodes the bytes, and pushes them as the `face` claim — Certify does not pull from MINIO.
- Issuance uses the OpenID4VCI **pre-authorized-code** grant as a trusted machine-to-machine call; there is no interactive citizen redirect and no device holder key, making the credential a bearer document whose trust comes entirely from the issuer's signature.
- Inji Certify's built-in `PreAuthDataProviderPlugin` maps the pushed claims directly to the credential subject; no custom pull connector is needed for Phase 1.
- The VC is signed with an Ed25519 key stored in a PKCS12 `.p12` keystore (no HSM); the `.p12` must be persisted and backed up, and the issuer's public key/DID must be published at a stable, resolvable URL.
- The compact QR payload uses MOSIP's **claim-169** encoding: CBOR with integer keys, signed as a COSE_Sign1/CWT, Base45-encoded — the same family as mDL and COVID certificates.
- The QR hard-cap is approximately 2.9 KB, which constrains photo resolution and embedded trust material (cert chain vs. trust-list reference).
- Offline verification relies on COSE header mechanisms (`x5chain`, `x5t`, or `x5u`) or a pre-distributed trust list; no network call is made to OpenG2P at scan time.
- Compact QR rendering is controlled by Certify `credential_config` columns `qr_settings` (Velocity template) and `qr_signature_algo`; the pixel-pass library and `CoseSignatureService.cwtSign` are used internally.
- Lost or stale credentials are re-issued by re-running the same flow; Certify holds no credential storage state.
- As of the document: the flow produces an Ed25519-signed `OpenG2PBeneficiaryCredential` and a printable PDF with a QR, but the QR currently embeds the **full signed VC** rather than the compact claim-169/CWT form — that switch is pending.

## Terminology introduced

- **`agent-portal-api`** — the dedicated FastAPI issuance backend; mediates between the authenticated agent, the OpenG2P Registry, MINIO, and Inji Certify.
- **`beneficiary_vc_view`** — read-only Registry database view that exposes citizen claims for VC issuance; the only Registry surface the agent-portal-api reads.
- **Push model** — issuance pattern in which the Agent Portal API pushes claims into Certify rather than Certify pulling from the Registry; keeps the issuer decoupled from registry credentials.
- **`PreAuthDataProviderPlugin`** — Inji Certify built-in plugin that treats pushed claims as the credential subject in the pre-authorized-code flow.
- **Claim-169** — MOSIP's compact identity QR encoding: CBOR-serialised, COSE_Sign1/CWT-signed, Base45-encoded; the QR format targeted for Phase 1 offline verification.
- **`OpenG2PBeneficiaryCredential`** — the credential type name produced by Certify for this use case.
- **`qr_settings` / `qr_signature_algo`** — Certify `credential_config` columns controlling compact QR Velocity template rendering and CWT signing.
- **pixel-pass** — the library Certify uses internally to encode the compact QR payload.
- **`CoseSignatureService.cwtSign`** — Certify's internal method that produces the COSE_Sign1/CWT signed QR bytes.

## Cross-references

- OpenG2P Registry — source of citizen claim data; accessed read-only via `beneficiary_vc_view`.
- Inji Certify — credential issuer and signer; used stock (no custom plugin for Phase 1).
- Inji Verify — verifier app that scans and validates the QR offline against the issuer's key/DID.
- MINIO — object storage for citizen photographs; accessed by the Agent Portal API to fetch and compress the `face` claim bytes.
- OpenID4VCI pre-authorized-code grant — the issuance protocol used for server-to-server (push) credential issuance.
- Registry Data Connector — custom Certify pull connector described in an adjacent gitbook page (`registry-data-connector.md`), used in the wallet flow (Phase 2+); explicitly out of scope for Phase 1.
- Logto / eSignet / Mimoto — wallet/IdP components explicitly out of scope for Phase 1.
- DID / did:web — used for the JSON-LD VC `proof.verificationMethod`; distinct from the COSE/CWT mechanism used for the compact QR.
- Aadhaar Secure QR — referenced as a prior art example for the recognition-grade face thumbnail in QR approach.

## Notes for synthesis

- The document describes a **hybrid completion state**: the full issuance-to-PDF pipeline is working, but the compact QR format (claim-169/CWT via `qr_settings`) has not yet been switched over. Entity pages for Inji Certify and the Agent Portal API should reflect this distinction — the offline-verifiable QR at production quality is aspirational as of this document.
- The **revocation/validity strategy for paper credentials is explicitly unsettled**: the source lists three options (short validity period, optional online status-list check, or no revocation) without deciding. This is a genuine open question for the entity and concept synthesis passes.
- The `agent-portal-api` is described as a "dedicated FastAPI service" but no repository URL or raw/ path is given — the entity synthesis pass should locate the repo under `raw/repos/` (or flag as not yet ingested).
- Three adjacent gitbook pages are referenced in-document and should be ingested: `registry-data-connector.md`, `deployment.md`, and `local-setup.md` — all under the same `vc-issuance/` path.
- The QR size budget discussion (2.9 KB cap, photo quality vs. trust-material tradeoff) is the most technically precise content in this source and should be surfaced in any entity page for Inji Certify's QR issuance capability.
- The source is silent on how the `agent-portal-api` authenticates to Certify (mTLS? service account token?) — a gap for the entity page.
