---
title: Consent Enforcement (PDP/PEP Model)
type: concept
slug: concept-consent-enforcement
sources:
  - raw/repos/consent-manager/README.md
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/consent_verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - raw/repos/farmer-registry/README.md
related:
  - entity-consent-manager
  - entity-farmer-registry
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-consent-data-sharing
tags:
  - consent
  - pdp
  - pep
  - data-sharing
  - gdpr
  - jws
  - privacy
created: 2026-07-20T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/consent_verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P enforces data-sharing consent through a Policy Decision Point / Policy Enforcement Point (PDP/PEP) split. The Consent Manager ([[entity-consent-manager]]) is the PDP: it is the single authority on whether a given data-sharing request is authorised. Registries (e.g., [[entity-farmer-registry]]) are PEPs: they hold the data but never interpret consent themselves. When an external partner makes a registry query, the registry forwards the partner-embedded consent object to the CM's `/validate` endpoint and releases data only if CM returns `allow`. No data leaves a registry without a positive CM decision. The PDP hot path is deliberately Keycloak-free — trust comes from the partner-signed JWS and mTLS at the network layer, not from token introspection, so a Keycloak outage cannot block registry lookups.

## Where it appears

- **[[entity-consent-manager]]** — the PDP service. Owns consent artefacts, receipts, partner policy bindings, and the decisions audit log. Five consent validation modes in `POST /consent/v1/validate`. JWKS endpoint at `/.well-known/jwks.json` for offline receipt verification. The normative enforcement spec is the inline docstring in `consent_verification_controller.py`; full route list in [`controllers/__init__.py`](https://github.com/OpenG2P/consent-manager/blob/develop/backend/src/openg2p_consent_manager/controllers/__init__.py).
- **[[entity-farmer-registry]]** — PEP for farmer data. `consentEnforcementEnabled` controls whether the PEP calls CM; `partnerSignatureValidationEnabled` controls whether the partner's JWS is verified against Partner Management. Both default fail-closed. `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE` configures the subject ID type mapping.
- **[[source-gitbook-consent-management-design-architecture]]** — PDP/PEP model overview; one CM per environment shared across registries; architectural diagram
- **[[source-gitbook-consent-management-design-verification-and-enforcement]]** — primary enforcement flow: partner-signed JWS → PEP → CM validate → allow/deny
- **[[source-gitbook-consent-management-api-verification-api]]** — the Keycloak-free PDP hot path; multiple validation modes documented
- **[[source-gitbook-consent-management-design-registry-integration]]** — the PEP integration point: DCI search endpoint carrying the embedded consent object

## Variants and decisions

**Partner-signed JWS, not user-delegated tokens:** A partner signs the consent object using its own private key; the CM verifies the signature against public keys retrieved live from Partner Management. This is machine-to-machine trust — no user session token is involved in the PDP hot path. A Keycloak outage therefore cannot block registry data lookups.

**Five `/validate` modes:** The endpoint handles five distinct consent presentation modes: (1) partner-signed JWS (the standard path); (2) stored-consent artefact lookup by ID; (3) subject-based lookup; (4) Agri Stack exchange/token mode where the CM issues short-lived consent tokens and registries verify them without calling CM again; (5) caller-terms mode where the calling composite sets the purpose and scope ceiling rather than reading a Partner Management policy. This flexibility accommodates bilateral registry queries, multi-registry Exchange architectures, and composite deployments through one endpoint.

**Self-verifying receipts:** Consent receipts are JWS documents signed by the CM's own private key. The CM publishes its public key at `/.well-known/jwks.json`. Any party can verify a receipt offline without calling CM, reducing CM load for downstream receipt checks.

**Fail-closed defaults:** Both signature validation and consent enforcement default to fail-closed at the registry's Partner API. Disabling either is an explicit operator act (`partnerSignatureValidationEnabled: false`, `consentEnforcementEnabled: false`). The registry rejects partner requests rather than permitting them when enforcement is misconfigured — a deliberate safety posture for health and financial data.

**Effective scope intersection:** At `/validate`, the CM intersects three inputs: (a) the scopes the partner requested in the consent object; (b) the scopes the subject actually granted in the ConsentArtefact; (c) the partner's maximum allowed scopes as defined in Partner Management. The registry receives only the intersection — it can never release more than the smallest of these three bounds.

**CM owns no partner records:** The CM defers entirely to Partner Management for partner identity, signing keys, and access policies. Revoking a partner in PM immediately makes their future `/validate` calls fail even if existing ConsentArtefacts were not explicitly revoked — the CM always reads PM live at decision time.

## Related concepts

- [[concept-consent-data-sharing]] — the broader data-sharing governance model: which registries enforce consent and which don't, the three consent origination paths, OpenAgriStack multi-registry exchange model, and GDPR rights surface
- [[concept-openg2p-security]] — JWS signing, mTLS, and fail-closed defaults are core security design decisions
- [[concept-openg2p-modules]] — Registry (PEP) and Consent Manager (PDP) are two of the core modules
