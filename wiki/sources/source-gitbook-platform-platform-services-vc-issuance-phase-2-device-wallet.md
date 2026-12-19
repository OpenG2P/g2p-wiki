---
title: 'VC Issuance: Phase 2 — Device Wallet (future)'
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-phase-2-device-wallet
sources:
  - gitbook/platform/platform-services/vc-issuance/phase-2-device-wallet.md
related: []
tags:
  - vc-issuance
  - inji
  - openid4vci
  - wallet
  - self-sovereign
  - certify
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c792c3858303da06ab9bd354d15b9386f0e4fd379f1a4303cbe83fe25620c2ee
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/phase-2-device-wallet
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/phase-2-device-wallet.md`, part of the OpenG2P platform services documentation for VC issuance.

## Summary

Phase 2 of VC issuance is a forward-looking, unscheduled extension that replaces paper credentials with self-owned smartphone wallets for citizens who have a device. It reuses the same Inji Certify issuer as Phase 1 but flips the delivery model from agent-pushed to wallet-pulled via the OpenID4VCI protocol, requiring an OAuth2/OIDC authorization server and the Registry connector (`RegistryDataProviderPlugin`). The document also formally picks up three capabilities consciously deferred from Phase 1: photograph embedding in the QR, revocation/status lists, and a native Android agent app. A counter-based wallet handover path (Phase 1.5) already exists and is explicitly distinguished from Phase 2's defining property of fully self-service, unaided citizen download.

## Key claims

- Phase 2 is explicitly a future / forward-looking section; Phase 1 (paper) is the current implementation focus.
- Inji Mobile (MOSIP's OpenID4VCI Android/iOS wallet) is the named Phase 2 component; any OpenID4VCI-compliant wallet also interoperates because Certify is standards-based.
- Phase 2 reuses the same Inji Certify issuer as Phase 1; only the holder/delivery side changes.
- The data path inverts: Phase 1 uses an agent-portal **push** (Agent Portal reads Registry, pushes claims); Phase 2 uses a wallet **pull** (Certify pulls claims via `RegistryDataProviderPlugin`, keyed by the citizen's authenticated token).
- Phase 2 requires an OAuth2/OIDC authorization server and the associated integration considerations (`c_nonce`, token type, AS choice) that Phase 1 deliberately avoids.
- Three capabilities deferred from Phase 1 and picked up in Phase 2: (1) photograph embedded in the claim-169 QR as a `face` claim (~1–2 KB WEBP/AVIF thumbnail; whole QR capped at ~2.9 KB); (2) revocation/status lists (Certify already ships the status-list tables; device wallet can be online at presentation); (3) native Android agent app for Bluetooth printing.
- Phase 1.5 (wallet handover at the counter via OpenID4VCI credential offer) reuses Phase 1 entirely and does not eliminate the need for Phase 2; Phase 2's distinguishing property is **self-service** unaided download.
- Hosted/custodial wallet (Inji Web + Mimoto, "Option B") was considered and not chosen; see the Custody Options & Strategy page.
- Consent-based data sharing (department-to-department or third-party pull) is explicitly out of scope for Phase 2 — it is a registry partner-API and consent concern, not a wallet feature.

## Terminology introduced

- **Inji Mobile** — MOSIP's OpenID4VCI-compliant device wallet for Android/iOS; the named Phase 2 delivery component.
- **OpenID4VCI** — the protocol by which the wallet pulls credentials from Certify in Phase 2; also used in Phase 1.5 (credential offer at counter).
- **OpenID4VP** — online/remote presentation protocol enabled by Phase 2 device wallets.
- **RegistryDataProviderPlugin** — Certify's custom Registry connector that pulls citizen claims by authenticated token; the key new integration point in Phase 2.
- **Phase 1.5 (Wallet Handover)** — counter-based delivery of a credential into a citizen's wallet at an agent touchpoint; explicitly not Phase 2.
- **`face` claim** — the QR-embedded photograph claim; a `~1–2 KB` WEBP/AVIF thumbnail pushed into the signed QR by Certify.
- **Holder-bound presentation** — credential bound to a device key so it cannot simply be photocopied and reused (Phase 2 adds this; Phase 1 paper is bearer).
- **Selective disclosure** — ability to reveal only a subset of claims to a verifier; enabled by Phase 2 wallets.

## Cross-references

- Inji Certify (VC issuer component, shared between Phase 1 and Phase 2)
- Inji Mobile (MOSIP smartphone wallet)
- eSignet (authorization server / KYC provider; token-based authentication feeds the Phase 2 pull connector)
- OpenG2P Social Registry (source of citizen claim data, accessed via Registry connector)
- Registry Data Connector (`RegistryDataProviderPlugin`)
- Wallet Handover / Phase 1.5 page (`wallet-handover.md`)
- Custody Options & Strategy page (`custody-options-and-strategy.md`)
- Inji Web + Mimoto (hosted/custodial wallet option, considered and rejected for this track)

## Notes for synthesis

- Phase 2 is explicitly unscheduled/future; entity pages for Inji Certify and VC issuance should note that the pull-based flow and OAuth2/OIDC AS integration are not yet implemented.
- The ~2.9 KB QR size budget is a hard technical constraint worth surfacing in any entity or concept page covering credential format or QR encoding.
- The status-list tables (`status_list_credential`, `credential_status_transaction`, `status_list_available_indices`) are described as already shipped in Certify even though the revocation feature is deferred; this is worth flagging in a Certify entity page — schema exists, feature is not active in Phase 1.
- The push-vs-pull distinction between Phase 1 and Phase 2 is architecturally significant and should be captured in any comparison or concept page covering VC issuance delivery modes.
- The explicit exclusion of consent-based data sharing from wallet scope is a useful boundary claim for the concept page on consent management.
