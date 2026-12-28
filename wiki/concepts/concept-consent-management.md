---
title: Consent Management — Concept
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
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
related:
  - entity-consent-manager
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-openg2p-platform
tags:
  - consent
  - gdpr
  - pdp
  - pep
  - data-sharing
  - jws
  - openagristack
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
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
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

Consent Management in OpenG2P is the mechanism by which a subject's (beneficiary's) permission is obtained, stored, enforced, and audited before any external partner receives data from a registry. The Consent Manager (CM) acts as the Policy Decision Point (PDP); registries are Policy Enforcement Points (PEPs) that call the CM's `POST /consent/v1/validate` endpoint before releasing data. The CM evaluates the partner-signed consent JWS or stored consent against the partner's access policy in Partner Management, intersects effective data scopes, records a decision, and returns permit or deny with reason code. Consent artefacts are cryptographically signed (JWS); subjects can self-revoke via GDPR data-subject endpoints; staff can initiate revocations. The design aligns with GDPR, Kantara Consent Receipt v1.1, ISO/IEC 29184/27560, DEPA/Account Aggregator, and DCI standards.

## Where it appears

**Service implementation:**
- [[entity-consent-manager]] — ~30 routes across 8 controllers across three distinct trust realms (partner, staff, subject); JWS-signed artefacts; JWKS endpoint; assisted consent scenarios (evidence-based and in-session via eSignet); Partner Consent Portal; staff approval inbox; GDPR subject self-service. API details in controller `__init__.py` files; no OpenAPI spec file was present in the ingested structural files.

**Documentation:**
- [[source-gitbook-consent-management-readme]] — CM as PDP overview; Partner Management (PM) owns partners and keys; CM reads PM at validation time.
- [[source-gitbook-consent-management-design-architecture]] — PDP/PEP split; `/validate` as the enforcement hot path; registry as PEP calling CM as PDP.
- [[source-gitbook-consent-management-design-verification-and-enforcement]] — `POST /consent/v1/validate` semantics; five decision modes (JWS consent, stored consent by ID, subject-based lookup, exchange/token mode, caller-terms mode).
- [[source-gitbook-consent-management-design-consent-lifecycle]] — two consent origination paths: Partner Consent Portal (assisted, in-person) and origination API (subject self-serves via OIDC). Revocation and expiry mechanisms shared by all consents.
- [[source-gitbook-consent-management-design-data-model]] — five core stored entities: `ConsentArtefact`, `AuthContext`, `ConsentReceipt`, `AssistedConsentRequest`, `Evidence`.
- [[source-gitbook-consent-management-design-security-and-trust]] — three keyholders: partners (keys in Partner Management), CM itself (.p12 PKCS#12 keystore), OIDC Provider.
- [[source-gitbook-consent-management-design-standards-and-best-practices]] — GDPR, Kantara, DEPA/Account Aggregator, DCI alignment.
- [[source-gitbook-consent-management-partner-integration-guide]] — partner calls the registry (the PEP), not the CM directly.
- [[source-gitbook-consent-management-partner-portal]] — Partner Consent Portal at `https://partner-consent-portal.<baseDomain>`; partner staff collect, track, and download proof of subject consents.
- [[source-gitbook-consent-management-api-verification-api]] — Verification API (the hot path); cluster-internal, no Keycloak auth (network-layer security via Istio mTLS).

**Integration points:**
- [[entity-agents-registry]] — explicitly disables consent enforcement (`consentEnforcement: false`). Agent records are institutional, not user-consented. Partner signature validation is kept on.
- [[source-gitbook-open-agri-stack-architecture-consent]] — in OpenAgriStack, a single consent at the Exchange layer covers a purpose and carries grants per registry; the Exchange issues consent tokens so department CMs are not called on every request.
- [[source-gitbook-consent-management-design-exchange-consent-tokens]] — Exchange Consent Token pattern for multi-department deployments (OpenAgriStack).
- [[source-gitbook-consent-management-design-registry-integration]] — how a registry (PEP) integrates; the DCI partner search endpoint carries the consent material; the registry forwards to CM's `/validate` and enforces the returned scope.

## Variants and decisions

**Three `/validate` modes**: (1) Partner presents a JWS-signed consent artefact — CM verifies signature against keys in PM, checks validity, returns effective scopes. (2) Partner provides a consent ID — CM looks up the stored artefact and applies the same checks. (3) Exchange/token mode — CM issues a short-lived consent token; subsequent calls present the token instead of the full artefact. A fourth mode (`caller-terms`) lets a composite service set the purpose and scope ceiling rather than reading PM policy.

**Two assisted consent paths**: (a) Evidence-based — partner uploads a scanned signed form; staff approves via the approval inbox (manual review step required before consent is active). (b) In-session — subject authenticates via eSignet in real time; CM immediately issues artefact (no staff approval needed).

**Consent enforcement optional per registry**: Any registry whose subjects are staff or whose data is institutional (not personal) can disable consent enforcement entirely while keeping partner signature validation. This is the choice made in [[entity-agents-registry]].

**CM owns no partner records**: Partner keys and access policies are entirely in Partner Management (PM). The CM reads PM at validation time — separation of concerns, but it creates a runtime dependency on PM availability.

**JWKS endpoint public**: `GET /.well-known/jwks.json` is public so any party can verify CM-issued consent tokens and receipts without trusting the network or calling the CM. This is a deliberate trust architecture choice.

## Related concepts

- [[entity-consent-manager]]
- [[concept-openg2p-modules]]
- [[concept-openg2p-security]]
