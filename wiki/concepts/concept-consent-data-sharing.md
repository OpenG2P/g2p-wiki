---
title: Consent and Data-Sharing Enforcement
type: concept
slug: concept-consent-data-sharing
sources:
  - raw/repos/consent-manager/README.md
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - raw/repos/consent-manager/docker-compose.yml
related:
  - entity-consent-manager
  - entity-farmer-registry
  - entity-agents-registry
  - concept-openg2p-security
  - concept-openg2p-modules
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
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/docker-compose.yml
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P's data-sharing model uses a Policy Decision Point / Policy Enforcement Point (PDP/PEP) split to enforce consent before releasing registrant data to external partners. The **Consent Manager (CM)** is the PDP — it evaluates whether a partner has valid consent to access a subject's data at the requested scope. The **Registry** is the PEP — it holds the data and calls the CM before releasing it. No registry releases data without a valid CM decision. The CM itself does not hold partner records or access policies; it reads those from Partner Management and intersects them with stored or presented consent at decision time.

Consent can originate through three paths: (1) a subject self-serves via OIDC (eSignet), (2) a partner user collects consent in-person using the Partner Consent Portal (assisted/paper path), or (3) the lifecycle API creates it programmatically (staff or service-to-service). Once a ConsentArtefact is granted, the partner presents it as a JWS in each data request or references it by ID.

## Where it appears

**Core implementation:**
- [[entity-consent-manager]] — the full service: Verification API (PDP hot path), Partner Portal API, Staff API, Lifecycle API, Subject API, JWKS endpoint

**Callers (PEPs):**
- [[entity-farmer-registry]] — the DCI partner search endpoint calls the CM for consent validation before returning farmer data. Consent subject-ID type is mapped via `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE`.
- [[entity-agents-registry]] — consent enforcement is explicitly **disabled**. Partner signature validation remains on (inbound sources are authenticated), but no consent check is performed. This is by design: agents are institutional records managed by program staff, not user-consented personal data.
- [[entity-crop-sown-registry]] — inherits the platform's consent enforcement path with `UIN → FAYDA_FAN` ID type mapping.
- [[entity-disability-registry]] — the SPDCI disability endpoints call the CM; `get-disability-status` computes live certificate expiry rather than relying on stored status (a workaround for a known platform gap where the Jinja template renderer does not receive a current date).

**OpenAgriStack multi-registry consent:**
In the OpenAgriStack multi-department model, consent is obtained once at the Exchange level. The Exchange Consent Manager issues short-lived consent tokens; individual department CMs validate these tokens rather than re-collecting consent. See [[comparison-openagristack-architecture]] and [[source-gitbook-consent-management-design-exchange-consent-tokens]].

**Documentation sources:**
- [[source-gitbook-consent-management-design-architecture]] — PDP/PEP model overview
- [[source-gitbook-consent-management-design-verification-and-enforcement]] — `/validate` endpoint semantics
- [[source-gitbook-consent-management-design-consent-lifecycle]] — origination paths and revocation
- [[source-gitbook-consent-management-design-standards-and-best-practices]] — Kantara, GDPR, DEPA alignment
- [[source-gitbook-consent-management-partner-integration-guide]] — partner integration walkthrough

## Variants and decisions

**PDP modes at `/validate`:**
1. **JWS mode** — partner presents a signed consent JWS; CM verifies signature and evaluates scopes
2. **Stored consent lookup** — partner presents a consent artefact ID; CM looks up stored consent
3. **Subject-based lookup** — CM searches for valid consent by subject ID
4. **Exchange/token mode** (OpenAgriStack) — CM issues short-lived consent tokens; registries verify these tokens on each call
5. **Caller-terms mode** — the calling Composite sets the purpose and scope ceiling; CM treats those as the ceiling for intersection rather than reading PM policy

**Consent off by design (Agents Registry):**
[[entity-agents-registry]] is the only domain registry that disables consent enforcement. The rationale is that agents are institutional records (staff data, not beneficiary data) managed by program administrators, so GDPR-style subject consent is not applicable.

**Subject API as optional GDPR surface:**
The Subject API (`/consent/v1/my`) is off by default in the Helm chart. Enabling it allows beneficiaries to exercise GDPR data-subject rights (access and withdrawal) directly via the beneficiary portal.

**Standards alignment:**
The CM design is measured against Kantara Consent Receipt v1.1, ISO/IEC 29184 & 27560, GDPR, DEPA/Account Aggregator, and DCI + OAuth2/OIDC. See [[source-gitbook-consent-management-design-standards-and-best-practices]].

## Related concepts

- [[concept-openg2p-security]]
- [[concept-openg2p-modules]]
- [[entity-consent-manager]]
- [[comparison-openagristack-architecture]]
- [[concept-approval-workflow-engine]]
