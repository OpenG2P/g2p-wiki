---
title: VC Custody Options & Strategy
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
  - inji
  - certify
  - strategy
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: da06aacdc2934115e571ccbe2d6e42677b8c3df4c0f7b81149e450e064c079b1
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/custody-options-and-strategy
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/custody-options-and-strategy.md`, part of the OpenG2P platform documentation on VC issuance.

## Summary

The document argues that the hard problem in Verifiable Credentials is custody — how a citizen keeps and presents a credential — not issuance itself, and that the classic VC model (holder with a device wallet) excludes the device-less and low-literacy populations OpenG2P targets. It defines three custody options ranked by citizen device requirements: Option A (paper, assisted issuance, offline-verifiable signed QR, needs nothing from the citizen), Option B (hosted/custodial wallet via Inji Web and Mimoto, needs a browser session and phone for OTP), and Option C (device/self-sovereign wallet via Inji Mobile, needs a smartphone). It analyses who each option actually serves, concluding that feature-phone citizens cannot use Option B and are served by paper; the "browser-but-no-smartphone" segment for B is narrow and shrinking; and smartphone owners are better served by C than B. OpenG2P's declared strategy is: Phase 1 = paper only (Option A), Phase 2 = device wallet (Option C), with the hosted wallet (Option B) explicitly considered but not chosen as a default tier because OpenG2P's direction is self-sovereign rather than custodial.

## Key claims

- Classic VC architecture assumes a holder with a device and wallet, an assumption that excludes the OpenG2P target population.
- Option A (paper): issuance is assisted at a kiosk/CSC; the credential is printed as a PDF with an offline-verifiable signed QR; verification uses Inji Verify against the issuer's published key/DID; requires nothing from the citizen.
- Option B (hosted wallet): credentials stored server-side by Mimoto; citizen logs in via Inji Web using phone + OTP; follows the DigiLocker custodial model; keys held by the operator.
- Option C (device wallet): credentials and keys on the citizen's device via Inji Mobile; supports offline presentation (QR/BLE) and online presentation (OpenID4VP); supports selective disclosure; keys held by citizen.
- A feature-phone can receive an OTP but cannot run a wallet app or the hosted-wallet browser UI, so feature-phone citizens are served by paper (Option A), not Option B.
- The "browser-but-no-smartphone" slice that uniquely needs Option B is described as "genuine but narrow and shrinking."
- Hosted vs device wallet is a policy choice — custodial locker vs self-sovereign — not merely a capability tier.
- OpenG2P's direction is self-sovereign, so Option B is not adopted as a default tier.
- Phase 1 implementation requires only: Agent Portal API (reads the Registry, pushes claims) + Certify (issue and sign) + signed QR/PDF + Inji Verify.
- Phase 1 explicitly requires none of: Logto, Mimoto, hosted-wallet login, OpenID4VCI device flow.
- The data for re-issuance lives in the Registry; Certify is stateless, so paper credentials can be re-issued on demand at a kiosk.

## Terminology introduced

- **Custody** — how a citizen keeps a VC and presents it to a verifier; distinguished from issuance.
- **Option A / Paper credential** — lowest-common-denominator custody: assisted kiosk issuance, printed PDF with offline-verifiable signed QR.
- **Option B / Hosted wallet** — custodial locker model: credentials stored server-side, citizen accesses via browser + OTP login (Inji Web / Mimoto).
- **Option C / Device wallet** — self-sovereign model: credentials and keys on the citizen's smartphone (Inji Mobile), offline and online presentation.
- **Offline-verifiable signed QR** — QR code embedded in a printed credential that a verifier can validate against the issuer's published key/DID without network connectivity.
- **Certify** — OpenG2P's VC issuance and signing service; described as stateless.
- **Inji Verify** — tool used by verifiers to validate the signed QR on a paper credential, offline.
- **Inji Web** — browser-based hosted-wallet UI for Option B.
- **Inji Mobile** — smartphone wallet app for Option C.
- **Mimoto** — server-side credential storage backing the hosted wallet (Option B).
- **Agent Portal API** — API that reads the Registry and pushes claims to Certify for paper credential issuance.
- **OpenID4VP** — online credential presentation protocol used by Options B and C.
- **OpenID4VCI** — device-wallet credential issuance flow, explicitly not needed in Phase 1.
- **Functional ID** — the identifier used to look up a citizen at a kiosk during assisted issuance.
- **CSC** — Common Service Centre; a kiosk point where assisted issuance occurs.
- **Logto** — identity provider component explicitly excluded from Phase 1 scope.
- **DigiLocker model** — India's custodial digital document locker, cited as the archetype for Option B.

## Cross-references

- Certify (VC issuance and signing service, stateless, called by the Agent Portal API)
- Inji Verify (verifier-side QR validation tool)
- Inji Web (hosted wallet browser UI, backed by Mimoto)
- Inji Mobile (device wallet app, self-sovereign)
- Mimoto (server-side credential store for hosted wallet)
- Logto (IdP, not used in Phase 1)
- OpenG2P Registry (the data source for credential claims; Certify is stateless and draws from it)
- Phase 1 — Paper Credential (sibling GitBook page linked at end of document)

## Notes for synthesis

- This page is the primary source for OpenG2P's VC custody strategy decision and the rationale for the Phase 1 scope. Any entity page for Certify, Inji Verify, or a VC issuance entity should cite this page for strategic context.
- The explicit exclusion of Logto, Mimoto, and OpenID4VCI from Phase 1 is load-bearing for scope decisions; entity pages for those components should note they are not part of the initial paper-credential path.
- The claim that Certify is stateless (data lives in the Registry) is architecturally significant and should be cross-checked against Certify's own documentation if available.
- The document draws a sharp policy distinction — custodial vs self-sovereign — that is relevant to any concept page on digital identity or VC architecture in OpenG2P.
- A sibling source page for "Phase 1 — Paper Credential" should be created from `gitbook/platform/platform-services/vc-issuance/phase-1-paper-credential.md` to complete the picture; this page references it directly.
