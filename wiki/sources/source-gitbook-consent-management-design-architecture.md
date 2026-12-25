---
title: 'Consent Management Design: Architecture'
type: source
slug: source-gitbook-consent-management-design-architecture
sources:
  - gitbook/consent-management/design/architecture.md
related: []
tags:
  - consent-management
  - architecture
  - pdp-pep
  - api-audiences
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6e757ce9a38e88d2737f889fbaf8f89a49da033532059aaf9dea65bb98228c91
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/architecture
---
## Origin

GitBook page at `gitbook/consent-management/design/architecture.md` — the architecture overview for the Consent Manager module.

## Summary

The Consent Manager (CM) is a Policy Decision Point (PDP) that sits alongside registries, which act as Policy Enforcement Points (PEPs). When a partner queries a registry, the registry forwards the request to the CM's `/validate` endpoint and releases only the fields the CM permits. One CM instance serves all data-holding modules in an install (farmer registry, social registry, etc.), centralising consents, decisions, audit, and the signing key. The CM holds no partner records itself; partner identities, keys, and scope policies live in Partner Management (PM). The CM is deployed as a single image with four audience-scoped API deployments (staff, partner, beneficiary; no agent), selected by an environment variable, with the partner API requiring no Keycloak — only in-cluster Istio mTLS. The beneficiary audience is off by default.

## Key claims

- The CM is a PDP; every data-holding registry is a PEP that calls `/validate` and releases only the CM-permitted `effective_data_scopes`.
- One CM serves the entire install; there is no per-registry CM instance.
- The CM stores no partner records; all partner keys and access policies are owned by Partner Management.
- The CM follows the platform's 4-API audience pattern (staff, partner, beneficiary); there is explicitly no agent API.
- The partner-audience API uses no Keycloak authentication — it is reachable in-cluster only via Istio mTLS.
- The beneficiary-audience API (`/my/*` and origination) is off by default.
- The CM's `.p12` key signs consent receipts and consent tokens; the public JWKS is published at `/.well-known/jwks.json`.
- An Expiry CronJob marks consents past `valid_until` as expired.
- The decision log is append-only.
- The Exchange component is opt-in and handles both issuing and accepting consent tokens (department role).
- Assisted consent involves evidence upload to object storage, the subject's national-ID login, and approval by a Consent Approver role.

## Terminology introduced

- **PDP (Policy Decision Point)** — the CM's role: evaluates consent and policy, issues a decision.
- **PEP (Policy Enforcement Point)** — the registry's role: holds data, enforces the CM's decision.
- **effective_data_scopes** — the set of data fields the CM permits a partner to receive for a given consent evaluation.
- **4-API audience pattern** — platform convention of deploying one image with four audience-specific API deployments (staff, partner, beneficiary, agent); CM uses only three (no agent).
- **CONSENT_MANAGER_API_AUDIENCE** — environment variable that selects which audience deployment is active.
- **consent artefact** — the canonical stored consent record, alongside its CM-signed receipt.
- **Exchange role** — the CM component that issues consent tokens and, in department role, accepts them; opt-in feature.
- **Assisted consent** — a consent flow where a partner user submits a request via the Partner Consent Portal, the subject authenticates with their national ID, and a Consent Approver approves it.
- **Partner Consent Portal** — web UI for partner users to submit consent requests in the assisted consent flow.
- **Consent Approver** — Keycloak staff-realm role that approves assisted consent requests.

## Cross-references

- Consent Manager (CM) — the module described here.
- Partner Management (PM) — owns partner identities, signing keys, and scope policies; CM reads from PM.
- OpenG2P Registry (farmer registry, social registry) — the PEP modules that call CM `/validate`.
- Keycloak — IdP for staff and beneficiary audiences; not used for the partner API.
- Istio mTLS — the in-cluster transport security used to gate partner-API access without Keycloak.
- Verification & Enforcement doc — describes the full `/validate` flow and its checks.
- Registry Integration doc — describes the registry-side of the PEP pattern.
- Partner Management Integration doc — describes how the CM reads from PM.

## Notes for synthesis

- The "no agent API" claim is explicit and worth carrying into any entity page for the CM — it distinguishes CM from modules that do expose an agent audience.
- The beneficiary audience being off by default is a deployment-time variation that the entity page should surface.
- The 4-API audience pattern appears to be a platform-wide convention, not CM-specific — synthesis of a concept page on this pattern could reference this source.
- The claim that the CM stores no partner records has direct implications for the CM data model section: PM is the authoritative store for partners/keys/policies, and the CM only caches them per pod.
- The mermaid diagram in the source encodes the full PDP/PEP call sequence (steps 1–4); the entity page should reference this source for the canonical flow description.
