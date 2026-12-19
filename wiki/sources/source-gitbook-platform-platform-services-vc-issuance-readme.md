---
title: VC Issuance — Overview (README)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-readme
sources:
  - gitbook/platform/platform-services/vc-issuance/README.md
related: []
tags:
  - vc
  - verifiable-credentials
  - inji
  - certify
  - mosip
  - registry
  - esignet
  - agent-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 4a18bd0a88def02cc00a1ed8820b4730f68b61f4ab41777ad2dd6d6d6eec8c67
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/vc-issuance'
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/README.md` — the top-level overview of the OpenG2P Verifiable Credentials feature.

## Summary

This document describes how OpenG2P turns a citizen's Registry record (and later PBMS, SPAR) into a standards-based Verifiable Credential signed by MOSIP Inji Certify, with an explicit focus on the holder-custody problem for populations with no smartphone or device. Three custody options are defined (A: paper/agent-assisted, B: hosted/custodial wallet, C: self-owned device wallet), and the design deliberately chooses Option A as the lowest common denominator for Phase 1, with Option C as the Phase 2 upgrade path and Option B considered but not adopted. Issuance requires two distinct authentications: the agent logs in to Keycloak's `agent` realm, while the beneficiary authenticates via eSignet (biometric or OTP). A single shared Inji Certify instance serves all modules; each VC type is a `credential_config` row. Two known limitations are explicitly flagged: one issuer per Certify deployment, and credential validity is per deployment rather than per credential type.

## Key claims

- The central design challenge is **holder custody**, not issuance; the audience may own no device at all.
- Option A (paper): agent-assisted, citizen needs no device; credential issued as a PDF with a signed QR; offline verification by the verifier scanning the QR against Certify's published JWKS.
- Option B (hosted/custodial wallet): requires phone + browser; adds little for the target audience; only relevant as a deliberate custodial-locker policy.
- Option C (device wallet): self-sovereign smartphone wallet (Inji Mobile); self-service download requires Certify to pull claims from the registry.
- Phase 1 is Option A; Phase 1.5 is an optional wallet handover at the agent counter (same chain, different last step); Phase 2 is Option C.
- Two authenticated actors in Phase 1: the agent (Keycloak `agent` realm, username/password) and the beneficiary (eSignet, biometric or OTP). These are entirely distinct realms and portals.
- Agents and staff are separate: different realm, different API, different portal; a staff user cannot issue credentials.
- In Phase 1, the Agent Portal API reads the Registry record and **pushes** claims into Certify; Certify uses its built-in `PreAuthDataProviderPlugin` — no custom plugin needed.
- One shared Certify instance per environment hosts all credential types (Registry, PBMS, SPAR …) as separate `credential_config` rows.
- Credential signing uses Ed25519 keys; the DID and key are stamped onto every credential definition via `global.vcIssuer`.
- Known limitation: one issuer per Certify deployment; multiple signing authorities require chart changes.
- Known limitation: `appConfig.vcExpiryDuration` is a single deployment-wide value; per-credential-type validity is not yet supported.
- Three configuration topics lack written guides: authoring a credential template, adding real agents to the `agent` realm, and changing credential field content (which requires edits in four coordinated places).
- Deferred to Phase 2: photograph in the QR (MOSIP claim 169) and revocation/status lists.
- Consent-based data sharing (department-to-department or third-party pull) is explicitly out of scope for this feature.

## Terminology introduced

- **Verifiable Credential (VC)** — a standards-based signed credential derived from OpenG2P citizen data.
- **Inji Certify** — MOSIP's credential issuance service; signs VCs and publishes the issuer's JWKS.
- **Inji Verify** — hosted web portal (or SDK) for offline QR-based credential verification.
- **Inji Mobile** — MOSIP's self-sovereign device wallet for citizens with smartphones.
- **Inji Web / Mimoto** — components of the hosted wallet (Option B); not adopted in Phase 1.
- **Option A / Paper** — agent-assisted issuance; credential held as a printed PDF with a signed QR.
- **Option B / Hosted wallet** — server-side custodial wallet requiring phone + browser.
- **Option C / Device wallet** — self-owned smartphone wallet with self-service download.
- **`PreAuthDataProviderPlugin`** — Certify's built-in plugin that converts pushed claims into a VC; no custom code needed.
- **`credential_config`** — a Certify configuration row that defines one VC type.
- **`global.vcIssuer`** — chart-level config that stamps the DID and signing key onto all credential definitions in an environment.
- **Agent Portal API** — the agent-facing service that reads Registry records, gates issuance via eSignet, and pushes claims to Certify.
- **`agent` realm** — the Keycloak realm used exclusively for agent authentication; separate from the staff portal realm.
- **eSignet** — the beneficiary-facing authentication gateway; supports biometric (at the agent counter) and OTP.
- **Wallet Handover (Phase 1.5)** — optional step where the agent delivers the credential into a citizen's smartphone wallet at the counter via an OpenID4VCI credential offer.
- **OpenID4VCI** — the protocol used for wallet handover and Phase 2 self-service issuance.
- **OpenID4VP** — the protocol for presenting credentials from a device wallet.
- **`appConfig.vcExpiryDuration`** — Certify chart setting for credential validity period (ISO-8601); currently deployment-wide, not per credential type.
- **MOSIP claim 169** — the claim used for the photograph in a VC; deferred to Phase 2.
- **LCD (Lowest Common Denominator)** — the design term used for Option A (paper), the tier requiring no citizen device.

## Cross-references

- MOSIP Inji Certify — the VC signing and issuance service
- MOSIP eSignet — beneficiary authentication gateway (biometric and OTP)
- OpenG2P Registry — the first source of citizen data for VC issuance
- OpenG2P PBMS and SPAR — future data sources for additional VC types
- Agent Portal — the web portal and API used by agents to issue credentials
- Inji Mobile — MOSIP's self-sovereign device wallet (Phase 2)
- Inji Verify — the QR verification portal/SDK
- Keycloak — authentication for agents (separate `agent` realm from staff)
- Sub-pages referenced: Custody Options & Strategy, Phase 1 — Paper Credential, Registry Data Connector, Deployment, Local Developer Trial, Wallet Handover (Phase 1.5), Phase 2 — Device Wallet

## Notes for synthesis

- The push-vs-pull distinction for how Certify gets claims is architecturally significant: Phase 1 uses push (Agent Portal API reads the Registry and pushes to Certify, keeping Certify decoupled), Phase 2 uses pull (Certify pulls from the Registry directly). The Registry Data Connector sub-page covers this in detail.
- The two known limitations (single issuer per deployment, deployment-wide validity period) are explicit TODOs in the source and should be surfaced in any entity page for Inji Certify or the VC Issuance entity.
- The three undocumented configuration areas (credential template authoring, adding real agents, changing credential content) are gaps that may be worth tracking in the research queue.
- The source explicitly frames Option B (hosted wallet) as a policy choice rather than a capability tier — synthesis passes should not treat it as a planned phase or a recommended default.
- Consent-based data sharing is explicitly out of scope; it belongs to registry partner APIs and consent, not to the VC/wallet stack.
