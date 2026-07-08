---
title: VC Issuance — Overview (GitBook README)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-readme
sources:
  - gitbook/platform/platform-services/vc-issuance/README.md
related:
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - vc-issuance
  - verifiable-credentials
  - inji-certify
  - mosip
  - registry
  - phase-1
  - paper-credential
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1c40af4331d15c62348417e3ab0344da9b4cf37bb40bd77541d1114043ab3dda
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/vc-issuance'
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/README.md`, the top-level overview of the VC Issuance feature in the OpenG2P platform services section.

## Summary

VC Issuance converts a citizen's OpenG2P data (starting with Registry records, later PBMS and SPAR) into standards-based Verifiable Credentials signed by MOSIP Inji Certify. The central design problem is not credential issuance itself but holder custody: the target population may have no smartphone, no laptop, or only a feature phone. Three custody options are defined — paper (A), hosted/custodial wallet (B), and device wallet (C) — and the strategy selects A for Phase 1 and C for Phase 2, explicitly deprioritising B. Phase 1 (paper) is proven end-to-end: an Agent Portal API reads a Registry record, pushes claims into Certify, receives an Ed25519-signed credential, and renders a printable PDF with a signed QR verifiable offline via Inji Verify. A single shared Inji Certify instance per environment serves all modules.

## Key claims

- The lowest common denominator for holder custody is Option A (paper): an agent-assisted issuance flow produces a printed PDF with an offline-verifiable signed QR; no device, login, or connectivity is required from the citizen.
- A feature-phone user is treated the same as a device-less user — it can only receive an OTP and cannot run a wallet or hosted-wallet browser UI, so it falls back to paper.
- Option B (hosted/custodial wallet) is deliberately not chosen as a default tier; it is only applicable as a custodial-locker policy decision (DigiLocker-style). For device-less citizens it is unusable; for smartphone owners the device wallet is strictly better.
- Phase 1 architecture: an Agent Portal API pushes claims into Certify (using Certify's built-in `PreAuthDataProviderPlugin`); Certify stays decoupled from the Registry. No Logto, no Mimoto, no OpenID4VCI device flow in Phase 1.
- Phase 2 is Inji Mobile (self-sovereign device wallets for smartphone holders); it is a separate, future phase.
- One shared Inji Certify instance per environment hosts multiple credential types and multiple issuer DIDs/keys, one `credential_config` row per VC type.
- Consent-based data sharing (department-to-department or third-party pull via registry partner APIs) is explicitly out of scope for VC Issuance.
- Phase 1 is verified end-to-end locally; remaining work is switching to Certify's compact signed QR and verifying it offline with Inji Verify.

## Terminology introduced

- **VC Issuance** — the OpenG2P feature that turns Registry (and later PBMS/SPAR) records into signed Verifiable Credentials.
- **Option A / Paper** — agent-assisted issuance producing a PDF with a signed QR; the Phase-1 path.
- **Option B / Hosted wallet** — server-side custodial credential storage accessed via browser; explicitly not chosen as a default.
- **Option C / Device wallet** — self-sovereign credential held on a smartphone using Inji Mobile; the Phase-2 path.
- **Agent Portal API** — the API that reads the citizen's Registry record and pushes claims into Inji Certify in the Phase-1 flow.
- **PreAuthDataProviderPlugin** — Certify's built-in plugin that converts pushed claims into a VC, requiring no custom plugin.
- **Inji Certify** — MOSIP's credential issuance service that signs VCs; one shared instance per environment in this design.
- **Inji Verify** — the verifier app that scans and validates the signed QR on paper credentials offline.
- **Inji Mobile** — MOSIP's device wallet app for Phase-2 self-sovereign holder custody.
- **LCD (Lowest Common Denominator)** — used here to mean the minimum capability a citizen must have to participate; paper requires nothing from the citizen.

## Cross-references

- OpenG2P Registry (source of claims in Phase 1)
- MOSIP Inji Certify (signs the VC)
- MOSIP Inji Verify (offline QR verification)
- MOSIP Inji Mobile (Phase-2 device wallet)
- PBMS and SPAR (future sources of claims)
- Sub-pages: Custody Options & Strategy, Phase 1 — Paper Credential, Registry Data Connector, Deployment, Local Developer Trial, Phase 2 — Device Wallet

## Notes for synthesis

- The explicit three-option framework (A/B/C) with a deliberate decision matrix is unusual documentation — it is design rationale, not just architecture description, and belongs in the Rationale section of any entity page covering VC Issuance.
- The claim that "one shared Certify instance per environment" with multiple `credential_config` rows and multiple issuer DIDs needs corroboration from the Deployment sub-page before high confidence can be assigned to an entity page.
- The feature-phone reasoning (OTP-only, cannot run wallet or browser UI → treated as device-less → paper) is a non-obvious design constraint worth preserving explicitly.
- Consent-based data sharing is explicitly out of scope here; any entity page should note this boundary to avoid conflation with the registry partner API flows.
