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
  - raw/repos/farmer-registry/README.md
  - raw/repos/agents-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/disability-registry/README.md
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
updated: 2026-12-28T00:00:00.000Z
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
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P's data-sharing model uses a Policy Decision Point / Policy Enforcement Point (PDP/PEP) split to enforce consent before releasing registrant data to external partners. The **Consent Manager (CM)** is the PDP — it evaluates whether a partner has valid consent to access a subject's data at the requested scope. Each **Registry** is the PEP — it holds the data and calls the CM before releasing it. No registry releases data without a valid CM decision. The CM itself does not hold partner records or access policies; it reads those from Partner Management and intersects them with stored or presented consent at decision time. Consent can originate through three paths: (1) a subject self-serves via OIDC (eSignet), (2) a partner user collects consent in-person using the Partner Consent Portal (assisted/paper path), or (3) the lifecycle API creates it programmatically (staff or service-to-service). The technical enforcement mechanism — the `/validate` endpoint, its five modes, self-verifying receipts, and fail-closed defaults — is documented in [[concept-consent-enforcement]]; this page covers the broader governance model and how individual registries implement the PEP side.

## Where it appears

**Core implementation:**
- [[entity-consent-manager]] — the full service: Verification API (PDP hot path, ~8 routes in `verification_controller.py` and `consent_verification_controller.py`), Partner Portal API (assisted consent: evidence upload, subject-auth via eSignet, submission, cancel), Staff API (review inbox, decisions audit, staff-initiated revocations), Lifecycle API (programmatic origination), Subject API (GDPR data-subject self-service: list/get/receipt/revoke own consents), and JWKS endpoint. Covered in depth in [[source-gitbook-consent-management-design-architecture]], [[source-gitbook-consent-management-design-verification-and-enforcement]], and [[source-gitbook-consent-management-design-consent-lifecycle]].

**Callers (PEPs) and their consent posture:**

- [[entity-farmer-registry]] — the DCI partner search endpoint calls the CM for consent validation before returning farmer data. `consentEnforcementEnabled` and `partnerSignatureValidationEnabled` are both fail-closed by default. `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE` maps the subject ID type (e.g., farmer FAN/UIN to the consent artefact's subject identifier). Full integration pattern documented in [[source-gitbook-consent-management-design-registry-integration]].

- [[entity-agents-registry]] — consent enforcement is explicitly **disabled** by design. Agents are institutional records managed by program staff, not user-consented personal data. Partner signature validation remains on so inbound data sources are still authenticated. This is the only OpenG2P registry in the current entity set where the PEP role is intentionally vacated.

- [[entity-crop-sown-registry]] — inherits the platform's consent enforcement path. The subject-ID type mapping is configured as `UIN → FAYDA_FAN` (an Ethiopia-specific default reflecting MOSIP/Fayda identity integration).

- [[entity-disability-registry]] — the SPDCI disability endpoints call the CM. The `get-disability-status` endpoint (`POST /dci/registry/sync/get-disability-status`) computes live certificate expiry rather than relying on a stored status value — a workaround for a known platform limitation where the Jinja template renderer does not receive a current date. All three SPDCI disability endpoints (get-disability-status, get-disability-details, get-disability-support) reuse the platform's existing signature and consent checks without duplicating them.

**OpenAgriStack exchange mode:**
In multi-department OpenAgriStack deployments, consent is managed once at the Exchange layer (`agrix`) rather than individually at each department registry. The Exchange Consent Manager issues short-lived consent tokens; each department registry then verifies those tokens without calling its own CM again. This is the "Agri Stack exchange/token mode" in the CM's five validation modes. See [[source-gitbook-consent-management-design-exchange-consent-tokens]] and [[source-gitbook-open-agri-stack-architecture-consent]].

## Variants and decisions

**Assisted vs. self-service consent origination.** The Partner Portal (assisted) path is for in-person scenarios where a partner employee (e.g., a bank branch agent) collects consent from a subject who cannot or will not use the digital self-service path. Evidence (e.g., a scanned signed form) is uploaded; a staff approver reviews the inbox and activates the consent. The OIDC (eSignet) self-service path is for subjects who can authenticate digitally. The lifecycle API is for service-to-service scenarios where a composite or integration layer needs to originate consent programmatically. All three paths produce the same `ConsentArtefact` object; the PEP enforcement path does not distinguish between origination methods.

**Fail-closed enforcement flags.** Each registry deployment controls `consentEnforcementEnabled` and `partnerSignatureValidationEnabled` independently. Both default to fail-closed: if the CM is unreachable or returns deny, the registry does not release data. Registry operators can open one or both flags for specific deployment contexts (e.g., internal integrations where signatures are not issued). The agents-registry is the documented case where consent enforcement is intentionally off.

**Subject ID type mapping.** The `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE` environment variable tells the PEP how to look up the consent artefact by subject: a farmer's UIN, a disability subject's national ID, etc. The mapping is registry-specific and country-pack-specific; deployments that use different national ID schemes must configure this explicitly. The crop-sown-registry uses `UIN → FAYDA_FAN` as an Ethiopia-specific default.

**Staff review path for paper consent.** When a partner uploads a paper consent form, the CM places the request in a staff review inbox. The staff approver can inspect the uploaded evidence, review the subject's authentication record (if the subject authenticated via eSignet in the same session), and approve or reject. This creates a human-in-the-loop for consent quality assurance in environments where digital self-service cannot be assumed.

**Partner Management integration.** The CM owns no partner records or access policies. At every `/validate` call it fetches the partner's signing key from Partner Management (PM) to verify the JWS, and reads the partner's scope policy from PM to compute the effective data scopes. The intersection of `requested_scopes` and `partner_policy_scopes` is what flows to the registry. See [[source-gitbook-consent-management-design-partner-management-integration]].

**GDPR data-subject rights via Subject API.** The `/consent/v1/my` endpoint group gives subjects access to their own consents: list, get, download a receipt, and self-revoke. This endpoint group is off by default (`beneficiaryApiEnabled: false`) and must be explicitly enabled at deployment time. It is intended for environments with a beneficiary-facing portal.

## Related concepts

- [[concept-consent-enforcement]] — the technical enforcement mechanism: five validation modes, Keycloak-free hot path, self-verifying receipts, fail-closed defaults
- [[concept-openg2p-security]] — PDP/PEP split as a security control; JWS-based partner authentication; cryptographic receipt verification
- [[concept-openg2p-modules]] — the platform modules that act as PEPs (registries) or consume the PDP output
