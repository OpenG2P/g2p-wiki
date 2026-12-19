---
title: 'Signatures, Keys and the QR (VC Issuance)'
type: source
slug: >-
  source-gitbook-platform-platform-services-vc-issuance-signatures-keys-and-the-qr
sources:
  - gitbook/platform/platform-services/vc-issuance/signatures-keys-and-the-qr.md
related: []
tags:
  - vc-issuance
  - inji
  - certify
  - signatures
  - qr
  - claim-169
  - cose
  - ed25519
  - es256
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f7a52db108e08df2bb8572284e16e1d9b3a8613ad29e8a8c5c9dac1f2b17c763
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/signatures-keys-and-the-qr
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/signatures-keys-and-the-qr.md`, part of the OpenG2P platform documentation for VC issuance.

## Summary

One VC issuance produces two separately signed documents: a full W3C JSON-LD Verifiable Credential signed with Ed25519 (`CERTIFY_VC_SIGN_ED25519`), and a compact claim-169 CBOR payload signed with ES256 (`CERTIFY_VC_SIGN_EC_R1`) that becomes the QR code. Inji Certify builds both signatures; the Agent Portal API only rasterises the already-signed Base45 string into pixels. The two keys are intentionally separate for compatibility (ES256 is widely supported by mDL/EU-DCC verifiers), key rotation independence, and HSM hardware constraints. In Phase 1 (paper only) the Ed25519 credential signature is never checked because the JSON-LD document is never handed to the citizen; the QR's ES256 signature is the sole trust anchor. The Ed25519 signature becomes load-bearing in Phase 2 when wallets receive and store the full credential. Verification is performed by Inji Verify (a web portal or embeddable SDK); Inji Wallet is a holder app, not a verifier.

## Key claims

- One issuance produces two separately signed documents: a JSON-LD VC (~1.5 KB, Ed25519/EdDSA proof) and a CBOR claim-169 payload (~470 B, COSE_Sign1/ES256 CWT).
- The QR's COSE signature is embedded inside the bytes covered by the credential's Ed25519 proof; the QR string is stored at `credentialSubject.claim169.qrCode`.
- Inji Certify performs all cryptographic operations (CBOR encoding, COSE signing, Base45 compaction, Ed25519 signing). The Agent Portal API only reads the finished Base45 string and converts it to a PNG/PDF via Python `qrcode`.
- Changing QR content requires editing Certify's `credential_config` (`qrSettings`), never the Agent Portal API Python code.
- The fallback when `claim169.qrCode` is absent is a gzip+base64url of the full credential (`H4sIA…`), which is ~4× larger and unrecognised by claim-169 verifiers; this indicates misconfigured `qrSettings` and should be treated as a defect.
- Two keys are used (Ed25519 for credential, ES256 for QR) for compatibility with mDL/EU-DCC verifier stacks, independent key rotation, and HSM hardware support.
- In Phase 1 (paper credential), the Ed25519 signature is never verified because the JSON-LD is not distributed; the ES256 QR signature is the only thing checked.
- In Phase 2 wallet flows, Ed25519 is verified on credential receipt; ES256 is verified when the wallet displays the QR at a counter.
- In OpenID4VP relying-party exchanges, Ed25519 is what the verifier checks; the QR signature is not used in that exchange path.
- The Ed25519 public key is published only in `GET /.well-known/did.json` (DID document). The ES256 QR key appears only in `GET /.well-known/jwks.json`; Certify builds the DID document from `signatureAlgo` and never includes `qrSignatureAlgo`.
- Without the VirtualService path rewrite in the Certify Helm chart, `/.well-known/jwks.json` returns a 404 and the QR key cannot be obtained at all.
- Inji Verify's `verify-service` fetches the issuer's JWKS automatically by `kid`; there is no trusted-issuer allow-list, so a `SUCCESS` verdict means only "authentic for the named issuer".
- Claim-169 has a fixed vocabulary (defined by MOSIP pixelpass); a programme-specific identifier (e.g., Farmer Registry `functionalRecordId`) must travel in claim-169's generic `Data` key (key 0 on the wire) to be checkable by an offline verifier.
- A photo (`Binary Image`) is optional in claim-169; OpenG2P defers it to Phase 2 for QR size reasons, not validity reasons.
- Inji Verify is the verifier (web portal + React/NPM SDK); Inji Wallet is the holder (phone app). The citizen installs nothing in Phase 1.

## Terminology introduced

- **claim-169** — MOSIP's compact identity payload standard; a fixed-vocabulary CBOR map with integer keys, carried as a COSE_Sign1 / CWT and Base45-encoded in the QR.
- **COSE_Sign1 / CWT** — CBOR Object Signing and Encryption single-signer structure (CBOR tag 18) wrapped as a CBOR Web Token (tag 61); the container for the QR signature.
- **Base45** — the encoding used to compact the CBOR → hex → zlib → Base45 pipeline into the `NCF…` QR string.
- **pixelpass** — MOSIP library used by Certify to map attribute names to claim-169 integer keys and to perform CBOR/Base45 encoding.
- **`CERTIFY_VC_SIGN_ED25519` / `ED25519_SIGN`** — key alias for the credential Ed25519 signing key.
- **`CERTIFY_VC_SIGN_EC_R1` / `EC_SECP256R1_SIGN`** — key alias for the QR ES256 (ECDSA P-256) signing key.
- **Ed25519Signature2020** — the W3C Linked-Data proof type used for the full JSON-LD credential.
- **DID document (`did.json`)** — well-known endpoint resolving `did:web:<certify-host>`; carries the Ed25519 key only.
- **JWKS (`jwks.json`)** — well-known endpoint serving all Certify public keys, including the ES256 QR key.
- **Inji Certify** — the OpenG2P VC issuance service; performs all signing and encoding.
- **Inji Verify** — the relying-party verification product (web portal + embeddable React/NPM SDK).
- **Inji Wallet** — the citizen holder app; not a verifier.
- **`VelocityTemplatingEngineImpl`** — Certify component that renders `qrSettings` templates into the claim-169 payload.
- **`CoseSignatureService.cwtSign`** — Certify method responsible for COSE/CWT signing of the QR payload.
- **Phase 1 / Phase 2** — deployment phases referenced in the VC issuance docs; Phase 1 is paper-only (no wallets), Phase 2 introduces wallet distribution via OpenID4VP.

## Cross-references

- Inji Certify (VC issuance service)
- Inji Verify (verification portal and SDK)
- Inji Wallet (citizen holder app)
- MOSIP pixelpass library
- Agent Portal API (Python service that rasterises the QR string)
- OpenID4VP (used in Phase 2 relying-party flows)
- W3C VC Data Model 1.1
- EU DCC / mDL claim-169 ecosystem
- Certify Helm chart / VirtualService (required for JWKS rewrite)
- Farmer Registry (`functionalRecordId` as example of programme identifier in claim-169 `Data` key)

## Notes for synthesis

- The asymmetry between which signature is verified in which phase (Ed25519 is "not checked in Phase 1" but is architecturally load-bearing for Phase 2) is easy to misstate; entity pages for Inji Certify and the VC issuance flow should capture this explicitly.
- The VirtualService JWKS rewrite is a silent operational dependency: without it, QR verification silently breaks with a 404 and no claim-169 verifier can obtain the ES256 key. Worth flagging as a deployment pitfall in any entity or playbook covering Certify deployment.
- The fallback `H4sIA…` QR (gzip of full credential) is documented here as a defect indicator, not a supported path; synthesis should not describe it as an alternative encoding.
- The `Data` key (key 0) in claim-169 as the carrier for programme-specific identifiers is a non-obvious constraint; it should surface in any concept page about credential design or in a playbook for configuring `qrSettings`.
- Source references `phase-1-paper-credential.md` and `deployment.md` as sibling pages; those should be ingested and cross-linked.
