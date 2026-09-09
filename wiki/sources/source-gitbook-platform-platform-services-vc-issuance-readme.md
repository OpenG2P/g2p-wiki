---
title: Verifiable Credentials — Platform Services Overview
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-readme
sources:
  - gitbook/platform/platform-services/vc-issuance/README.md
related: []
tags:
  - verifiable-credentials
  - inji-certify
  - mosip
  - eSignet
  - registry
  - vc-issuance
  - agent-portal
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: f4ae7c387b512de6e7dcd6c089a11508e5ce51544c2886a19eea431eddcc13b1
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/vc-issuance'
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/README.md`, the top-level overview of the Verifiable Credentials platform service in OpenG2P.

## Summary

OpenG2P's Verifiable Credentials (VC) platform turns Registry records (and later PBMS, SPAR data) into standards-based VCs signed by MOSIP Inji Certify. The central design challenge is not issuance itself but how citizens with no smartphone — and sometimes no device at all — can hold and present credentials. Three custody options are defined: Option A (paper, QR/PDF, agent-assisted), Option B (hosted/custodial wallet), and Option C (self-sovereign device wallet). The lowest common denominator, Option A, is the Phase 1 target: an Agent Portal API reads the citizen's Registry record, pushes claims into Certify, and renders a signed QR/PDF for the agent to print. Beneficiary authentication during issuance is mandatory and handled via eSignet (biometric at the agent counter or OTP), keeping the flow accessible to the device-less majority. Option B was considered and explicitly deferred as a custodial-locker policy choice rather than a default tier; Option C (Inji Mobile) is Phase 2.

## Key claims

- The design is driven by the constraint that the target population may own no smartphone, no laptop, and sometimes no device at all.
- Three custody options (A/B/C) are enumerated; they differ by what the citizen must own and how the VC is held and presented.
- Option A (paper) is the lowest common denominator: the citizen needs no device to hold the credential, but issuance still requires the beneficiary to digitally authenticate through eSignet (biometric or OTP).
- Option B (hosted wallet) is considered not chosen as a default; it would only be adopted as a deliberate custodial-locker policy.
- Option C (device wallet via Inji Mobile) is the Phase 2 path for the growing smartphone segment.
- A feature-phone user cannot run a wallet or the hosted-wallet browser UI and is therefore still served by paper (Option A).
- Two entirely distinct authenticated actors exist in Phase 1 issuance: the Agent (authenticates against Keycloak `agent` realm) and the Beneficiary (authenticates against eSignet via biometric or OTP).
- The Agent Portal API pushes claims into Certify; Certify uses its built-in `PreAuthDataProviderPlugin` and remains decoupled from the Registry.
- A single shared Inji Certify instance per environment serves all modules (Registry, PBMS, SPAR); each module pushes its own claims, each VC type is a `credential_config` row, and each can sign under its own issuer DID/key.
- The issuance and signing chain is proven end-to-end locally: Registry data → push into Inji Certify → Ed25519-signed credential → printable PDF with QR.
- Current known limitations: one issuer DID exposed per Certify chart deployment (multiple authorities need chart changes), and credential validity duration is per-deployment rather than per-credential-type.
- Consent-based data sharing (department-to-department or third-party pull) is explicitly out of scope for this VC track.
- Three operational gaps lack written guides: authoring a credential template, adding agents to the `agent` realm, and changing credential contents across the four places that must agree.

## Terminology introduced

- **Verifiable Credential (VC)** — standards-based credential signed by MOSIP Inji Certify, derived from OpenG2P Registry (or PBMS/SPAR) data.
- **Option A / Paper** — agent-assisted issuance resulting in a printed PDF with a signed QR; no device required by the citizen.
- **Option B / Hosted wallet** — server-side (custodial) wallet; requires browser access; not chosen as a default tier.
- **Option C / Device wallet** — self-held keys on a smartphone; uses Inji Mobile; Phase 2.
- **Inji Certify** — MOSIP component that signs and issues VCs; used with its built-in `PreAuthDataProviderPlugin`.
- **Inji Mobile** — MOSIP smartphone wallet app for Phase 2 self-sovereign credential holding.
- **Inji Web + Mimoto** — components for the hosted-wallet option (Option B); explicitly not used in Phase 1.
- **Inji Verify** — hosted web portal (or SDK) used by verifiers to validate a signed QR credential offline.
- **eSignet** — authentication gateway used for beneficiary identity verification during issuance (biometric or OTP).
- **Agent Portal API** — the service built on the Registry Platform that reads Registry records and pushes claims into Certify on behalf of agents.
- **`agent` realm** — dedicated Keycloak realm for agent authentication, separate from staff/admin realms.
- **`credential_config`** — a Certify configuration row defining a VC type, its signing key/DID, and its claims.
- **`PreAuthDataProviderPlugin`** — Certify's built-in plugin that turns pushed claims into a signed VC (no custom plugin required).
- **`vcExpiryDuration`** — Certify chart configuration value (ISO-8601) controlling credential validity; currently global, not per-credential-type.
- **`global.vcIssuerDid`** — single issuer DID exposed by the current Certify helm chart; multi-authority support requires chart changes.
- **`internal_record_id`** — Registry identifier used as the issuance key in the agent flow.
- **MOSIP claim 169** — the photograph field in a MOSIP-format VC; deferred to Phase 2.
- **Lowest common denominator (LCD)** — the design term for the minimum capability tier that serves the widest population; maps to Option A.

## Cross-references

- MOSIP Inji Certify (external dependency — signs and issues VCs)
- MOSIP eSignet (external dependency — beneficiary authentication gateway)
- MOSIP Inji Mobile (Phase 2 device wallet)
- MOSIP Inji Verify (verifier-side QR validation portal/SDK)
- OpenG2P Registry (primary source of beneficiary claims for Phase 1)
- OpenG2P PBMS and SPAR (future claim sources, Phase 2+)
- Agent Portal (the web portal agents use; described in a separate GitBook page under Registry features)
- Keycloak (identity provider for agent authentication, `agent` realm)
- OpenID4VP and OpenID4VCI (protocols referenced for Phase 2 device wallet flow)
- Consent-based data sharing / registry partner APIs (adjacent track, explicitly out of scope here)

## Notes for synthesis

- The three-option custody taxonomy (A/B/C) is the core design framework for this entire feature area; concept and entity pages covering VC issuance should anchor to it.
- The explicit rejection of Option B as a default tier is a notable design decision worth capturing in any entity or concept page covering VC custody.
- The two-actor authentication model (Agent → Keycloak, Beneficiary → eSignet) is frequently misread according to the source; it should be clearly distinguished in any entity page covering the Agent Portal or the issuance flow.
- The "one shared Certify instance per environment" pattern is an architectural decision with deployment consequences; it belongs in an entity page for Inji Certify or a comparison/deployment page.
- Three documented operational gaps (credential template authoring, agent provisioning, multi-place claim editing) are explicit gaps the source flags as missing guides — worth tracking in the research queue.
- The known limitation around per-credential-type validity duration is flagged as a TODO in the source; it should be noted as unresolved in any entity page covering Certify configuration.
