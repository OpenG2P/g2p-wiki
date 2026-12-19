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
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - raw/repos/farmer-registry/README.md
related:
  - entity-consent-manager
  - entity-farmer-registry
  - entity-awe
  - concept-partner-signing
  - concept-approval-workflow
  - concept-openg2p-security
  - concept-openg2p-modules
  - concept-consent-enforcement
tags:
  - consent
  - pdp
  - pep
  - data-sharing
  - gdpr
  - jws
  - receipt
  - policy
  - assisted-consent
  - esignet
created: 2026-09-13T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P implements a PDP/PEP (Policy Decision Point / Policy Enforcement Point) consent model for all outbound data sharing from registries. A partner that wants to query a registry either embeds a signed JSON Web Signature (JWS) consent object in its API call or references a previously stored consent artefact; the registry (PEP) forwards it to the Consent Manager (PDP) for a binary allow/deny decision. The CM verifies the partner's identity via signing keys fetched live from Partner Management, checks whether the requested scope and purpose are covered by the active data-share policy for that partner, and returns a decision with reason code and effective scopes. Approved grants produce a signed JWS receipt that is self-verifying offline. The CM is deployed once per environment and shared across all registries that act as PEPs; it has no domain logic, only policy logic. Beyond machine-to-machine enforcement, the CM supports assisted consent scenarios in which partner staff collect consent from beneficiaries in person (staff approval inbox gates activation), and GDPR data-subject self-service (access and withdrawal). Five API planes serve four distinct caller audiences.

## Where it appears

- [[entity-consent-manager]] — the PDP service; ~30 routes across 8 controllers; five API planes (Verification, Partner Portal, Staff, Lifecycle, Subject); two planes (Verification, JWKS) operate without Keycloak; full surface definition in the controller `__init__.py`
- [[entity-farmer-registry]] — PEP; `consentEnforcementEnabled` and `partnerSignatureValidationEnabled` flags; both default fail-closed
- [[source-gitbook-consent-management-design-architecture]] — PDP/PEP model; one CM per environment shared across registries; architectural diagram
- [[source-gitbook-consent-management-design-verification-and-enforcement]] — primary enforcement flow
- [[source-gitbook-consent-management-api-verification-api]] — the PDP hot path: `POST /consent/v1/validate`; Keycloak-free; five validation modes
- [[source-gitbook-consent-management-design-data-model]] — stored entities (ConsentArtefact, AuthContext, ConsentReceipt, AssistedConsentRequest, Evidence) and exchanged JSON-LD documents
- [[source-gitbook-consent-management-design-security-and-trust]] — cryptographic trust model; key ownership separation between CM and Partner Management
- [[source-gitbook-consent-management-design-partner-management-integration]] — partner as a policy binding, not a full identity record; versioned DataSharePolicy
- [[source-gitbook-consent-management-api-subject-api]] — GDPR data-subject rights: access and withdrawal via `/consent/v1/my/`
- [[source-gitbook-consent-management-design-consent-lifecycle]] — assisted consent origination flows; revocation and expiry
- [[source-gitbook-consent-management-design-consent-collection]] — partner-initiated in-person consent collection
- [[source-gitbook-consent-management-design-standards-and-best-practices]] — Kantara/ISO 29184 & 27560, GDPR, DEPA/Account Aggregator, DCI+OIDC alignment
- [[source-gitbook-consent-management-partner-integration-guide]] — partner-side integration walkthrough
- [[source-gitbook-consent-management-partner-portal]] — Partner Consent Portal web application
- [[source-gitbook-consent-management-design-exchange-consent-tokens]] — Agri Stack exchange/token mode

## Variants and decisions

**PDP/PEP split, not embedded enforcement**: The consent policy engine is not bundled into registries. A registry that embeds its own policy logic is not a PEP in this model. The benefit is a single enforcement point across all registries; the cost is an in-cluster service call on every partner request.

**Multiple `/validate` modes**: The PDP hot path handles five distinct consent presentation modes: (1) partner-signed JWS (standard); (2) stored-consent artefact lookup by ID; (3) subject-based lookup; (4) Agri Stack exchange/token mode where CM issues short-lived tokens and registries verify them without a further CM call; (5) caller-terms mode where a calling composite sets the purpose and scope ceiling rather than reading PM policy. The inline docstring in `verification_controller.py` is the normative specification for all five modes.

**Two assisted consent scenarios**: The Partner Portal API (Keycloak partner realm) supports two in-person consent collection sub-scenarios: evidence-based (partner staff upload a scanned signed form; staff approvers in CM's Staff API review and approve/reject before activation) and in-session eSignet authentication (subject authenticates via eSignet in real time and the consent is activated immediately without a staff approval step). Both scenarios go through `partner_portal_controller.py`; the in-session path completes via `/consent/v1/partner-portal/consent-requests/{id}/confirm`.

**Self-verifying receipts and packaged consent records**: Consent receipts are JWS documents signed by CM's own key; published at `/.well-known/jwks.json` for offline verification. Partners can also download a CM-signed ZIP (`packaged consent record`) from the Partner Portal as their own record of the consent artefact.

**GDPR data-subject rights via Subject API**: `/consent/v1/my/` exposes right of access (list own consents, download receipts) and right to withdraw (self-revoke). Disabled by default in the Helm chart; must be explicitly enabled at deployment time for environments with public beneficiary-facing APIs.

**Decisions audit**: `GET /consent/v1/decisions` (admin-only via `decisions_controller.py`) exposes the full decision log filterable by partner and decision outcome, supporting compliance review.

**Key separation — CM vs Partner Management**: CM holds no partner keys; partner public keys live in Partner Management and are fetched at decision time. Key rotation in PM takes effect immediately without CM redeployment. The CM owns only its own signing key (a `.p12` PKCS#12 keystore). This key ownership separation is a deliberate security design — see [[source-gitbook-consent-management-design-security-and-trust]].

**Three trust realms**: The Partner Portal API trusts Keycloak partner-realm tokens scoped to a `partner_id`. The Staff API trusts Keycloak staff-realm tokens with approver or admin roles. The Verification API trusts partner-signed JWS and mTLS — deliberately Keycloak-free. Mixing these trust boundaries is not supported.

## Related concepts

- [[concept-consent-enforcement]]
- [[concept-approval-workflow]]
- [[concept-openg2p-security]]
