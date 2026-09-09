---
title: 'Signatures, Keys and the QR — VC Issuance (GitBook)'
type: source
slug: >-
  source-gitbook-platform-platform-services-vc-issuance-signatures-keys-and-the-qr
sources:
  - gitbook/platform/platform-services/vc-issuance/signatures-keys-and-the-qr.md
related: []
tags:
  - vc-issuance
  - verifiable-credentials
  - cryptography
  - inji
  - claim-169
  - cose
  - ed25519
  - qr-code
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 677dbb76ad89dad615d34ba955ef3cac84234830cbec17e02997947d1bdb193a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/signatures-keys-and-the-qr
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/signatures-keys-and-the-qr.md`, part of the OpenG2P platform documentation on VC issuance internals.

## Summary

A single VC issuance in Inji Certify produces two separately signed documents: a full JSON-LD Verifiable Credential (signed with Ed25519) and a compact CBOR claim-169 payload (signed with ES256 / COSE_Sign1 as a CWT) that becomes the QR code. The QR's signature is embedded inside the credential before the credential is signed, so the QR string can travel alone — detached from the JSON — while remaining independently verifiable. Certify performs all cryptographic and encoding work; the Agent Portal API only renders the finished string into pixels. The two keys serve distinct purposes: Ed25519 (`CERTIFY_VC_SIGN_ED25519`) covers the W3C VC; ES256 (`CERTIFY_VC_SIGN_EC_R1`) covers the QR, chosen for compatibility with the mDL / EU-DCC / claim-169 verifier ecosystem. In Phase 1 (paper only) only the QR signature is ever verified; the Ed25519 proof matters when a wallet receives the JSON-LD credential in Phase 2. Verification requires Inji Verify (web portal or SDK), not Inji Wallet; and the issuer's ES256 key must be reachable at `/.well-known/jwks.json`.

## Key claims

- One issuance produces two separately signed artefacts: a JSON-LD VC (Ed25519 / `Ed25519Signature2020`) and a CBOR claim-169 CWT (ES256 / `COSE_Sign1`), embedded as `credentialSubject.claim169.qrCode`.
- The QR string is signed first; the credential's signature then covers those bytes. Detaching the QR from the JSON does not invalidate the QR signature, but the credential signature says nothing about a QR presented on its own.
- All CBOR, COSE, CWT, and Base45 encoding is performed by Certify (via MOSIP pixelpass). The Agent Portal API contains none of that code; it only reads the finished string and converts it to a PNG/PDF via the Python `qrcode` library.
- When `claim169.qrCode` is absent, the Agent Portal API falls back to gzip + base64url of the full credential (the `H4sIA…` form). This is ~4× larger, not claim-169 verifiable, and indicates a misconfigured `qrSettings` — treat as a defect, not a supported mode.
- ES256 was chosen for the QR over EdDSA because ES256 is what the mDL / EU-DCC / claim-169 verifier ecosystem actually implements, and P-256 has wider hardware (secure element / HSM) support.
- Key separation means a rotated or compromised QR key does not affect credential signing, and the QR algorithm can evolve independently.
- In Phase 1 (paper delivery), the Ed25519 credential proof is never verified — the JSON is never handed to the citizen. The Ed25519 proof is what makes this a W3C VC and is validated by a wallet on receipt in Phase 2.
- Claim-169 has a fixed vocabulary (identity fields, optional photo, optional biometrics). A programme-specific identifier such as `functionalRecordId` cannot appear in the QR — it stays in the JSON-LD credential only.
- The Ed25519 key appears only in `GET /.well-known/did.json` (the DID document). The ES256 QR key appears only in `GET /.well-known/jwks.json`. Without the VirtualService path rewrite that routes the standard well-known URL onto Certify's `/v1/certify/.well-known/jwks.json`, the endpoint returns 404 and the QR key is unreachable.
- Inji Verify (`verify-service`) fetches the issuer's JWKS by domain and matches on `kid`; no credential is pre-loaded by hand. There is no trusted-issuer allow-list — a `SUCCESS` verdict means the signature is authentic for the named issuer, not that the issuer is trusted by any registry.
- Inji Wallet is a holder app (stores the owner's credentials); it does not verify someone else's paper. The verifying organisation runs Inji Verify, not the citizen.
- Verification is "offline" only in the sense that the signature check needs no call back to OpenG2P; a browser-based Inji Verify portal is still a web page. A genuinely disconnected counter requires the Inji Verify SDK embedded in an installed application.

## Terminology introduced

- **claim-169** — a MOSIP-defined compact identity payload format with a fixed vocabulary of integer-keyed attributes, carried as CBOR and signed as a CWT; the structure a claim-169 verifier recognises.
- **CWT (CBOR Web Token)** — CBOR-encoded token (CBOR tag 61 wrapping a `COSE_Sign1` structure, CBOR tag 18) used to carry and sign the QR payload.
- **COSE_Sign1** — the COSE single-signer signing structure wrapping the claim-169 payload.
- **Ed25519Signature2020** — the Linked-Data proof type used for the W3C JSON-LD Verifiable Credential.
- **pixelpass** — MOSIP library used by Certify to map human-readable attribute names to claim-169 integer keys and to perform CBOR / Base45 encoding.
- **`CERTIFY_VC_SIGN_ED25519` / `ED25519_SIGN`** — key alias for the credential signing key.
- **`CERTIFY_VC_SIGN_EC_R1` / `EC_SECP256R1_SIGN`** — key alias for the QR signing key (P-256 / ES256).
- **`qrSettings`** — the section of `credential_config` that controls what attributes appear in the QR and how they are rendered; misconfiguration causes the `H4sIA…` fallback.
- **`qrSignatureAlgo`** — the `credentialConfig` field that selects the QR signing algorithm (separate from `signatureAlgo` which governs the credential proof).
- **Inji Verify** — the web portal and SDK used by verifying organisations to check credentials; distinct from Inji Wallet.
- **Inji Wallet** — the citizen's holder app; stores credentials, does not verify others' paper.
- **`VelocityTemplatingEngineImpl.formatQRData`** — Certify method that renders `qrSettings` templates into the compact claim-169 payload.
- **`CoseSignatureService.cwtSign`** — Certify method that signs the payload as a COSE/CWT.
- **`H4sIA…` form** — the Agent Portal API fallback encoding: gzip + base64url of the full credential JSON, produced when `claim169.qrCode` is absent.

## Cross-references

- Inji Certify — issues both the credential and the QR; performs all signing and encoding.
- MOSIP pixelpass — library used by Certify for claim-169 key mapping and CBOR/Base45 encoding.
- Agent Portal API — Python service that renders the finished QR string into PNG/PDF; contains no cryptographic code.
- Inji Verify — web portal and SDK for verifying claim-169 QR codes; fetches the issuer's JWKS by domain.
- Inji Wallet — holder mobile app; validates the Ed25519 credential proof on receipt (Phase 2).
- OpenG2P Social Registry / Farmer Registry — source of `functionalRecordId` and other programme-specific identifiers that cannot appear in the QR.
- EU Digital COVID Certificate (EU DCC) and mDL (mobile Driving Licence) — external standards whose verifier ecosystem shaped the choice of ES256 over EdDSA for the QR.

## Notes for synthesis

- The document explicitly states that in Phase 1 the Ed25519 credential proof is never verified — an important caveat for any entity page covering Certify's signing architecture, to avoid overstating what is operationally checked today.
- The `/.well-known/jwks.json` / VirtualService rewrite dependency is a deployment prerequisite, not a Certify code issue; synthesis of deployment or operator pages should flag it as an easy-to-miss misconfiguration that silently breaks QR verification.
- The "offline" qualification is precise and worth preserving: signature check is offline, but browser-based Inji Verify is not; a synthesis pass covering verification flows should not flatten this distinction.
- The claim that there is no trusted-issuer allow-list in Inji Verify's `verify-service` is a potential security/trust-model gap worth tracking — it means any issuer naming a valid domain will produce a `SUCCESS`, and the relying party must independently determine whether to trust that issuer.
- Phase 2 scope (wallet delivery of JSON-LD, OpenID4VP presentation) is referenced but not fully described in this source; entity pages on Certify and Inji Wallet should note this as partially documented.
