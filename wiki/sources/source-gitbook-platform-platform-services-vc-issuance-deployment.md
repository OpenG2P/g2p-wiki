---
title: VC Issuance — Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-deployment
sources:
  - gitbook/platform/platform-services/vc-issuance/deployment.md
related: []
tags:
  - vc-issuance
  - deployment
  - helm
  - inji-certify
  - inji-verify
  - esignet
  - keycloak
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: b1408affffb84050261d0f767147e208673f4485acd0afb0980cbbd656e80200
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/deployment.md`, covering Helm-based deployment of VC issuance and verification for the OpenG2P Registry Platform.

## Summary

VC issuance and verification are installed exclusively via Helm — either directly or through Rancher — with no manual install path. The deployment resolves to two Helm installs: `commons-services` (which carries `openg2p-inji-certify` and `openg2p-inji-verify` as subcharts) and the registry chart (Farmer Registry, NSR, or a customer registry). The Agent Portal API is the runtime bridge: it resolves the record and pushes claims to Inji Certify, which signs and returns the credential; Certify never reads the registry directly. Two distinct signing keys are used — an Ed25519 key stored encrypted in PostgreSQL and an ES256 P-256 key stored in a `.p12` keystore — and the `.p12`, Certify database, and keystore password form a single backup unit whose loss makes every issued credential permanently unverifiable. Authentication is split: agents authenticate against Keycloak's `agent` realm, while beneficiaries authenticate via eSignet per-issuance. A documented set of Helm install hooks (weighted jobs) wire together the database schema, eSignet OIDC client, Certify credential-type registration, IAM permissions, and a post-install sanity check.

## Key claims

- There are exactly **two Helm installs** required: `commons-services` and the registry chart; both are published from the `verifiable-credentials` repo and share one version line.
- Inji Certify is a **shared, generic signing service** — every module (Registry, PBMS, …) pushes to the same instance and selects its own `credential_configuration_id`; credential types are owned by the consuming module, not by Certify.
- **Two signing keys, stored differently**: Ed25519 (`CERTIFY_VC_SIGN_ED25519`) lives in `certify.key_store` in PostgreSQL (encrypted); ES256/P-256 (`CERTIFY_VC_SIGN_EC_R1`) lives in the `.p12` keystore on a PVC.
- The `.p12` keystore, the Certify database, and the keystore password are **one backup set** — restoring one without the other loses issuer identity.
- `global.vcIssuerDid` must be set identically on both the `commons-services` install and the registry chart (`global.vcIssuer.did`); a mismatch signs credentials under an unresolvable issuer.
- `global.agentPortalHostname` must be set to the same value on both charts; a mismatch breaks sign-out silently (login keeps working) — `commons-services` now rejects install if they diverge.
- The `registrant-auth-bootstrap` job creates both halves of the eSignet `private_key_jwt` keypair and persists the private key in a Secret (`<release>-registrant-auth-client-key`) that is **not** owned by the release, so `helm uninstall` leaves it and the key survives reinstall.
- eSignet caches the client public key in **Redis** (key `clientdetails::<client_id>`), not in memory; restarting eSignet does not clear the cache, so any key rotation requires an explicit Redis `DEL` before authentication recovers.
- With `agentPortalApi.enabled` and `agentPortalApi.vcIssuance.enabled` both false, the chart renders identically to before the VC capability existed; the only always-present addition is an additive issuance event-log migration that stays empty.
- `helm uninstall` intentionally does **not** remove the Certify database/role or the keystore PVC (`helm.sh/resource-policy: keep`); they must be deleted by hand only when retiring the issuer.
- The `verify-service` resolves the issuer's public key at verification time from the credential's `kid` — the issuer public key is **not** a deployment parameter.
- eSignet's discovery advertises `subject_types_supported: ["pairwise"]`; `sub` is a per-client pseudonym, not the national ID — `individual_id` must be requested explicitly via `extra_authorize_params.claims.userinfo.individual_id` or binding checks fail every time.

## Terminology introduced

- **commons-services** — the umbrella Helm chart that brings PostgreSQL, Keycloak, IAM, eSignet, Inji Certify, and Inji Verify together as subcharts.
- **Inji Certify** (`openg2p-inji-certify`) — the signing service that accepts pushed claims from the Agent Portal API and returns signed credentials.
- **Inji Verify** (`openg2p-inji-verify`) / `verify-service` — the service that checks a presented QR credential against the issuer's JWKS.
- **Agent Portal API** — the Registry Platform API layer that resolves records, drives beneficiary authentication, and orchestrates issuance; distinct from the staff portal API.
- **`credential_configuration_id`** — a Certify-side identifier for a credential type; modules register their own via the `agent-vc-register` job.
- **`registrant-auth-bootstrap` job** — install hook that creates the eSignet OIDC client, the registry's provider row, and the `private_key_jwt` keypair.
- **`agent-vc-register` job** — install hook that registers each `vcDefinitions[].certifyConfig` with Certify so it can issue that credential type.
- **`p12.existingSecret`** — parameter to restore a backed-up keystore on redeploy instead of generating a new one.
- **`hook-delete-policy: hook-succeeded`** — Helm annotation that removes a job after it completes; completed jobs will not appear in `kubectl get jobs`.
- **`clientdetails::<client_id>`** — Redis cache key eSignet uses to hold a client's public key; must be explicitly deleted after any key rotation.

## Cross-references

- Inji Certify (OpenG2P component, part of the Inji ecosystem)
- Inji Verify (OpenG2P component)
- eSignet (MOSIP/OpenG2P identity authentication service)
- Keycloak (IAM; `agent` realm is distinct from the staff realm)
- Agent Portal (UI and API for agents — separate from registry staff portal)
- Registry Platform (the foundational platform all registry manifestations build on)
- Farmer Registry, National Social Registry (NSR) — example registry manifestations
- Phase 1 — Paper Credential (related GitBook page referenced for concept detail)
- Signatures, Keys and the QR (related GitBook page referenced for key concept detail)

## Notes for synthesis

- The `.p12` + Certify DB + password as a single backup unit is a non-obvious operational constraint not visible from code alone — worth surfacing prominently in any entity page for Inji Certify.
- The eSignet Redis cache staleness issue (`clientdetails::<client_id>`) is a known sharp edge: a reinstall that silently rotates the key produces `invalid_assertion` with no helpful error message pointing to the cache. This is an important operational hazard for the entity and/or concept pages covering eSignet integration.
- The `individual_id` claim requirement (vs `sub` pseudonym) is a non-obvious eSignet integration constraint; synthesis should flag it in concept or entity pages covering beneficiary authentication.
- The job weight ordering (db-seed → registrant-auth-bootstrap → agent-vc-register → iam-register → sanity) is latent procedural knowledge that entity pages for the Registry Platform should carry, since it is not derivable from any single code file.
- The `global.agentPortalHostname` mismatch causing sign-out-only breakage (not login) is a subtle failure mode worth capturing wherever agent portal deployment is documented.
- Source does not describe how `vcDefinitions[]` are authored or validated — that detail presumably lives in the Phase 1 or related docs.
