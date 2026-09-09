---
title: VC Issuance Phase 2 — Device Wallet (future)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-phase-2-device-wallet
sources:
  - gitbook/platform/platform-services/vc-issuance/phase-2-device-wallet.md
related: []
tags:
  - vc-issuance
  - inji
  - wallet
  - openid4vci
  - certify
  - phase-2
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 70a604d5fa0a804da084600b36b3eb7384602cde2e767dff048ce81649ba19b3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/phase-2-device-wallet
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/phase-2-device-wallet.md`, part of the OpenG2P platform services VC issuance documentation.

## Summary

Phase 2 extends the VC issuance chain to self-owned smartphone wallets using Inji Mobile (MOSIP's OpenID4VCI-compliant wallet), positioned as the self-sovereign upgrade to the Phase 1 paper credential. The core issuer (Inji Certify) is reused unchanged; only the delivery mechanism changes — from an agent-portal push to an interactive OpenID4VCI pull initiated by the wallet itself. Phase 2 also absorbs three capabilities deliberately deferred from Phase 1: embedding a photograph in the QR claim, enabling revocation/status lists (now viable because a device wallet can be online at presentation), and a native Android agent app. The hosted/custodial wallet (Inji Web + Mimoto) was considered but explicitly not chosen.

## Key claims

- Phase 2 is forward-looking; Phase 1 (paper) is the current implementation focus and Phase 2 activates as smartphone adoption in the target population grows.
- The same Inji Certify issuer instance is reused for Phase 2; only the holder/delivery mechanism changes.
- Phase 1 uses a **push** model (Agent Portal reads Registry, pushes claims to Certify); Phase 2 flips to a **pull** model where Certify fetches citizen claims via the `RegistryDataProviderPlugin` (Registry Data Connector), keyed by the citizen's authenticated token claim.
- Phase 2 requires an OAuth2/OIDC authorization server; Phase 1 deliberately avoids this integration complexity.
- A photograph can be embedded in the QR as the `face` claim by requesting it from the eSignet KYC response and downscaling to a ~1–2 KB WEBP/AVIF thumbnail; the whole QR is capped at ~2.9 KB (shared with signature and embedded certificate), and Certify never fetches images — bytes must be pushed.
- Certify already ships the status-list database tables (`status_list_credential`, `credential_status_transaction`, `status_list_available_indices`) and `allowed-status-purposes={'revocation'}`; revocation is deferred to Phase 2 because a paper credential is verified offline and a status list cannot be consulted at scan time.
- A native Android agent app (deferred from Phase 1) would add field-grade capability including Bluetooth printing, which a browser-based portal cannot do; eSignet redirect is handled via Custom Tab plus polling.
- Holder-bound presentation via device key prevents simple photocopying/reuse of credentials, unlike bearer paper.
- Phase 2 enables OpenID4VP for online/remote presentation, offline QR/BLE presentation, selective disclosure, and self-service credential management.
- Any OpenID4VCI-compliant wallet interoperates with Certify because it is standards-based.
- Hosted/custodial wallet (Inji Web + Mimoto, Option B) was considered and explicitly not chosen; it should be adopted only as a deliberate custodial-locker policy decision.
- Consent-based data sharing (department-to-department or third-party pull) is out of scope for Phase 2 — it is a registry partner-API and consent concern, not a wallet feature.

## Terminology introduced

- **Phase 2** — the device wallet stage of VC issuance, following Phase 1 (paper); activated when smartphone adoption in the beneficiary population warrants it.
- **Inji Mobile** — MOSIP's OpenID4VCI-compliant device wallet (Android/iOS); the reference wallet for Phase 2.
- **Holder-bound presentation** — a credential bound to a key on the holder's device, preventing simple copy-and-reuse.
- **OpenID4VP** — OpenID for Verifiable Presentations; the protocol enabling remote/online presentation of credentials.
- **RegistryDataProviderPlugin** (Registry Data Connector) — Certify's custom plugin that pulls citizen claims from the OpenG2P Registry in the Phase 2 pull model.
- **`face` claim** — the photograph field embedded in the signed QR credential; must be pushed as bytes (Certify does not fetch images).
- **`c_nonce`** — OAuth2/OIDC authorization server nonce used in the OpenID4VCI flow; an integration concern introduced in Phase 2.
- **Android agent app** — a deferred native client for roaming enrollment agents, primarily enabling Bluetooth printing.
- **Inji Web + Mimoto (Option B)** — the hosted/custodial wallet alternative that was considered but not chosen.

## Cross-references

- Inji Certify (the shared issuer used across Phase 1 and Phase 2)
- Inji Mobile (MOSIP's device wallet)
- eSignet (KYC and OAuth2/OIDC authorization server)
- OpenG2P Registry (source of citizen claims, accessed via Registry Data Connector)
- Registry Data Connector (`RegistryDataProviderPlugin`)
- Agent Portal (the Phase 1 push interface, contrasted with Phase 2 pull)
- Custody Options & Strategy (sibling document where the hosted/custodial wallet decision is documented)
- OpenID4VCI (the credential issuance protocol Certify implements)
- OpenID4VP (the presentation protocol enabled in Phase 2)

## Notes for synthesis

- The ~2.9 KB QR size cap is a hard constraint worth capturing in any entity page for Inji Certify or the QR issuance flow — it gates photograph inclusion and affects claim design.
- The status-list tables are already present in Certify's schema even though the feature is not yet active; entity synthesis for Certify should note this as intentional forward-provisioning rather than dead code.
- The explicit decision not to adopt the custodial wallet (Inji Web + Mimoto) belongs in a rationale or comparison page alongside the Custody Options & Strategy source when that is ingested.
- The OAuth2/OIDC authorization server choice is described as an open integration consideration for Phase 2 scheduling — the specific AS (whether eSignet or another) is not decided in this source.
- The `c_nonce` mention and the AS choice are flagged as open items, not yet resolved in this document.
