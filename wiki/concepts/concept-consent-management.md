---
title: Consent Management — PDP/PEP Architecture
type: concept
slug: concept-consent-management
sources:
  - raw/repos/consent-manager/README.md
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - raw/repos/commons/README.md
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/change-request-approved.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/change-request-created.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/change-request-rejected.html
related:
  - entity-consent-manager
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-approval-workflow
  - entity-farmer-registry
  - entity-disability-registry
  - entity-crop-sown-registry
  - entity-agents-registry
tags:
  - consent
  - pdp
  - pep
  - data-sharing
  - gdpr
  - partner-management
  - privacy
  - openagristack
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/change-request-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/change-request-created.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/change-request-rejected.html
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

The **Consent Manager (CM)** is OpenG2P's Policy Decision Point (PDP) for outbound data sharing from registries. It holds subject consent, enforces partner access policies sourced from Partner Management, and returns effective data scopes to calling registries (the Policy Enforcement Points / PEPs). The core interaction pattern is: a registry receives a partner data request → the registry forwards it to the CM's `/validate` endpoint → the CM evaluates consent and policy → the CM returns a permit or deny with reason code and effective scopes → the registry enforces the decision before releasing any data. The CM owns no partner records — partner identity, keys, and policies live exclusively in Partner Management (PM).

## Where it appears

**The enforcement path (hot path):**

Registries call `POST /consent/v1/validate` before releasing data. This endpoint handles multiple consent presentation modes:

| Mode | What the partner presents |
|---|---|
| JWS consent | Partner-signed consent JWS; CM validates key (from PM) and consent terms |
| Stored consent by ID | A consent artefact ID; CM looks up stored consent |
| Subject-based lookup | Subject identity; CM finds active consent for that subject and partner |
| Agri Stack exchange mode | CM issues a short-lived consent token; subsequent registry calls use the token |
| Caller-terms mode | The calling composite sets the purpose and scope ceiling rather than reading PM policy |

The `/validate` endpoint's inline docstring in `verification_controller.py` is noted as the normative specification — the most semantically dense endpoint in the CM codebase. See [[source-gitbook-consent-management-design-verification-and-enforcement]] and [[source-gitbook-consent-management-api-verification-api]].

**Consent origination paths:**

Two origination paths exist:

1. **Partner Consent Portal** (assisted, in-person): A partner staff member initiates consent on behalf of a subject via the web app at `partner-consent-portal.<baseDomain>`. Two scenarios:
   - *Evidence-based*: Partner uploads a signed consent form; staff approvers review and approve.
   - *In-session confirmation*: Subject authenticates via eSignet and immediately approves consent; no staff review step needed. ([[source-gitbook-consent-management-partner-portal]])

2. **Lifecycle API** (programmatic): Direct consent creation, subject OIDC authentication, approval, denial, and revocation. Used for service-to-service and staff-portal-backend integration. ([[source-gitbook-consent-management-api-consent-lifecycle-api]])

**Subject self-service (`/consent/v1/my`):**

GDPR data-subject rights: list own consents, get one, download a receipt, self-revoke. Caller is authenticated as the subject (403 on mismatch). **Disabled by default** in Helm chart; must be explicitly enabled at deployment time. ([[source-gitbook-consent-management-api-subject-api]])

**Citizen notification events (from [[entity-commons]] email templates):**

Commons-base bundles 5 Novu email templates for citizen-facing workflows provisioned at infrastructure time:
- `change-request-created` — notifies subject when a change request is submitted
- `change-request-approved` — notifies subject of approval
- `change-request-rejected` — notifies subject of rejection
- `intake-form-submission-created` — notifies on intake form submission
- `intake-form-submission-approved` — notifies on intake form approval

**Registry integration (PEP side):**

Registries that enable consent (Farmer, Disability, Crop Sown by default; Agents explicitly disabled) integrate at the DCI partner search endpoint (`POST /dci/registry/sync/search`). The registry forwards the request to the CM; the CM returns permit or deny; the registry enforces it. Consent enforcement and partner signature validation are independent flags — Agents Registry disables consent but keeps signature validation on. ([[source-gitbook-consent-management-design-registry-integration]])

**OpenAgriStack multi-department consent:**

In the OpenAgriStack Exchange architecture, a partner obtains consent at the Exchange layer (the Exchange's own CM). But each department registry still enforces consent at its own boundary through its own CM. The Exchange CM issues a consent token that the Composite forwards to each department registry's CM, which validates the token against its own JWKS rather than re-requiring full partner authentication. ([[source-gitbook-consent-management-design-exchange-consent-tokens]], [[source-gitbook-open-agri-stack-architecture-consent]])

**Standards alignment:**

The CM design is explicitly measured against: Kantara Consent Receipt v1.1 / ISO/IEC 29184 & 27560, GDPR, DEPA / Account Aggregator, and DCI + OAuth2 / OIDC. See [[source-gitbook-consent-management-design-standards-and-best-practices]].

## Variants and decisions

**CM owns no partner records**: Partner Management is the sole source of truth for partner identity and signing keys. Updating a partner's key in PM immediately applies to all CM `/validate` decisions without touching the CM.

**Public JWKS endpoint**: `GET /.well-known/jwks.json` lets any party verify CM-issued consent tokens without calling the CM. This enables partner systems to perform offline token verification and decouples partner verification from CM availability.

**Effective scopes are the intersection of three ceilings**: what the partner's PM policy permits, what the subject consented to, and (in caller-terms mode) what the calling composite specified. No single party can expand beyond its authorised ceiling.

**Consent is not enforced by Agents Registry by design**: Agents are institutional records managed by program staff, not user-consented data shared with external partners. Partner signature validation remains on to authenticate inbound data sources. This is a documented design decision in [[entity-agents-registry]], not a misconfiguration.

**Deployment**: The CM is a single image serving up to three API audiences from different ingress paths. The beneficiary (Subject) API is off by default; the staff and partner APIs are on by default. See [[source-gitbook-consent-management-deployment-readme]].

## Related concepts

- [[entity-consent-manager]] — the full entity page with data model and state machine
- [[concept-openg2p-security]] — CM is a core data-sharing security control
- [[concept-approval-workflow]] — AWE gates record changes; CM gates data sharing — the two trust controls that bracket registry operations
- [[concept-openg2p-modules]] — which registries enable consent enforcement
