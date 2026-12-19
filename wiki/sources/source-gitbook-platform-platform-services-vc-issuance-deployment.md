---
title: VC Issuance Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-deployment
sources:
  - gitbook/platform/platform-services/vc-issuance/deployment.md
related: []
tags:
  - vc-issuance
  - helm
  - deployment
  - inji-certify
  - inji-verify
  - esignet
  - keycloak
  - agent-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9d61c1bea1f1ddf9216d4f151b163164a023c6ae85046a9be83a3490225f00f0
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/deployment
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/vc-issuance/deployment.md`, covering Helm-based deployment of VC issuance and verification for the OpenG2P Registry Platform.

## Summary

VC issuance and verification are deployed entirely via Helm, using two chart installs: `commons-services` (which bundles Inji Certify and Inji Verify as subcharts) and the registry chart (Farmer Registry, NSR, etc.). The Agent Portal API, not Certify, resolves registry records and pushes claims; Certify only signs and returns the credential. Two distinct signing keys exist — an Ed25519 key for the JSON-LD credential stored encrypted in PostgreSQL, and an ES256 key for the printed QR stored in a `.p12` keystore — and both must be backed up together as a single set. Beneficiary authentication flows through eSignet while agent login flows through Keycloak's `agent` realm, making them independent authentication paths. A suite of ordered Helm hook Jobs handles database initialisation, IAM registration, eSignet OIDC client bootstrap, Certify credential type registration, and sanity checks; job weights encode the sequencing constraints. A known operational hazard exists: eSignet caches its client public key in Redis, so any key rotation (including those caused by reinstalls) requires explicit Redis cache deletion to restore authentication.

## Key claims

- All installation is via Helm; there is no manual install path.
- Commons Base must be installed before Commons Services; Commons Services brings Inji Certify and Inji Verify as subcharts (`openg2p-inji-certify.enabled`, `openg2p-inji-verify.enabled`, both defaulting on).
- The Agent Portal API pushes claims to Certify; Certify never reads the registry directly.
- Two signing keys are used: Ed25519 (`CERTIFY_VC_SIGN_ED25519`) for the JSON-LD credential, stored encrypted in `certify.key_store` in PostgreSQL; ES256 (`CERTIFY_VC_SIGN_EC_R1`) for the printed QR, stored in the `.p12` keystore. The master key decrypting the database row is inside the `.p12`, so both must be restored together.
- `/.well-known/jwks.json` carries all keys including the ES256 QR key; `/.well-known/did.json` carries only the Ed25519 key. The JWKS is the trust anchor for paper verification.
- Certify is a shared signing service; every module pushes to the same instance and selects its own `credential_configuration_id`. Credential types are owned by the consuming module.
- `global.vcIssuer.did` on the registry must equal Certify's `vcIssuerDid`; both default to `did:web:<certifyHostname>`. A mismatch causes credentials signed under an unresolvable issuer; a blank value causes the registry install to fail.
- `global.agentPortalHostname` must be set to the same value on both the registry and commons-services installs; a mismatch breaks sign-out but not login.
- Inji Verify is stateless by default (`verifyService.stateless: true`); it resolves the issuer's public key at verification time from the credential's `kid`, not from a configured parameter.
- The bootstrap Job (`registrant-auth-bootstrap`) creates the eSignet OIDC client, the register's provider row, and the client keypair on first install, and restores the keypair from a Secret on subsequent installs rather than rotating it. The Secret is not owned by the Helm release and survives `helm uninstall`.
- eSignet caches `clientdetails::<client_id>` in Redis (not memory). Restarting eSignet does not clear this cache. Any key rotation requires deleting this Redis key explicitly.
- The `agent-vc-register` Job registers `vcDefinitions[].certifyConfig` with Certify on each install/upgrade; Certify cannot issue a type it has not been told about.
- Job weight order encodes sequencing: `iam-register` (w=15, before db-seed) → `db-seed` (w=10) → `registrant-auth-bootstrap` (w=15) → `agent-vc-register` (w=16) → `sanity` (w=25). The source lists `iam-register` before `db-seed` because the seed calls the staff API which must be authorised through IAM.
- Completed jobs with `hook-delete-policy: hook-succeeded` remove themselves; use `helm get hooks <release>` to see them.
- Certify's schema is applied by an init container (`certify-db-init`), not a Job; it seeds no `credential_config`.
- The Certify keystore PVC carries `helm.sh/resource-policy: keep`; `helm uninstall` leaves both it and the Certify database intact by design, as they represent the issuer identity.
- eSignet must be configured to release `individual_id` in its userinfo claims; without it, the binding check compares a pairwise `sub` pseudonym against `foundational_id` and fails every time.
- The registrant-auth session store must be Redis-backed and shared between the agent portal and staff API services; the default in-process store breaks the callback flow across workers.

## Terminology introduced

- **Agent Portal API** — the Registry Platform service that resolves registry records and pushes claims to Certify for signing; distinct from the staff portal.
- **Inji Certify** — the generic signing service that issues and signs credentials; a subchart of commons-services.
- **Inji Verify / verify-service** — the verification service that checks presented QR codes; a subchart of commons-services, stateless by default.
- **`credential_configuration_id`** — the identifier a consuming module uses to select its credential type within the shared Certify instance.
- **`registrant-auth-bootstrap`** — the Helm hook Job that creates the eSignet OIDC client, provider row, and client keypair for beneficiary authentication.
- **`agent-vc-register`** — the Helm hook Job that registers credential type definitions with Certify.
- **`agent` realm** — the Keycloak realm agents (not registry staff) log in to; created by Commons Services' `keycloak-init` job.
- **`private_key_jwt`** — the client authentication method the registry uses with eSignet; the registry signs token-exchange requests with a private key whose public half eSignet stores.
- **`clientdetails::<client_id>`** — the Redis key eSignet uses to cache the client's public key; must be deleted manually after any key rotation.
- **`p12.backupToSecret`** — Certify chart parameter that copies the keystore into a Kubernetes Secret so namespace backups capture it.
- **`vcIssuerDid`** — the issuer DID stamped on every credential; derived from `certifyHostname` as `did:web:<certifyHostname>` and must match across Certify and all registry installs.

## Cross-references

- Inji Certify (commons-services subchart)
- Inji Verify (commons-services subchart)
- eSignet (national-ID authentication layer for beneficiaries)
- Keycloak (agent realm for operator authentication)
- Registry Platform / Agent Portal API
- Farmer Registry
- National Social Registry (NSR)
- Commons Base (PostgreSQL, Keycloak)
- Commons Services chart
- Wallet Handover feature (wallet issuance endpoint, referenced but not covered here)
- MOSIP / mock identity system (eSignet backend for testing)

## Notes for synthesis

- The job weight numbers cited in the source for `iam-register` (w=15) and `db-seed` (w=10) appear inverted relative to the stated ordering rule ("iam-register runs before db-seed"); synthesisers should verify against the actual chart values rather than trusting the prose description alone.
- The source is authoritative on the Redis cache hazard for eSignet key rotation — this is a non-obvious operational failure mode worth surfacing prominently in any entity page for eSignet or the VC issuance flow.
- The backup set constraint (`.p12` + Certify DB + keystore password as one indivisible unit) is a key operational fact not obvious from the architecture; it should be captured in any entity page for Inji Certify or the VC issuance subsystem.
- The source references `phase-1-paper-credential.md`, `signatures-keys-and-the-qr.md`, and `wallet-handover.md` as companion pages; those should be ingested to complete the VC issuance picture.
