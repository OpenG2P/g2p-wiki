---
title: Consent Enforcement (PDP/PEP Model)
type: concept
slug: concept-consent-enforcement
sources:
  - raw/repos/consent-manager/README.md
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - raw/repos/farmer-registry/README.md
related:
  - entity-consent-manager
  - entity-farmer-registry
  - entity-awe
  - concept-partner-signing
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-consent-management
tags:
  - consent
  - pdp
  - pep
  - data-sharing
  - gdpr
  - jws
  - privacy
created: 2026-07-20T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P enforces data-sharing consent through a Policy Decision Point / Policy Enforcement Point (PDP/PEP) split. The Consent Manager ([[entity-consent-manager]]) is the PDP: it is the single authority on whether a given data-sharing request is authorised. Registries (e.g., Farmer Registry, Social Registry) are PEPs: they hold the data but never interpret consent themselves. When an external partner makes a registry query, the registry forwards the partner-embedded consent object to the CM's `/validate` endpoint and releases data only if CM returns `allow`. No data leaves a registry without a positive CM decision. The PDP hot path is deliberately Keycloak-free — trust comes from the partner-signed JWS and mTLS at the network layer, not from token introspection, so a Keycloak outage cannot block registry lookups.

## Where it appears

- **[[entity-consent-manager]]** — the PDP service; owns consent artefacts, receipts, partner policy bindings, and the decisions audit log; five consent validation modes in `POST /consent/v1/validate`; JWKS endpoint at `/.well-known/jwks.json` for offline receipt verification
- **[[entity-farmer-registry]]** — PEP for farmer data; `consentEnforcementEnabled` controls enforcement; `partnerSignatureValidationEnabled` controls signing verification; both default fail-closed
- **[[source-gitbook-consent-management-design-architecture]]** — PDP/PEP model; one CM per environment shared across registries; architectural diagram
- **[[source-gitbook-consent-management-design-verification-and-enforcement]]** — primary enforcement flow: partner-signed JWS → PEP → CM validate → allow/deny
- **[[source-gitbook-consent-management-api-verification-api]]** — the Keycloak-free PDP hot path; multiple validation modes documented
- **[[source-gitbook-consent-management-design-registry-integration]]** — the PEP integration point: DCI search endpoint carrying embedded consent object

## Variants and decisions

**Partner-signed JWS, not user-delegated tokens**: A partner signs the consent object using its own private key; the CM verifies the signature against public keys retrieved live from Partner Management. This is machine-to-machine trust — no user session token is involved in the PDP hot path.

**Multiple `/validate` modes**: The endpoint handles five distinct consent presentation modes: (1) partner-signed JWS (the standard path); (2) stored-consent artefact lookup by ID; (3) subject-based lookup; (4) Agri Stack exchange/token mode where CM issues short-lived consent tokens and registries verify them without calling CM again; (5) caller-terms mode where the calling composite sets the purpose and scope ceiling rather than reading a Partner Management policy. This flexibility accommodates bilateral registry queries, multi-registry Exchange architectures, and composite deployments through one endpoint. The inline docstring in `verification_controller.py` is the normative specification.

**Self-verifying receipts**: Consent receipts are JWS documents signed by the CM's own private key. CM publishes its public key at `/.well-known/jwks.json`. Any party can verify a receipt offline without calling CM, reducing CM load for downstream receipt checks.

**Fail-closed defaults**: Both signature validation and consent enforcement default to fail-closed at the registry's Partner API. Disabling either is an explicit operator act (`partnerSignatureValidationEnabled: false`, `consentEnforcementEnabled: false`). The registry rejects partner requests rather than permitting them when enforcement is unavailable.

**Staff-managed approval for assisted consent**: Assisted consent requests (partner staff collect evidence on behalf of a subject in person) go through a staff approval inbox. An approver reviews evidence before activating the consent artefact. This staff approval is managed internally by CM via `staff_consent_controller.py` and `decisions_controller.py`. Whether expansion of a partner's allowed data scopes also routes through [[entity-awe]] is uncertain — a prior `awe_controller.py` integration path is no longer present in the current canonical source set. See [[source-gitbook-consent-management-design-architecture]] for the most current description.

**Partner as policy binding, not identity**: CM stores only `partner_mgmt_id` — a reference to Partner Management — not the partner's keys. Keys are fetched live from Partner Management at decision time, so key rotation takes effect immediately without CM redeployment.

## Related concepts

- [[concept-consent-management]]
- [[concept-openg2p-security]]
- [[concept-approval-workflow]]
