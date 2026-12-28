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
updated: 2026-12-28T00:00:00.000Z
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
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P enforces data-sharing consent through a Policy Decision Point / Policy Enforcement Point (PDP/PEP) split. The Consent Manager ([[entity-consent-manager]]) is the PDP: it is the single authority on whether a given data-sharing request is authorised. Registries (e.g., [[entity-farmer-registry]]) are PEPs: they hold the data but never interpret consent themselves. When an external partner makes a registry query, the registry forwards the partner-embedded consent object to the CM's `/validate` endpoint and releases data only if CM returns `allow`. No data leaves a registry without a positive CM decision. The PDP hot path is deliberately Keycloak-free — trust comes from the partner-signed JWS and mTLS at the network layer, not from token introspection, so a Keycloak outage cannot block registry lookups.

## Where it appears

- **[[entity-consent-manager]]** — the PDP service. Owns consent artefacts, receipts, partner policy bindings, and the decisions audit log. Five consent validation modes in `POST /consent/v1/validate`. JWKS endpoint at `/.well-known/jwks.json` for offline receipt verification. The normative enforcement spec is the inline docstring in `verification_controller.py`; the full route list is in [`controllers/__init__.py`](https://github.com/OpenG2P/consent-manager/blob/develop/backend/src/openg2p_consent_manager/controllers/__init__.py). See [[source-gitbook-consent-management-design-architecture]], [[source-gitbook-consent-management-design-verification-and-enforcement]], and [[source-gitbook-consent-management-api-verification-api]].

- **[[entity-farmer-registry]]** — PEP for farmer data. `consentEnforcementEnabled` controls whether the PEP calls CM; `partnerSignatureValidationEnabled` controls whether the partner's JWS is verified against Partner Management. Both default fail-closed. `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE` configures the subject ID type mapping. See [[source-gitbook-consent-management-design-registry-integration]] for the full PEP integration pattern.

- **[[source-gitbook-consent-management-design-architecture]]** — PDP/PEP model overview; one CM per environment shared across registries.
- **[[source-gitbook-consent-management-design-verification-and-enforcement]]** — primary enforcement flow: partner-signed JWS → PEP → CM validate → allow/deny.
- **[[source-gitbook-consent-management-api-verification-api]]** — the Keycloak-free PDP hot path; multiple validation modes documented.
- **[[source-gitbook-consent-management-design-registry-integration]]** — the PEP integration point: DCI search endpoint carrying the embedded consent object.

## Variants and decisions

**Partner-signed JWS, not user-delegated tokens.** A partner signs the consent object using its own private key; the CM verifies the signature against public keys retrieved live from Partner Management. This is machine-to-machine trust — no user session token is involved in the PDP hot path. A Keycloak outage therefore cannot block registry data lookups.

**Five `/validate` modes.** The endpoint handles five distinct consent presentation modes:
1. **Partner-signed JWS** — the standard path: partner embeds a JWS in the registry call; registry forwards it to CM.
2. **Stored-consent artefact lookup by ID** — partner presents a consent artefact ID; CM fetches it from its store.
3. **Subject-based lookup** — CM looks up all active consents for the subject from the given partner.
4. **Agri Stack exchange/token mode** — the CM issues short-lived consent tokens; registries verify them without calling CM again, reducing CM load in multi-registry Exchange architectures.
5. **Caller-terms mode** — the calling composite sets the purpose and scope ceiling rather than reading a Partner Management policy; used by composite deployments where the aggregator, not individual partners, owns the policy context.

This flexibility accommodates bilateral registry queries, multi-registry Exchange architectures, and composite deployments through one endpoint.

**Self-verifying receipts.** Consent receipts are JWS documents signed by the CM's own private key. The CM publishes its public key at `/.well-known/jwks.json`. Any party can verify a receipt offline without calling CM, reducing CM load for downstream receipt checks.

**Fail-closed defaults.** Both `partnerSignatureValidationEnabled` and `consentEnforcementEnabled` default to `true` on all registries that implement the PEP integration. If either the CM is unreachable or the validation fails, the registry returns a denial rather than allowing data to escape. The agents-registry is the documented exception: consent enforcement is intentionally off because agents are institutional records rather than personal data, but partner signature validation remains active so inbound data sources are authenticated.

**mTLS at the network layer for the PDP hot path.** The registry-to-CM path is secured at the Istio layer (mTLS / network policy) rather than by Keycloak token inspection. No `Authorization` header is required on `/validate` calls from registries. This design ensures the PDP hot path adds no identity-provider dependency — the trust model is established by network topology, not by token issuance.

**Scope intersection at decision time.** The CM does not store the partner's allowable scope in the ConsentArtefact itself. At every `/validate` call, it reads the partner's current policy from Partner Management and intersects it with the requested scope. This means scope reductions in Partner Management take effect immediately on the next request, without invalidating existing ConsentArtefacts.

## Related concepts

- [[concept-consent-data-sharing]] — the broader governance model: origination paths, registry PEP postures, GDPR data-subject rights, OpenAgriStack exchange mode
- [[concept-openg2p-security]] — cryptographic foundations: JWS signing, PKCS#12 keystores, JWKS publication, mTLS
- [[concept-openg2p-modules]] — the platform modules that implement the PEP role
