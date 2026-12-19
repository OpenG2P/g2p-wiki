---
title: 'VC Issuance: Custody Options & Strategy'
type: source
slug: >-
  source-gitbook-platform-platform-services-vc-issuance-custody-options-and-strategy
sources:
  - >-
    gitbook/platform/platform-services/vc-issuance/custody-options-and-strategy.md
related: []
tags:
  - vc-issuance
  - verifiable-credentials
  - custody
  - wallet
  - paper-credential
  - inji
  - certify
  - esignet
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7b36ca4764d4b8f5140ba34ef832d1359e5d9155baef6fbdcca09e0d1d41a80d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/custody-options-and-strategy
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/custody-options-and-strategy.md`, part of the OpenG2P platform documentation for VC issuance.

## Summary

This source defines the three custody models for Verifiable Credentials in OpenG2P — paper (Option A), hosted wallet (Option B), and device wallet (Option C) — plus a hybrid assisted-handover variant (A+C). It argues that the classic VC holder-with-device assumption excludes the core OpenG2P beneficiary population, so the deployment pyramid is inverted: paper is the starting point, not a fallback. The source provides a detailed comparison table across dimensions such as offline capability, holder-binding, selective disclosure, and key custody, then maps each option to the citizen profile it actually serves. It frames the hosted-vs-device choice as a custodial-vs-self-sovereign policy decision, not a capability tier, and concludes that OpenG2P's direction is self-sovereign, making Option B non-default. Phase 1 is scoped to paper credentials only, requiring Agent Portal API + eSignet + Certify + signed QR/PDF + Inji Verify — explicitly excluding Mimoto, hosted-wallet login, OpenID4VCI device flow, and citizen wallets.

## Key claims

- Issuing a VC is straightforward; the hard problem is custody for populations with no smartphone, no computer, or limited digital literacy.
- Paper credential issuance is agent-assisted: an authenticated agent looks up the citizen by national ID, the citizen authenticates via eSignet (biometric at counter or OTP), and Certify issues a signed PDF with an offline-verifiable QR.
- Offline verification of a paper QR uses the COSE/ES256 signature and Certify's JWKS endpoint; it does not resolve DIDs.
- A feature-phone citizen cannot use the hosted wallet (requires a browser UI) and cannot use the device wallet (requires a smartphone app); paper is their only option.
- The hosted wallet (Option B) is custodial — the operator holds keys and credentials — analogous to DigiLocker; the device wallet (Option C) is self-sovereign with keys on the citizen's device.
- For a smartphone owner, the device wallet is strictly more capable than the hosted wallet (on-device keys, offline support, privacy, control); the hosted wallet adds them almost nothing.
- The A+C assisted-handover variant uses Option A's issuance path but delivers via an OpenID4VCI credential offer QR, landing the credential in the citizen's device wallet bound to a device key.
- Phase 1 requires only: Agent Portal API, eSignet, Certify, signed QR/PDF, Inji Verify — no Mimoto, no OpenID4VCI device flow, no hosted-wallet login.
- OpenG2P's strategic direction is self-sovereign (Option C for Phase 2); Option B would only be adopted as a deliberate custodial-locker policy choice.
- Re-issue-on-demand at a kiosk largely matches the hosted wallet's durability benefit in Phase 1 because Certify is stateless and the data lives in the registry.

## Terminology introduced

- **Option A (Paper credential)** — lowest-common-denominator custody: no citizen device needed to hold or present; signed QR printed at issuance.
- **Option B (Hosted wallet)** — custodial locker model (Mimoto/Inji Web); operator holds keys and credentials server-side; login via phone+OTP in a browser.
- **Option C (Device wallet)** — self-sovereign model (Inji Mobile); keys and credentials on the citizen's smartphone; supports offline and OpenID4VP.
- **A+C assisted handover** — Option A issuance path with Option C delivery: credential offer QR at the counter redeemed by the citizen's wallet app.
- **Holder-bound** — credential tied to a specific holder (login or device key), making it non-copyable as a bearer document.
- **Offline-verifiable signed QR** — QR on a paper credential containing a COSE-signed payload checkable without network access using the issuer's public key.
- **Inji Verify** — web portal or embeddable SDK used by verifying organisations to scan and validate paper QR signatures.
- **Inji Web** — hosted-wallet browser interface (Option B).
- **Inji Mobile** — device wallet app (Option C).
- **Mimoto** — server-side credential storage component for the hosted-wallet option.
- **Agent realm** — eSignet authentication realm used by counter agents, distinct from the citizen's own eSignet authentication.
- **CSC (Common Service Centre)** — physical service point where assisted issuance occurs.

## Cross-references

- Certify — VC issuance and signing service; central to all three options
- eSignet — authenticates both agents (agent realm) and beneficiaries at the counter
- Inji Verify — verification portal/SDK for paper QR credentials
- Inji Web — hosted-wallet browser UI (Option B)
- Inji Mobile — device wallet app (Option C)
- Mimoto — server-side credential storage for hosted-wallet option
- OpenID4VCI — credential offer protocol used in A+C assisted handover
- OpenID4VP — presentation protocol used for online presentation in Options B and C
- Social Registry / Registry — data source that Certify pulls claims from
- Agent Portal API — component needed in Phase 1 to read registry and push claims to Certify
- Signatures, Keys and the QR — sibling page covering COSE/ES256 key resolution details
- Phase 1 — Paper Credential — sibling page with Phase 1 implementation detail
- Wallet Handover (Phase 1.5) — sibling page on the A+C assisted-handover mechanism

## Notes for synthesis

- The source explicitly states that Claim-169 verification does not resolve DIDs — this is a non-obvious constraint on the paper-credential verification path that entity pages for Certify and Inji Verify should capture.
- The "feature-phone = still Option A" argument is made forcefully: OTP-only capability unlocks neither the hosted-wallet browser UI nor the device wallet app. This population mapping is a key design rationale that entity pages should reference.
- The source frames Option B (hosted wallet) as "considered, not chosen" for OpenG2P's default trajectory — this is a policy/strategy claim, not a technical limitation, and should be distinguished carefully in concept and entity pages to avoid implying B is unavailable.
- The source does not name the specific OpenG2P module that implements the Agent Portal API — synthesis should check whether this corresponds to an existing entity (e.g., a staff portal or dedicated agent service) or is planned.
- The comparison table provides concrete tradeoffs (live revocation, recovery, selective disclosure) that are valuable inputs for a concept page on VC custody or a comparison page across wallet options.
