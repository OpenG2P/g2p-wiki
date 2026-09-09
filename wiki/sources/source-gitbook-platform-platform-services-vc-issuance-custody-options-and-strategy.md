---
title: 'VC Issuance: Custody Options and Strategy'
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
  - paper-credential
  - wallet
  - eSignet
  - Certify
  - Inji
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 4283c99e35014a3f2587127d50ad4c8d4860cf55d1e42aa64a2449eb2623da1a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/custody-options-and-strategy
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/custody-options-and-strategy.md`, part of the OpenG2P platform / platform-services / vc-issuance section.

## Summary

The source argues that the hard problem in Verifiable Credentials is not issuance but custody — how a citizen who may own no device keeps and presents a credential. It defines three custody tiers: Option A (paper, device-less), Option B (hosted/custodial wallet via Inji Web / Mimoto), and Option C (device/self-sovereign wallet via Inji Mobile). The source systematically compares the three on citizen device requirements, offline capability, holder-binding, privacy, revocability, and key custody. It concludes that OpenG2P's target population (device-less, feature-phone users) is served exclusively by paper in Phase 1, that the hosted wallet occupies a narrow and shrinking niche, and that the platform's strategic direction is self-sovereign (A → C), deliberately skipping B as a default tier. Phase 1 requires only Agent Portal API + eSignet + Certify + signed QR/PDF + Inji Verify; it explicitly excludes Mimoto, OpenID4VCI device flow, and the citizen wallet.

## Key claims

- Classic VC standards assume a holder with a device and a wallet — an assumption that excludes OpenG2P's core beneficiary population.
- Option A (paper): assisted issuance at a kiosk/CSC; agent authenticates via `agent` realm; citizen authenticates via eSignet (biometric at counter or OTP); credential is issued by Certify and printed as a PDF with an offline-verifiable signed QR; no citizen device needed to hold or present it.
- Option B (hosted wallet): custodial model (Mimoto stores credentials and keys server-side); citizen accesses via Inji Web with phone+OTP login; supports OpenID4VP for online presentation.
- Option C (device wallet): self-sovereign; credentials and keys on citizen's device (Inji Mobile); offline QR/BLE or online OpenID4VP presentation; best privacy and selective disclosure.
- A feature-phone citizen cannot run a wallet app or the hosted-wallet browser UI — an OTP alone unlocks nothing — so they are still served by paper.
- The hosted wallet uniquely enables online/remote presentation (OpenID4VP) and holder-bound credentials, but these matter only when online relying parties accept VCs or fraud/privacy pressure is real; for purely in-person use, paper already suffices.
- For smartphone owners, the device wallet is strictly superior to the hosted wallet.
- The B vs C choice is a policy decision: custodial locker (B) vs self-sovereign (C); OpenG2P's direction is self-sovereign.
- Phase 1 stack: Agent Portal API + eSignet + Certify (issue + sign) + signed QR/PDF + Inji Verify. Explicitly excludes: Mimoto, hosted-wallet login, OpenID4VCI device flow, citizen wallet app.
- Certify is stateless; the data lives in the registry — re-issue-on-demand at a kiosk is a viable alternative to hosted-wallet durability in Phase 1.
- Claim-169 verification does not resolve DIDs; it checks COSE signature against a pre-loaded trust anchor (issuer's ES256 key from Certify's JWKS).

## Terminology introduced

- **Option A / Paper credential** — lowest-common-denominator custody: no citizen device required to hold or present; issuance is assisted at a kiosk.
- **Option B / Hosted wallet** — custodial locker model; operator holds keys/credentials server-side; citizen accesses via browser login.
- **Option C / Device wallet** — self-sovereign; credentials and keys on citizen's device.
- **Assisted issuance** — credential creation done by an agent on behalf of the citizen, with the citizen authenticating via eSignet at a counter.
- **Agent realm** — the eSignet/IAM realm in which kiosk/CSC agents authenticate (distinct from citizen authentication).
- **Offline-verifiable signed QR** — a QR code embedded in the printed PDF that encodes a COSE-signed payload verifiable without network connectivity.
- **Inji Verify** — web portal or embeddable SDK used by verifying organisations to scan and validate signed QR codes.
- **Inji Web** — hosted-wallet browser interface for citizens to view/re-print/present credentials stored in Mimoto.
- **Inji Mobile** — device wallet app for self-sovereign credential storage and presentation.
- **Mimoto** — server-side credential store used in the hosted-wallet (Option B) model.
- **Custodial vs self-sovereign** — policy axis: operator-held keys (B) vs citizen-held keys (C).
- **OpenID4VP** — OpenID for Verifiable Presentations; used for online credential presentation in Options B and C.
- **Trust anchor** — the issuer's ES256 public key (from Certify's JWKS), pre-loaded into Inji Verify for offline QR validation.

## Cross-references

- Certify (VC issuance and signing service)
- eSignet (citizen authentication at issuance)
- Mimoto (server-side credential store for hosted wallet)
- Inji Web (hosted wallet browser interface)
- Inji Mobile (device wallet app)
- Inji Verify (verifier-side QR scanning portal/SDK)
- Agent Portal API (reads Registry, pushes claims for assisted issuance)
- OpenG2P Social Registry (data source; Certify is stateless and pulls from it)
- Phase 1 — Paper Credential (sibling doc, referenced directly)
- Signatures, Keys and the QR (sibling doc, referenced for COSE/JWKS detail)
- DigiLocker (external reference for the custodial-locker model analogy)
- DCI sync-search protocol (mentioned indirectly via DID non-resolution note)

## Notes for synthesis

- The explicit phasing table (Phase 1 = paper, Phase 2 = device wallet, B = not chosen as default) is a strong strategic signal for any entity or concept page covering VC issuance — it resolves the "why not offer the hosted wallet?" question.
- The claim that a feature-phone citizen cannot use Option B (hosted wallet) even with OTP is non-obvious and worth surfacing on any concept page covering digital inclusion or wallet options.
- The source cross-references two sibling pages (`signatures-keys-and-the-qr.md` and `phase-1-paper-credential.md`) that should be ingested and linked once available.
- The source is silent on how Certify's stateless re-issue-on-demand interacts with registry data freshness or versioning — a potential gap for the entity page on Certify.
- The comparison table treats "live revocation at presentation" as unavailable for paper (offline); synthesis should note this as a known limitation accepted by design for Phase 1.
