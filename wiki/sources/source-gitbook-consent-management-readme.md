---
title: Consent Management — README
type: source
slug: source-gitbook-consent-management-readme
sources:
  - gitbook/consent-management/README.md
related: []
tags:
  - consent
  - data-sharing
  - policy
  - registry
  - partner-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0220b70f4d18aa1b61cd5ce199ce808e3b2cc73c897b459de41f6eefcd776d99
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management
---
## Origin

GitBook page at `gitbook/consent-management/README.md`; source repository is `https://github.com/OpenG2P/consent-manager`.

## Summary

The Consent Manager (CM) is OpenG2P's Policy Decision Point (PDP) for outbound data sharing from registries. It holds subject consent, enforces partner access policies sourced from Partner Management, and returns effective data scopes to the registry (the Policy Enforcement Point). It operates in two modes: verify-and-enforce (a partner queries a registry, the registry asks the CM) and originate (consent is collected through the CM's own portal or API). Decisions are signed with the CM's `.p12` key and verifiable via a public JWKS endpoint. Several capabilities — the beneficiary-facing subject portal, digital consent scenarios 2 and 3, notifications, revocation webhooks, and audit forwarding — are built but not yet deployed or complete.

## Key claims

- The CM is the sole Policy Decision Point; no registry releases outbound data without a CM permit.
- Partner access policies (what a partner may ever receive) live in Partner Management, not the CM; the CM reads and caches them.
- Subject consent records, consent receipts, and consent tokens are owned exclusively by the CM.
- Consent receipts and tokens are signed with the CM's own `.p12` key; public keys are published at `/.well-known/jwks.json`.
- The CM applies data minimisation: it returns the intersection of what was consented and what the partner's policy allows.
- Every decision and state change is append-only logged.
- The CM targets Kantara / ISO 27560 receipts, GDPR subject rights, the DEPA artefact model, DCI, and OIDC.
- The subject API (`/my/*`) and origination API are implemented but the chart ships the beneficiary API disabled; subjects currently have no portal.
- Consent scenarios 2 (digital approval after national-ID login) and 3 (self-service with partner redirect) are not yet implemented.
- Notifications, revocation webhooks, disputed consents, and Audit Manager forwarding are not yet implemented.

## Terminology introduced

- **Consent Manager (CM)** — the OpenG2P service that acts as the Policy Decision Point for outbound data sharing.
- **Policy Decision Point (PDP)** — the CM's architectural role: it decides whether data may be shared.
- **Policy Enforcement Point (PEP)** — the registry's architectural role: it enforces the CM's decision.
- **Partner Management (PM)** — the system that owns partner identities, signing keys, and access policies.
- **Consent receipt** — a signed, auditable record of a consent decision, aligned to Kantara / ISO 27560.
- **Consent token** — a signed artefact issued by the CM proving a specific consent is valid.
- **Effective data scopes** — the intersection of consented fields and the partner's policy, returned to the registry.
- **Partner Consent Portal** — a CM-hosted UI for in-person consent collection by a Consent Approver.
- **DEPA artefact model** — a data-empowerment and data-protection architecture standard referenced by the CM design.

## Cross-references

- Partner Management — owns partner access policies consumed by the Consent Manager.
- Registry — acts as the Policy Enforcement Point; references data scopes defined in registry design.
- Data scopes — a registry concept defining field-level access granularity.
- Partner Management integration — described in `design/partner-management-integration.md`.
- Registry integration — described in `design/registry-integration.md`.
- Verification and enforcement design — described in `design/verification-and-enforcement.md`.
- Consent collection design — described in `design/consent-collection.md`.
- Consent lifecycle design — described in `design/consent-lifecycle.md`.
- Standards and best practices — described in `design/standards-and-best-practices.md`.
- Audit Manager — referenced as a future forwarding target for decisions.

## Notes for synthesis

- The "not built yet" section is unusually detailed and should be preserved as-is in any entity page — it describes the gap between the CM's intended and actual capability surface, which is non-obvious from the code alone.
- The beneficiary API being shipped disabled is a significant operational fact; entity synthesis should flag this explicitly.
- The CM is explicitly stated to not be a Partner Management partner itself, which is a subtle architectural boundary worth capturing.
- No version or deployment chart reference is given in this README; deeper chart details should be sourced from deployment docs.

## Links in the source

- [https://github.com/OpenG2P/consent-manager](https://github.com/OpenG2P/consent-manager)
