---
title: Wallet Handover (Phase 1.5)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-wallet-handover
sources:
  - gitbook/platform/platform-services/vc-issuance/wallet-handover.md
related: []
tags:
  - vc-issuance
  - openid4vci
  - wallet
  - certify
  - agent-portal
  - inji
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2607f85f95bf15d7025547b5f72fb02864758983d96f128ac24be3f73e5e97d6
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/wallet-handover
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/wallet-handover.md`, part of the OpenG2P platform VC issuance documentation series covering Phase 1.5 of the credential delivery roadmap.

## Summary

Wallet Handover (Phase 1.5) adds a second delivery channel to the existing Phase 1 paper credential flow: an agent at the counter can push a credential directly into a citizen's smartphone wallet using an OpenID4VCI issuer-initiated pre-authorized-code offer, in addition to or instead of printing. The flow reuses the entire existing Phase 1 server-side stack (eSignet authentication, Certify, Agent Portal API); the only change is that the wallet — not the Agent Portal API — performs the final three steps (token redemption, credential fetch, and holder-key signing). This binds the credential to the wallet's own device key (`did:jwk`) without the issuer ever holding the holder key. Security rests entirely on a short-lived `tx_code` read aloud by the agent and entered by the citizen; the code is single-use and one wrong entry spends the offer. The design is explicitly not Phase 2: it retains the agent, the kiosk trip, and the push model; Phase 2 self-service (citizen-pulls-from-home) requires a second Certify instance and eSignet as an AS.

## Key claims

- Phase 1 already implements the full OpenID4VCI server-side flow; Phase 1.5 costs virtually no new infrastructure — only the endpoint at which the flow stops changes.
- The `tx_code` is the entire security model: it must be read aloud, never printed beside the QR, and the offer must be short-lived (default 300 s).
- One wrong `tx_code` permanently spends the offer; a new offer (with a new code) is required after any failed attempt.
- The credential offer URI (`openid-credential-offer://...`) is a pointer, not the credential; the credential only materialises when the wallet redeems it out-of-sight of the issuer.
- No issuance-log row is written at offer creation because nothing has been issued yet; the audit event `offer_credential_to_wallet` is the honest record. This creates a reconciliation gap vs. paper issuance that must be closed on Certify's side.
- Both delivery channels (paper and wallet) share the single permission `register:issue_credential`; splitting permissions would have no defensible basis.
- Wallet handover is controlled by `agentPortalApi.walletIssuance.enabled`; it requires `agentPortalApi.vcIssuance.enabled` to be true because the route lives on the issuance controller.
- Inji Wallet supports scanning and redeeming credential offers (pre-authorized, with/without tx_code, QR and deep link) and VC Data Model 1.1; Mimoto is not required for this flow.
- Any OpenID4VCI-conformant wallet works; the flow is not Inji-specific.
- The wallet handover can be tested end-to-end with plain HTTP scripts (no wallet app required), proving the issuance chain but not any wallet app's UI.

## Terminology introduced

- **Phase 1.5** — the wallet-handover delivery channel; sits between Phase 1 (paper, agent-driven) and Phase 2 (self-service, citizen-initiated).
- **Credential offer** — an `openid-credential-offer://` URI pointing to a short-lived, single-use pre-authorized-code bundle on Certify; a pointer to the credential, not the credential itself.
- **tx_code** — a transaction code read aloud by the agent and entered by the citizen in their wallet; the sole binding between the offer and the person standing at the counter.
- **Issuer-initiated pre-authorized-code flow** — the OpenID4VCI flow variant used here, where the issuer creates the offer and the wallet redeems it without a prior authorization request from the wallet.
- **Holder binding** — the credential's `credentialSubject.id` is set to the wallet's own `did:jwk`, tying the credential to the device key; absent in Phase 1 paper (bearer).
- **`offer_credential_to_wallet`** — the audit event emitted at offer creation, the honest record of what occurred (an offer was made, not a credential issued).

## Cross-references

- Phase 1 paper credential flow (shared issuance chain: eSignet authentication, Certify, Agent Portal API)
- Phase 2 device wallet (self-service, citizen-initiated, requires second Certify instance and eSignet as AS)
- Certify (the VC issuance service performing `POST /oauth/token` and `POST /issuance/credential`)
- Agent Portal API (pushes claims to Certify via `POST /pre-authorized-data`, surfaces the QR)
- eSignet (authentication gate, shared with Phase 1; unchanged by this phase)
- Inji Wallet (confirmed-compatible OpenID4VCI wallet; Mimoto component is not required for this flow)
- Farmer Registry (reference deployment where both `vcIssuance` and `walletIssuance` are enabled by default)

## Notes for synthesis

- The reconciliation gap (no issuance-log row until wallet redeems; redemption happens out of issuer sight) is flagged explicitly in the source as a known limitation. Any entity page for Certify or Agent Portal should note this audit asymmetry.
- The source warns that Inji wallet capabilities cited are "recent" and should be verified against the specific build before committing to this channel — confidence on Inji compatibility claims is medium, not high.
- The `walletIssuance.enabled` → `vcIssuance.enabled` dependency (route not mounted if paper issuance is off) is a non-obvious deployment constraint worth capturing in an entity page for the Agent Portal API.
- The Farmer Registry config prefix (`registry.` instead of `agentPortalApi.`) is a deployment-specific naming divergence that could confuse operators; worth noting in a Farmer Registry entity or deployment page.
