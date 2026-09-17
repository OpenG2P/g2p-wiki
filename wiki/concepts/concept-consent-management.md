---
title: Consent Management in OpenG2P
type: concept
slug: concept-consent-management
sources:
  - raw/repos/consent-manager/README.md
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
  - raw/repos/farmer-registry/README.md
related:
  - entity-consent-manager
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-awe
  - concept-partner-signing
  - concept-approval-workflow
  - concept-openg2p-security
  - concept-openg2p-modules
tags:
  - consent
  - pdp
  - pep
  - data-sharing
  - gdpr
  - jws
  - receipt
  - policy
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/partner_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
---
## Definition

OpenG2P implements a PDP/PEP (Policy Decision Point / Policy Enforcement Point) consent model for all outbound data sharing from registries. A partner that wants to query a registry embeds a signed JSON Web Signature (JWS) consent object in its API call; the registry (PEP) forwards it to the Consent Manager (PDP) for a binary allow/deny decision. The CM verifies the partner's identity via signing keys fetched from Partner Management, checks whether the requested scope and purpose are covered by the active data-share policy for that partner, and returns a decision with a reason code. Approved consent grants produce a signed JWS receipt that is self-verifying offline — any party can validate it using the CM's published public keys at `/.well-known/jwks.json`. The CM is deployed once per environment and shared across all registries that act as PEPs; it has no domain logic, only policy logic.

## Where it appears

- [[entity-consent-manager]] — the PDP service; manages consent requests, artefacts, receipts, decision logs, partner policy bindings, and AWE-gated policy changes; two API planes (Keycloak-free partner plane, Keycloak-gated staff plane)
- [[entity-farmer-registry]] — acts as PEP; `consentEnforcementEnabled` controls enforcement; `partnerSignatureValidationEnabled` controls signing verification
- [[entity-national-social-registry]] — same PEP role and fail-closed defaults
- [[source-gitbook-consent-management-design-architecture]] — PDP/PEP model; one CM per environment shared across registries; architectural diagram
- [[source-gitbook-consent-management-design-verification-and-enforcement]] — the primary enforcement flow: partner-signed JWS → PEP → CM validate → allow/deny
- [[source-gitbook-consent-management-api-verification-api]] — the machine-to-machine PDP hot path: `POST /consent/v1/validate`; deliberately Keycloak-free
- [[source-gitbook-consent-management-design-data-model]] — stored entities (partners, policies, artefacts, receipts, logs) and exchanged JSON-LD documents
- [[source-gitbook-consent-management-design-security-and-trust]] — cryptographic trust model; key ownership separation between CM and Partner Management
- [[source-gitbook-consent-management-design-partner-onboarding-and-policy]] — partner as a policy binding, not a full identity record; versioned DataSharePolicy
- [[source-gitbook-consent-management-design-approval-workflow-integration]] — AWE integration for policy widening
- [[source-gitbook-consent-management-api-subject-api]] — GDPR data-subject rights: right of access, right to be informed, right to withdraw via `/consent/v1/my/`
- [[source-gitbook-consent-management-design-consent-lifecycle]] — secondary flow: CM-initiated consent collection directly from subjects
- [[source-gitbook-consent-management-design-standards-and-best-practices]] — alignment with Kantara/ISO 29184 & 27560, GDPR, DEPA/Account Aggregator, DCI+OIDC
- [[source-gitbook-consent-management-partner-integration-guide]] — partner-side integration walkthrough

## Variants and decisions

- **PDP hot path is Keycloak-free**: The `/validate` endpoint has no Keycloak dependency. A Keycloak outage cannot block registry lookups. Trust on the partner plane derives entirely from the partner-signed JWS and CM's verification of keys fetched from Partner Management. The staff plane uses Keycloak Bearer JWT for all human-facing operations.
- **Self-verifying receipts**: Consent receipts are signed JWS documents stored as immutable `ConsentReceipt` rows. CM publishes its signing public keys at `/.well-known/jwks.json`. Recipients verify receipts offline — no round-trip to CM. The receipt fetch endpoint (`GET /receipts/{id}`) is also public for convenience.
- **Policy widening requires human approval**: Any expansion of a partner's allowed data scopes or purposes triggers an AWE approval workflow (see [[concept-approval-workflow]]). The pending `DataSharePolicy` version is stored but inactive; the prior active version remains in force during review. This prevents scope creep from being deployed unilaterally.
- **Partner identity lives in Partner Management, not CM**: CM stores only `partner_mgmt_id` and fetches signing keys at verify-time. This keeps CM's data model lean and avoids duplicating key-rotation logic. The tradeoff is a runtime dependency on Partner Management for every validate call.
- **Hard-delete forbidden on partners**: Because partners are referenced by artefacts, receipts, requests, and decision logs, hard-delete is explicitly prohibited. Soft-delete via `archived` status is planned but not yet implemented as of the current ingested source.
- **Secondary flow (CM-initiated consent)**: In addition to the primary partner-submitted flow, the CM supports direct consent collection from subjects: consent request → subject authentication → approval/denial → artefact issuance. This satisfies the GDPR requirement to collect fresh consent when no pre-signed object exists.

## Related concepts

- [[concept-partner-signing]]
- [[concept-approval-workflow]]
- [[concept-openg2p-security]]
- [[concept-openg2p-modules]]
