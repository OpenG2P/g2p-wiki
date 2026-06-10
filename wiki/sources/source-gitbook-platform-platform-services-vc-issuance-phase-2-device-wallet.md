---
title: 'Phase 2 — Device Wallet (VC Issuance, future)'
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
  - openid4vp
  - self-sovereign
  - phase2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4af9781c056b27809dd5760547d14fae6dfeb625bcefec9354e8627441cd6560
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/phase-2-device-wallet
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/phase-2-device-wallet.md`, part of the OpenG2P platform documentation on VC Issuance.

## Summary

Phase 2 of VC Issuance is a forward-looking, not-yet-implemented extension that adds self-owned smartphone wallets as the self-sovereign complement to the Phase 1 paper credential. The primary wallet component is Inji Mobile (MOSIP's OpenID4VCI-compliant Android/iOS app); any OpenID4VCI-compliant wallet also interoperates. Phase 2 reuses the same Inji Certify issuer from Phase 1 but flips the delivery model: instead of the Agent Portal pushing claims from the Registry, the device wallet initiates an interactive OpenID4VCI download and Certify pulls the citizen's claims via a custom Registry connector (`RegistryDataProviderPlugin`), keyed by the citizen's authenticated token. This pull model requires an OAuth2/OIDC authorization server, which Phase 1 deliberately avoids; those integration details are deferred until Phase 2 is scheduled. A hosted/custodial wallet option (Inji Web + Mimoto) was considered and explicitly rejected.

## Key claims

- Phase 2 is explicitly described as **future / forward-looking**; Phase 1 (paper) is the current implementation focus.
- Phase 2 adds: holder-bound presentation (key-bound, cannot be photocopied like bearer paper), online/remote presentation via OpenID4VP, offline presentation via QR/BLE, selective disclosure, and self-service credential management.
- The wallet component is **Inji Mobile** — MOSIP's OpenID4VCI device wallet for Android/iOS. Any OpenID4VCI-compliant wallet interoperates because Certify is standards-based.
- Phase 2 **reuses the same Inji Certify issuer** as Phase 1; only the holder/delivery mechanism changes.
- Phase 1 delivery is a **push** model (Agent Portal API reads the Registry and pushes claims to Certify). Phase 2 is a **pull** model (the wallet triggers an OpenID4VCI download; Certify pulls citizen claims via `RegistryDataProviderPlugin` keyed by authenticated token).
- Phase 2 introduces an **OAuth2/OIDC authorization server** requirement (token type, `c_nonce`, AS choice), a dependency Phase 1 deliberately avoids.
- The **hosted/custodial wallet (Option B, Inji Web + Mimoto)** was considered but **not chosen**; the Custody Options & Strategy page covers that decision.
- Consent-based data sharing (department-to-department or third-party pull) is **out of scope** for Phase 2 — it is a registry partner-API and consent concern, not a wallet feature.

## Terminology introduced

- **Inji Mobile** — MOSIP's OpenID4VCI-compliant device wallet application (Android/iOS); the chosen Phase 2 holder component.
- **OpenID4VCI** — OpenID for Verifiable Credential Issuance; the protocol used by the device wallet to download credentials from Certify.
- **OpenID4VP** — OpenID for Verifiable Presentations; the protocol used for online/remote credential presentation to relying parties.
- **Holder-bound presentation** — a credential cryptographically tied to a key on the holder's device, preventing reuse by others (contrasts with bearer paper).
- **Selective disclosure** — presenting only the subset of claims a verifier requires, not the full credential.
- **RegistryDataProviderPlugin** — the custom Registry connector plugin used by Inji Certify to pull citizen claims during a wallet-initiated OpenID4VCI flow.
- **c_nonce** — a one-time nonce used in the OpenID4VCI protocol to bind a proof of key possession during credential issuance.
- **Bearer paper** — a paper credential with no holder binding; usable by anyone who possesses it (Phase 1 limitation that Phase 2 addresses).
- **Custodial wallet** — a server-side wallet that holds credentials on behalf of the citizen (Option B, explicitly not chosen).
- **Inji Web + Mimoto** — MOSIP's hosted/custodial wallet stack; considered but rejected in favour of the device wallet path.

## Cross-references

- Inji Certify (issuer, shared between Phase 1 and Phase 2)
- Inji Mobile (MOSIP device wallet, Phase 2 holder component)
- Registry Data Connector / RegistryDataProviderPlugin (custom plugin for Certify ↔ Registry integration)
- Agent Portal API (Phase 1 push mechanism, contrasted with Phase 2 pull)
- Phase 1 paper VC issuance
- Custody Options & Strategy (covers the custodial vs device wallet decision)
- OAuth2/OIDC authorization server (required by Phase 2, deferred)
- OpenG2P Registry (the data source pulled by Certify in Phase 2)

## Notes for synthesis

- Phase 2 is explicitly future/unscheduled; entity and concept pages should not present it as implemented functionality.
- The push-vs-pull distinction between Phase 1 and Phase 2 is architecturally significant: the data flow direction inverts, and this introduces the OAuth2/OIDC AS dependency. Worth capturing in a flow page when Phase 2 is implemented.
- The explicit rejection of the custodial wallet option is a design decision worth preserving in any entity or concept page covering VC issuance strategy.
- The `RegistryDataProviderPlugin` is mentioned here and in the Registry Data Connector page; it is the integration seam between Certify and the Registry and deserves its own coverage once Phase 2 is implemented.
