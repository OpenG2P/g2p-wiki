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
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/awe_controller.py
  - raw/repos/farmer-registry/README.md
related:
  - entity-consent-manager
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-awe
  - concept-partner-signing
  - concept-openg2p-modules
  - concept-openg2p-security
tags:
  - consent
  - pdp
  - pep
  - data-sharing
  - gdpr
  - jws
  - privacy
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/awe_controller.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
---
## Definition

OpenG2P enforces data-sharing consent through a Policy Decision Point / Policy Enforcement Point (PDP/PEP) split. The Consent Manager ([[entity-consent-manager]]) is the PDP: it is the single authority on whether a given data-sharing request is authorised. Registries (e.g., Farmer Registry, Social Registry) are PEPs: they hold the data but never interpret consent themselves. When an external partner makes a registry query, the registry forwards the partner-embedded consent object to the CM's `/validate` endpoint and releases data only if CM returns `allow`. No data leaves a registry without a positive CM decision. This architecture means a Keycloak outage cannot block registry lookups — the PDP path is secured at the transport layer (Istio mTLS) and via cryptographic partner signatures, not Keycloak tokens.

## Where it appears

- **[[entity-consent-manager]]** — the PDP service; owns consent artefacts, receipts, partner policy bindings, and the decision log.
- **[[entity-farmer-registry]]** — PEP for farmer data; the Partner API is consent-enforcement-enabled by default (`global.consentEnforcementEnabled`). Partner requests must carry a valid signed consent object or be rejected.
- **[[entity-national-social-registry]]** — same PEP pattern; consent enforcement is wired at deploy time.
- **[[source-gitbook-consent-management-design-architecture]]** — architecture overview of the PDP/PEP split.
- **[[source-gitbook-consent-management-design-verification-and-enforcement]]** — primary consent enforcement flow detail.
- **[[source-gitbook-consent-management-design-registry-integration]]** — the PEP integration point (DCI search API with embedded consent object).
- **[[source-gitbook-consent-management-partner-integration-guide]]** — partner-side integration lifecycle.

## Variants and decisions

**Partner-signed JWS, not user-delegated tokens**: A partner signs the consent object using its own private key. The CM verifies the signature against public keys retrieved from Partner Management. This is machine-to-machine trust — no user session token is involved in the PDP hot path. See [[concept-partner-signing]].

**Self-verifying receipts**: Consent receipts are JWS documents signed by the CM's own private key. CM publishes its public key at `/.well-known/jwks.json`. Any party can verify a receipt offline without calling CM. This enables disconnected verification and reduces CM load for receipt checks.

**Fail-closed defaults**: Both signature validation and consent enforcement default to fail-closed at the registry's Partner API. Disabling either is an explicit operator act (`global.partnerSignatureValidationEnabled: false`, `global.consentEnforcementEnabled: false`). The registry rejects partner requests rather than permitting them when enforcement is unavailable.

**AWE-gated policy widening**: Any expansion of a partner's allowed data scopes requires human approval via [[entity-awe]]. The pending policy version is stored but not activated; the prior version remains in force during review. An admin cannot unilaterally expand partner scope. See [[source-gitbook-consent-management-design-approval-workflow-integration]].

**Partner as policy binding, not identity**: CM stores only `partner_mgmt_id` — a reference to the Partner Management service — not the partner's identity or keys. Keys are fetched from Partner Management at verify-time. This keeps CM's data model minimal and avoids key-rotation logic duplication. The tradeoff: every validate call has a runtime dependency on Partner Management.

**GDPR data-subject rights (secondary flow)**: The CM exposes a `my/` subject API allowing authenticated individuals to view their own consent artefacts, receipts, and revoke active consents. This implements GDPR rights of access, right to be informed, and right to withdraw without the subject needing to contact the data controller directly. See [[source-gitbook-consent-management-api-subject-api]].

## Related concepts

- [[concept-partner-signing]]
- [[concept-approval-workflow]]
- [[concept-openg2p-security]]
- [[entity-consent-manager]]
