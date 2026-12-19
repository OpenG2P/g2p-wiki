---
title: Supporting VC 2.0 (Planned) — VC Issuance
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-supporting-vc-2-0
sources:
  - gitbook/platform/platform-services/vc-issuance/supporting-vc-2-0.md
related: []
tags:
  - vc-issuance
  - w3c-vc
  - credentials
  - inji
  - certify
  - openagristack
  - planned
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3b98b059328c3ab751100bf31c1ada19ff8384dc935d9f1762f6689825e2b8c8
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/supporting-vc-2-0
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/supporting-vc-2-0.md`, part of the OpenG2P platform documentation for the VC issuance subsystem.

## Summary

This page is an implementation brief for migrating issued credentials from W3C VC Data Model 1.1 to 2.0, planned for OpenAgriStack 1.1.0 — nothing is built yet as of September 2026. The migration is characterised as "configuration, not code" in Inji Certify, requiring changes to the VC template JSON and certify context URL configuration. The critical constraint blocking a full VC 2.0 migration is that Inji Verify (via `vc-verifier`) accepts the VC 2.0 data model but rejects the VC 2.0 proof type (`DataIntegrityProof` with `eddsa-rdfc-2022`), meaning the interim target is VC 2.0 data model with the existing `Ed25519Signature2020` proof. The brief identifies three touch points requiring coordinated changes: the `farmer-registry` Helm values, the `registry-platform` agent portal API config, and optionally the staff UI's proof-type allowlist. It also documents what must not change and what is entirely unaffected (printed QR, signing keys, existing issued credentials).

## Key claims

- Status is **planned** for OpenAgriStack 1.1.0; no code changes had been made as of the September 2026 source-code review.
- Current issuance uses W3C VC Data Model 1.1 with an `Ed25519Signature2020` proof.
- Inji Certify can sign with both the existing proof type and `eddsa-rdfc-2022`.
- Inji Verify (`verify-service` 0.18.2 → `vc-verifier` 1.8.1 and 1.9.0) has a `DATA_MODEL_2_0` branch in `LdpValidator` and validates `validFrom`/`validUntil` correctly, but `ValidationHelper` rejects any proof type outside a fixed allowlist that does not include `DataIntegrityProof`.
- The safe interim migration target is: VC 2.0 data model + `Ed25519Signature2020` proof (not `eddsa-rdfc-2022`).
- Required changes must ship together: `vcTemplateJson` context URL (`v1` → `v2`), renaming `issuanceDate`/`expirationDate` to `validFrom`/`validUntil`, updating `certifyConfig.contextURLs`, and updating `certify_credential_context` in the registry-platform agent portal API.
- The `ed25519-2020/v1` context must be kept alongside `credentials/v2` because the proof type still needs it; the risk of "protected term redefinition" from mixing v1 and v2 contexts has not been ruled out and must be tested.
- `global.vcIssuer.signatureCryptoSuite` must remain `Ed25519Signature2020` until `vc-verifier` supports `DataIntegrityProof`; this setting is global and changes all credential types at once.
- Existing issued 1.1 credentials remain valid; issuing both 1.1 and 2.0 simultaneously requires registering the 2.0 template under a new config ID.
- The printed QR (CWT/ES256), signing keys, issuer DID, and `did.json` are entirely unaffected.
- Inji Wallet VC 2.0 compatibility is still open — it must be verified before rollout because wallet handover is the primary motivation for the move.

## Terminology introduced

- **VC Data Model 2.0** — W3C VC Data Model version 2.0 (`https://www.w3.org/ns/credentials/v2`), the target credential format.
- **VC Data Model 1.1** — current credential format (`https://www.w3.org/TR/vc-data-model/`).
- **`DataIntegrityProof` / `eddsa-rdfc-2022`** — VC 2.0 proof type and crypto suite; not yet supported by `vc-verifier`.
- **`Ed25519Signature2020`** — current proof type, to be retained during the interim migration.
- **`vcTemplateJson`** — Helm values key holding the JSON-LD credential template for a registry.
- **`certifyConfig.contextURLs`** — Certify configuration listing permitted context URLs for issuance.
- **`certify_credential_context`** — registry-platform agent portal API config field controlling the context sent in credential requests; noted as a source of divergence risk.
- **`CredentialValidatorConstants.PROOF_TYPES_SUPPORTED`** — the fixed allowlist of proof types in `vc-verifier`.
- **protected term redefinition** — a JSON-LD error that can arise when two loaded contexts define the same term differently; identified as an untested risk in this migration.
- **OpenAgriStack 1.1.0** — the planned release milestone for this change.

## Cross-references

- Inji Certify — signing component; config-level changes required.
- Inji Verify / `verify-service` / `vc-verifier` — verification component; the blocker for adopting `eddsa-rdfc-2022`.
- Inji Wallet — end-user wallet; VC 2.0 compatibility not yet confirmed.
- `farmer-registry` Helm chart (`helm/openg2p-farmer-registry/values.yaml`) — primary touch point for credential template changes.
- `registry-platform` (`config.py`, `VpVerificationModal.tsx`) — secondary touch points.
- Phase 1 paper credential, Signatures/Keys/QR, and Verification pages — documentation to update when this ships.
- OpenAgriStack roadmap — target milestone.

## Notes for synthesis

This document describes **planned, not implemented** work. Any entity or concept page touching VC issuance should note that VC 2.0 migration is pending OpenAgriStack 1.1.0, and that the current stack issues VC 1.1 with `Ed25519Signature2020`. The `vc-verifier` proof-type allowlist is a concrete, versioned blocker — synthesis passes should flag this if other sources suggest `eddsa-rdfc-2022` is already in use. The recommendation to consolidate `certify_credential_context` into the VC definition's `contextURLs` (eliminating a redundant config field) is a design suggestion worth capturing in a rationale note for the registry-platform entity page.
