---
title: Verifiable Credentials — VC Issuance README
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-readme
sources:
  - gitbook/platform/platform-services/vc-issuance/README.md
related: []
tags:
  - verifiable-credentials
  - vc-issuance
  - mosip
  - inji-certify
  - registry
  - eSignet
  - holder-custody
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 11b2076097658e210465196de150301f55422585751111060ae3d52229cf6f4c
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/vc-issuance'
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/README.md` — the overview and strategy page for VC issuance from OpenG2P data using MOSIP Inji Certify.

## Summary

OpenG2P's VC Issuance feature converts citizen records (starting with Registry, later PBMS and SPAR) into standards-based Verifiable Credentials signed by a single shared MOSIP Inji Certify instance. The central design challenge is holder custody: how citizens with no smartphone or device can still receive, hold, and present a credential. Three custody options are defined (paper, hosted wallet, device wallet), and the phasing decision selects paper (Option A) for Phase 1 and device wallet (Option C) for Phase 2, explicitly deferring the hosted wallet option. Phase-1 issuance is agent-assisted: the agent authenticates to Keycloak and the beneficiary authenticates via eSignet (biometric or OTP) before a signed QR/PDF is generated. The issuance chain has been verified end-to-end locally; the agent-facing service and eSignet gate are currently being built.

## Key claims

- VC issuance starts with Registry records; PBMS and SPAR are planned future sources.
- Three holder custody options: A (paper/printed QR — citizen needs nothing), B (hosted wallet — phone + browser required), C (device wallet — smartphone required).
- Option A is the lowest common denominator: a feature phone cannot run a wallet or the hosted-wallet browser UI, so feature-phone users are served by paper.
- Phase 1 = Option A (paper). Phase 2 = Option C (device wallet). Option B is considered but not adopted as a default tier.
- Issuance in Phase 1 requires **two** authenticated actors: the Agent (Keycloak `agent` realm, username/password) and the Beneficiary (eSignet, biometric or OTP). These are entirely separate realms, APIs, and portals.
- The Agent Portal API reads the Registry record and **pushes** claims into Certify (push-issuance); Certify itself stays decoupled from the Registry and uses its built-in `PreAuthDataProviderPlugin`.
- One shared Inji Certify instance serves all modules per environment; each module pushes its own claims; each credential type is a `credential_config` row and can have its own issuer DID/key.
- Certify returns an Ed25519-signed credential; the agent portal renders a printable PDF with a signed QR.
- Known limitation: credential validity duration is a single per-deployment setting (`vcExpiryDuration`), not per credential type.
- Known limitation: charts expose a single `global.vcIssuerDid`; supporting multiple signing authorities in one Certify deployment requires chart changes first.
- Three operational procedures lack written guides: authoring a credential template, adding agents, and changing credential contents (which requires edits across four places that must agree).

## Terminology introduced

- **Verifiable Credential (VC)** — a standards-based credential signed by an issuer, held and presentable by a citizen.
- **Inji Certify** — MOSIP component that issues and signs VCs; in Phase 1 uses its built-in `PreAuthDataProviderPlugin` for push-issuance.
- **Inji Verify** — hosted web portal (or SDK) used by a verifier to validate a signed QR; must hold the issuer's key as a trust anchor.
- **Inji Mobile** — MOSIP device wallet app for smartphone holders (Phase 2).
- **Inji Web + Mimoto** — components for the hosted custodial wallet (Option B); not adopted in the current strategy.
- **eSignet** — identity authentication gateway used to authenticate the **beneficiary** before issuance; supports biometric and OTP methods.
- **Agent Portal API** — the agent-facing service that reads Registry records, drives eSignet authentication, pushes claims to Certify, and renders the signed QR/PDF.
- **`agent` realm** — a dedicated Keycloak realm for agents, separate from the staff realm.
- **push-issuance** — the Phase-1 path where the Agent Portal pushes claims into Certify (as opposed to a pull-connector used in Phase 2 wallet flows).
- **`PreAuthDataProviderPlugin`** — Certify's built-in plugin that converts pushed claims into a VC; no custom plugin needed for Phase 1.
- **`credential_config`** — a row in Certify configuration defining a credential type, its `didUrl`, `keyManagerAppId`, and claim mappings.
- **`internal_record_id`** — the Registry's identifier used to key each issuance.
- **issuance event log** — an audit trail of credential issuance events, currently being built.
- **MOSIP claim 169** — the photograph claim in the VC; deferred to Phase 2.
- **OpenID4VP** — presentation protocol used by device wallets in Phase 2.
- **OpenID4VCI** — device-wallet issuance flow; explicitly not needed in Phase 1.

## Cross-references

- OpenG2P Registry (source of citizen records for Phase 1)
- MOSIP Inji Certify (VC signing and issuance service)
- MOSIP Inji Mobile (device wallet, Phase 2)
- MOSIP Inji Web and Mimoto (hosted wallet, Option B, not adopted)
- MOSIP Inji Verify (verifier portal)
- eSignet (beneficiary authentication gateway)
- Keycloak (agent authentication, `agent` realm)
- PBMS and SPAR (future claim sources beyond Registry)
- Agent Portal (the operator-facing portal for assisted issuance)

## Notes for synthesis

- The "two authentications" distinction (agent → Keycloak; beneficiary → eSignet) is a key invariant that entity and playbook pages should preserve to avoid the most common misreading of this design.
- Option B (hosted wallet) is documented and explicitly *not* chosen — synthesis of any comparison page should capture this as a deliberate decision, not a gap.
- The push-issuance pattern (Agent Portal pushes claims; Certify does not pull from Registry) has architectural significance: Certify stays decoupled from the Registry data model.
- The three missing operational guides (credential template authoring, agent management, changing credential contents) are acknowledged gaps; a research-queue entry or playbook stub may be warranted.
- The "one issuer per deployment" limitation and the "single validity duration" limitation are stated as TODOs in the source; synthesis should flag them as known constraints rather than design choices.
