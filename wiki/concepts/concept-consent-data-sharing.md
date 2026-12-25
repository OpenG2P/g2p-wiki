---
title: Consent and Data-Sharing Enforcement
type: concept
slug: concept-consent-data-sharing
sources:
  - raw/repos/consent-manager/README.md
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/consent_verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - raw/repos/consent-manager/docker-compose.yml
related:
  - entity-consent-manager
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - concept-openg2p-security
  - concept-openg2p-modules
  - concept-consent-enforcement
  - comparison-openagristack-architecture
tags:
  - consent
  - pdp
  - pep
  - data-sharing
  - gdpr
  - partner
  - privacy
  - jws
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/consent_verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/docker-compose.yml
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P's data-sharing model uses a Policy Decision Point / Policy Enforcement Point (PDP/PEP) split to enforce consent before releasing registrant data to external partners. The **Consent Manager (CM)** is the PDP — it evaluates whether a partner has valid consent to access a subject's data at the requested scope. Each **Registry** is the PEP — it holds the data and calls the CM before releasing it. No registry releases data without a valid CM decision. The CM itself does not hold partner records or access policies; it reads those from Partner Management and intersects them with stored or presented consent at decision time.

Consent can originate through three paths: (1) a subject self-serves via OIDC (eSignet), (2) a partner user collects consent in-person using the Partner Consent Portal (assisted/paper path), or (3) the lifecycle API creates it programmatically (staff or service-to-service). Once a ConsentArtefact is granted, the partner presents it as a JWS in each data request or references it by ID. The technical enforcement mechanism — the `/validate` endpoint, its five modes, self-verifying receipts, and fail-closed defaults — is documented in [[concept-consent-enforcement]]; this page covers the broader governance model.

## Where it appears

**Core implementation:**
- [[entity-consent-manager]] — the full service: Verification API (PDP hot path), Partner Portal API (assisted consent scenarios), Staff API (review inbox and decisions audit), Lifecycle API (programmatic origination), Subject API (GDPR data-subject self-service), JWKS endpoint. Covered in depth in [[source-gitbook-consent-management-design-architecture]], [[source-gitbook-consent-management-design-verification-and-enforcement]], and [[source-gitbook-consent-management-design-consent-lifecycle]].

**Callers (PEPs) and their consent posture:**
- [[entity-farmer-registry]] — the DCI partner search endpoint calls the CM for consent validation before returning farmer data. `consentEnforcementEnabled` and `partnerSignatureValidationEnabled` are both fail-closed by default. `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE` maps the subject ID type (e.g., farmer FAN/UIN to the consent artefact's subject identifier).
- [[entity-agents-registry]] — consent enforcement is explicitly **disabled** by design. Agents are institutional records managed by program staff, not user-consented personal data. Partner signature validation remains on so inbound data sources are still authenticated.
- [[entity-crop-sown-registry]] — inherits the platform's consent enforcement path. The subject-ID type mapping is configured as `UIN → FAYDA_FAN` (an Ethiopia-specific default reflecting MOSIP/Fayda identity integration).
- [[entity-disability-registry]] — the SPDCI disability endpoints call the CM. `get-disability-status` computes live certificate expiry rather than relying on stored status — a deliberate workaround for a known platform gap where the Jinja template renderer does not receive a current date, so stored status alone cannot reflect a certificate that has since expired.

**OpenAgriStack multi-registry consent:**
In the OpenAgriStack multi-department model, consent is obtained once at the Exchange level. The Exchange Consent Manager issues short-lived consent tokens; individual department CMs validate these tokens rather than re-collecting consent. See [[source-gitbook-consent-management-design-exchange-consent-tokens]] and [[source-gitbook-open-agri-stack-architecture-consent]] for the architecture. The [[comparison-openagristack-architecture]] page covers the full Exchange structure.

**Partner-facing documentation:**
- [[source-gitbook-consent-management-partner-portal]] — Partner Consent Portal workflow for in-person assisted consent
- [[source-gitbook-consent-management-partner-integration-guide]] — end-to-end guide for a partner integrating with a consent-enforced registry
- [[source-gitbook-consent-management-design-standards-and-best-practices]] — alignment with Kantara Consent Receipt v1.1 / ISO/IEC 29184 & 27560, GDPR, DEPA / Account Aggregator, and DCI + OAuth2 / OIDC

## Variants and decisions

**Registries decide their own enforcement posture:** The `consentEnforcementEnabled` and `partnerSignatureValidationEnabled` flags at the registry level mean each registry independently opts in or out of CM enforcement. The platform's default is fail-closed for both; turning either off is an explicit operator decision. The agents-registry opt-out is intentional (institutional records vs personal data); the disability-registry opt-in is mandatory (health data under SPDCI).

**Three origination paths serve different field scenarios:** Self-service via OIDC covers urban, digitally-literate subjects with smartphone access. The Partner Consent Portal (assisted path) covers rural or low-literacy beneficiaries whose bank branch employee collects and uploads a signed paper form for staff review. The programmatic Lifecycle API covers batch onboarding and service-to-service scenarios. All three paths produce the same `ConsentArtefact` that the PDP validates identically.

**Subject self-revocation vs staff-initiated revocation:** Subjects can revoke via the Subject API (`/consent/v1/my`), scoped to their own artefacts with a 403 on mismatch. Staff can revoke on a subject's behalf via the Staff API when the subject contacts the operating organisation rather than self-serving. Both paths update `ConsentArtefact.revoked_at` and invalidate the artefact at the next `/validate` call.

**OpenAgriStack exchange model vs bilateral model:** In a bilateral deployment (registry + CM + Partner Management), each partner–registry pair requires its own consent artefact. In the OpenAgriStack Exchange model, one consent covers a named purpose across multiple registries in a single request; the Exchange-level CM issues tokens that each department registry's CM validates without re-collecting consent. This avoids consent fatigue but requires the Exchange infrastructure.

**GDPR data-subject rights surface:** The Subject API (`/consent/v1/my`) exposes GDPR access and withdrawal rights. It is **off by default** in the helm chart and must be explicitly enabled at deployment time, as it requires a beneficiary-facing authentication path. See [[source-gitbook-consent-management-api-subject-api]].

**CM owns no partner records:** All partner identity, signing keys, and access policies live in Partner Management. The CM reads PM live at every decision. Revoking a partner in PM immediately invalidates their future `/validate` calls even if existing ConsentArtefacts remain in place. See [[source-gitbook-consent-management-design-partner-management-integration]].

## Related concepts

- [[concept-consent-enforcement]] — the technical PDP/PEP enforcement mechanism: the `/validate` endpoint, its five validation modes, self-verifying receipts, and fail-closed defaults
- [[concept-openg2p-security]] — JWS signing, mTLS, and fail-closed defaults are security design decisions enforced here
- [[concept-openg2p-modules]] — Registry (PEP) and Consent Manager (PDP) are two of the core OpenG2P modules
