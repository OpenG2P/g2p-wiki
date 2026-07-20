---
title: Consent Management — GitBook README
type: source
slug: source-gitbook-consent-management-readme
sources:
  - gitbook/consent-management/README.md
related: []
tags:
  - consent
  - data-sharing
  - policy
  - microservice
  - pdp
  - pep
  - cryptography
  - audit
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 72e34eddc8ae689082df5c57f35e4dfde6a4b0961a82df678c4477b06469d0c3
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management'
---
## Origin

GitBook documentation page at `gitbook/consent-management/README.md` — the top-level overview of the OpenG2P Consent Management service.

## Summary

The OpenG2P Consent Management service (CM) is a purpose-built microservice that acts as the **Policy Decision Point (PDP)** for all outbound data sharing from the registry. No data leaves the registry without a positive authorisation decision from the CM; the registry and other data-holding services act as Policy Enforcement Points (PEPs) that ask the CM before releasing anything. The CM owns the data-share policy, PDP decisions, and signed receipts, while Partner Management (PM) owns partner identity and signing keys, and the Approval Workflow Engine (AWE) gates any policy-widening changes. It operates in two modes: a primary "Verify & Enforce" mode where partners embed signed consent objects in requests, and a secondary "Originate" mode for first-party consent collection. The source code lives at `https://gitlab.com/openg2p/consent-manager` (GitLab); the former GitHub repository is frozen.

## Key claims

- The CM is the sole Policy Decision Point; data-holding services are Policy Enforcement Points that never interpret consent semantics themselves.
- Partner Management owns partner identity and signing keys; the CM fetches a partner's public key from PM (by `partner_mgmt_id` + `kid`) at verification time to verify consent object signatures locally.
- Policy-widening changes sit `pending` until the Approval Workflow Engine (AWE) returns an approved outcome, then become `active`.
- The CM follows the platform's 4-API audience split: **staff** (admin/approver), **partner** (PDP `/validate` endpoint — no Keycloak, trust via partner-signed object + `jti` replay guard over mTLS), and **beneficiary** (subject self-service).
- In Verify & Enforce mode, the CM returns the intersection of the consented scope and the partner's active policy — "consent scope ∩ partner policy" — never more.
- The CM signs receipts with its own `.p12` key and publishes them at `/.well-known/jwks.json`; it is not itself a PM partner.
- Every decision and state transition is logged immutably (append-only) for non-repudiation.
- Standards alignment: Kantara/ISO 27560 consent receipts, GDPR data-subject rights, DEPA/Account-Aggregator artefact model, DCI + OAuth2/OIDC interoperability.
- Source code is hosted on GitLab (`gitlab.com/openg2p/consent-manager`); the GitHub repository is frozen/read-only.

## Terminology introduced

- **Consent Manager (CM)** — the OpenG2P microservice that acts as the Policy Decision Point for all data-sharing decisions.
- **Policy Decision Point (PDP)** — the role of the CM: it decides whether data may be released.
- **Policy Enforcement Point (PEP)** — the role of the registry and other data-holding services: they enforce the CM's decision without interpreting consent themselves.
- **Partner binding** — a thin per-partner record the CM holds, containing the versioned data-share policy (allowed fields, purposes, validity ceiling, fetch semantics).
- **Verify & Enforce mode** — primary CM operating mode: a partner embeds a signed consent object in a request; the CM verifies signature, evaluates policy, and returns an effective field set.
- **Originate mode** — secondary CM operating mode: the CM creates a consent request, the subject authenticates via OIDC, and the CM issues a signed artefact and receipt.
- **`jti` replay guard** — mechanism to prevent replay attacks on the partner-facing `/validate` endpoint.
- **Consent receipt** — a signed, verifiable artefact issued by the CM after a decision, publishable at `/.well-known/jwks.json`.

## Cross-references

- Partner Management — owns partner identity and public signing keys; CM fetches keys from it at verification time.
- Approval Workflow Engine (AWE) — gates policy-widening changes; CM policy transitions depend on AWE outcomes.
- Registry (OpenG2P Social Registry or similar) — acts as the PEP; delegates all consent decisions to the CM.
- Keycloak — used for staff and beneficiary API audiences; explicitly absent from the partner PDP endpoint.
- DEPA / Account-Aggregator model — artefact design inspiration.
- Kantara / ISO 27560 — consent receipt standard the CM aligns with.
- DCI — interoperability standard referenced for the originate flow.

## Notes for synthesis

- The entity page for the Consent Manager (`entity-consent-manager`) should reflect the PDP/PEP split as the central architectural rationale — this is the dominant design principle throughout the source.
- The 4-API audience pattern (staff / partner / beneficiary — with the partner endpoint notably Keycloak-free) is a non-obvious departure from the platform norm and should be called out explicitly.
- The CM's relationship to PM is a delegation pattern: the CM holds no keys of its own for partners, only a reference (`partner_mgmt_id` + `kid`). This is worth distinguishing clearly from services that do own their partners' keys.
- The source references two sub-pages (`design/README.md` and `api/README.md`) that should be ingested separately for fuller coverage of the API surface and design decisions.
- The GitLab migration (from GitHub) is a factual detail worth noting — any entity page should cite the GitLab URL as authoritative.
