---
title: 'Signatures, Keys and the QR — VC Issuance'
type: source
slug: >-
  source-gitbook-platform-platform-services-vc-issuance-signatures-keys-and-the-qr
sources:
  - gitbook/platform/platform-services/vc-issuance/signatures-keys-and-the-qr.md
related: []
tags:
  - vc-issuance
  - signatures
  - qr
  - cose
  - cwt
  - ed25519
  - es256
  - inji-certify
  - claim-169
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: a52ea93b9b44053f8736ffa13b7bdb15db5c958a4fe61869fdf66e6de7d1c3f2
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/signatures-keys-and-the-qr
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/signatures-keys-and-the-qr.md`, part of the OpenG2P VC Issuance platform-services documentation.

## Summary

A single issuance from Inji Certify produces two separately signed documents: a full JSON-LD Verifiable Credential signed with an Ed25519 Linked-Data proof, and a compact claim-169 CBOR payload signed as a COSE_Sign1/CWT using ES256 (ECDSA P-256), encoded as a Base45 string embedded in the credential's `credentialSubject.claim169.qrCode` field. The QR string is later extracted and presented independently (printed on paper or shown in a wallet), and because a signature only covers the exact bytes it was made over, the credential's Ed25519 proof cannot authenticate the detached QR — hence two distinct keys and two distinct signatures. The Agent Portal API holds no encoding logic; it only reads the finished Base45 string out of the credential and renders it as a PNG/PDF using Python's `qrcode` library. Key discovery for QR verification goes through `/.well-known/jwks.json` (which carries the ES256 key), not `/.well-known/did.json` (which carries only Ed25519); without the VirtualService rewrite in the Certify Helm chart the JWKS endpoint returns 404 and QR verification cannot proceed.

## Key claims

- One issuance produces two signed documents: a JSON-LD VC (~1.5 KB, Ed25519Signature2020) and a compact CBOR claim-169 QR payload (~470 B, COSE_Sign1/CWT, ES256).
- The QR's COSE/CWT signature is created inside Certify by `CoseSignatureService.cwtSign` before the credential-level proof is applied, so the QR bytes are covered by the credential signature.
- The QR is encoded via CBOR → hex → zlib → Base45 (the `NCF…` prefix) using MOSIP's `pixelpass` library.
- Attribute names in the QR are mapped to claim-169 integer keys by Certify/pixelpass (`Full Name`→4, `Gender`→9, `MALE`→1, etc.); the attribute vocabulary is fixed by the MOSIP pixelpass mapper.
- The Agent Portal API (Python) contains no CBOR, COSE, CWT or Base45 code; it only turns the finished string into pixels.
- When `claim169.qrCode` is absent the Agent Portal falls back to gzip+base64url of the whole credential (the `H4sIA…` form), which is ~4× larger and not a shape claim-169 verifiers recognise — treat as a defect.
- Two separate key aliases are used: `CERTIFY_VC_SIGN_ED25519`/`ED25519_SIGN` for credential signing, and `CERTIFY_VC_SIGN_EC_R1`/`EC_SECP256R1_SIGN` for QR signing; both are configured in `credentialConfig` (`signatureAlgo` and `qrSignatureAlgo` respectively).
- ES256 is used for the QR (rather than EdDSA) for three reasons: compatibility with the mDL/EU-DCC/claim-169 verifier ecosystem, hardware secure-element ubiquity of P-256, and independent key rotation without affecting credential signing.
- In Phase 1 (paper-only), the Ed25519 credential signature is never checked by any verifier; only the QR's ES256 signature is verified. The credential signature becomes load-bearing in Phase 2 (wallet OpenID4VP).
- The QR key is published at `/.well-known/jwks.json` only, not in `/.well-known/did.json`; Certify's DID document is built from `signatureAlgo` and never consults `qrSignatureAlgo`.
- Claim-169 verification resolves the key by `kid` from the issuer's JWKS endpoint; there is no trusted-issuer allow-list in the current implementation, so a `SUCCESS` verdict means only "authentic for the issuer the credential names."
- A photo in the QR is optional; the claim-169 spec permits QRs with only name, date of birth and gender. OpenG2P defers the photo to Phase 2 for size reasons, not validity ones.
- There is no slot in claim-169 for a programme-specific identifier (e.g., Farmer Registry's `functionalRecordId`); that stays in the JSON-LD credential only.
- Inji Verify (web portal + SDK) is the verifier; Inji Wallet (phone app) is the holder — only the verifier side runs verification software; the citizen installs nothing in Phase 1.

## Terminology introduced

- **claim-169** — MOSIP's compact CBOR identity-payload format with a fixed attribute vocabulary mapped to integer keys; the shape carried inside the QR.
- **COSE_Sign1 / CWT** — CBOR Object Signing and Encryption / CBOR Web Token; the signing envelope wrapping the QR payload (CBOR tag 61 → 18).
- **Ed25519Signature2020** — W3C Linked-Data proof type used for the JSON-LD credential signature.
- **pixelpass** — MOSIP library used by Certify for claim-169 integer-key mapping and Base45/CBOR encoding.
- **Base45** — the compact encoding scheme (CBOR → hex → zlib → Base45) producing the `NCF…` QR string.
- **CERTIFY_VC_SIGN_ED25519 / ED25519_SIGN** — key alias for the Ed25519 credential-signing key.
- **CERTIFY_VC_SIGN_EC_R1 / EC_SECP256R1_SIGN** — key alias for the ES256 QR-signing key.
- **qrSettings** — `credentialConfig` block that defines which attributes are rendered into the claim-169 QR payload.
- **Inji Verify** — the verifier web portal and SDK used to scan and validate QR credentials.
- **Inji Wallet** — the holder phone app; stores credentials but does not verify third-party paper.
- **VirtualService rewrite** — Certify Helm chart routing rule that maps `/.well-known/jwks.json` to Certify's internal endpoint; without it the QR key is unreachable.

## Cross-references

- Inji Certify — the service that builds, signs, and encodes both the credential and the QR payload.
- MOSIP pixelpass — library used by Certify for claim-169 key mapping and Base45 encoding.
- Agent Portal API — Python service that renders the Base45 string into a PNG/PDF QR image.
- Inji Verify — the verification web portal and React/NPM SDK used to validate claim-169 QRs.
- Inji Wallet — the holder app that stores credentials and validates the Ed25519 proof on receipt.
- OpenID4VP — the exchange protocol used in Phase 2 wallet-to-relying-party flows, where Ed25519 verification applies.
- EU DCC / mDL — external credential ecosystems whose verifier stacks informed the choice of ES256 for QR signing.

## Notes for synthesis

- The Phase 1 / Phase 2 distinction is crucial: in Phase 1 only ES256 QR signatures are ever checked; Ed25519 becomes load-bearing only in Phase 2 wallet flows. Entity/concept pages covering VC issuance must not conflate these.
- The `H4sIA…` fallback is explicitly characterised as a defect indicator, not a supported code path — synthesis should not present it as an alternative option.
- The absence of a trusted-issuer allow-list is called out as a security scope limitation: `SUCCESS` is not "we trust this issuer," only "the signature is authentic."
- The VirtualService JWKS rewrite is a deployment prerequisite for verification; without it QR verification silently fails. This is a likely operator pain point worth surfacing in a deployment or operations entity/concept page.
- No DID is embedded in the COSE header (`kid` only, no `x5chain`); synthesis passes covering trust infrastructure should note claim-169 uses JWKS-based key discovery, not DID resolution.
