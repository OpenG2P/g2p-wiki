---
title: Consent Manager Deployment Guide
type: source
slug: source-gitbook-consent-management-deployment-readme
sources:
  - gitbook/consent-management/deployment/README.md
related: []
tags:
  - consent-manager
  - deployment
  - helm
  - kubernetes
  - keycloak
  - docker
  - signing-key
  - partner-portal
  - esignet
  - exchange
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 1768a7af4bee628ef5d52a2c65b6d96b9f76776c582f0b442c6468448720ab6e
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/deployment'
---
## Origin

GitBook page at `gitbook/consent-management/deployment/README.md` — the official Consent Manager deployment reference, covering Docker images, Helm chart structure, all configuration values, Keycloak provisioning, signing key management, optional features (Partner Consent Portal, national-ID login, Exchange roles), horizontal scaling, and the in-cluster sanity suite.

## Summary

The Consent Manager ships as four Docker images (`api`, `ui`, `partner-portal`, `sanity`) and a single Helm chart that runs one Deployment per API audience (staff, partner, beneficiary) from the same image, selected by the `CONSENT_MANAGER_API_AUDIENCE` env var. The chart wires up Postgres initialisation and Keycloak provisioning as sub-chart dependencies and exposes all configuration as `CONSENT_MANAGER_*` env vars. Receipt signing uses a PKCS#12 keystore mounted as a file into the partner-api pod; a demo key ships with the chart for testing but must be replaced for production. Three optional feature clusters — the Partner Consent Portal (in-person consent collection), national-ID authentication via eSignet, and Exchange consent tokens — are each off by default and enabled through chart values. The in-cluster sanity suite runs automatically as a Helm post-install/post-upgrade hook and gates the release on success.

## Key claims

- One Helm chart runs three distinct Deployments (`api` = staff, `partner-api` = partner, `bene-api` = beneficiary); `bene-api` is off by default.
- The partner-api has **no authentication at its HTTP layer**; callers reach it in-cluster over Istio mTLS, and partner-signed consent objects are verified cryptographically against Partner Management keys with `jti` replay protection.
- `migrate` (`CREATE TABLE IF NOT EXISTS`) is idempotent, so multiple replicas starting simultaneously are safe.
- The `.p12` signing key is mounted as a file (Secret-as-volume); the keystore password is injected as an env var from a separate Secret key — file-mount + password-secret is the stated pattern.
- The `kid` is configured separately from the `.p12` and must be changed on every key rotation so old and new public keys can coexist in the JWKS.
- A demo key is bundled (`consentManagerApi.signingKey.mode: demo`) and is intentionally public — receipts it signs can be forged; it must be replaced before production.
- Three signing-key supply modes exist: `demo` (bundled), `existing` (pre-created Secret), `inline` (base64 pasted into the form); all produce the same mounted-file + password-secret the pod consumes.
- `expireReceiptStatus` on the partner-api's VirtualService defaults to `false`; enabling it exposes only `GET /consent/v1/receipts/{jti}/status`, not the receipts themselves.
- Partner policy cache has a **hard TTL** (default 6 hours): while Partner Management is unreachable, the last cached policy is used up to that limit, then requests are denied `policy_unavailable`.
- The HPA targets **CPU only at 80%**; memory-based autoscaling is deliberately excluded because a Python process's memory baseline would cause it to scale up and never scale back down.
- Each pod runs 2 gunicorn workers under a CPU limit of 1; raising workers without raising the CPU limit only causes throttling.
- The external CronJob for expiry fires once per tick regardless of replica count, preventing duplicate expiry runs.
- The sanity suite checks `/ping`, the JWKS endpoint, the OpenAPI spec, and that `/validate` requires no token while admin staff-api endpoints reject unauthenticated calls — it creates no data.
- A failing sanity Job **fails the Helm release** (Rancher shows the app in error state) but does not roll back; `--atomic` on `helm upgrade` is required for automatic rollback, which Rancher does not do by default.
- `sanity.enabled: false` is a break-glass for when the sanity image itself cannot start, not a routine toggle.
- The uninstall script (`deployment/scripts/uninstall-consent-manager.sh`) drops the Postgres database and role, which survive `helm uninstall`; `--dry-run` is recommended before execution.
- Exchange consent tokens are called "receipts" in the API and settings; two roles exist — `exchange` (issues tokens) and `department` (accepts tokens from a trusted exchange CM).
- With the `exchange` role, the Partner Consent Portal and national-ID login are automatically enabled and required subject identifiers default to `FARMER_ID`.
- Keycloak provisioning creates two client roles: `CONSENT_MANAGER_ADMIN` (audit/automation; cannot approve consents) and `CONSENT_MANAGER_APPROVER` (approves/rejects/revokes; cannot access the Access Log). One person may hold both.
- eSignet client registration is performed by writing directly to `esignet.client_detail` because eSignet's client API requires a scope unavailable at install time.

## Terminology introduced

- **API audience** — the value of `CONSENT_MANAGER_API_AUDIENCE` that selects which Deployment persona a pod runs (staff / partner / beneficiary).
- **Receipt** — the Consent Manager's term for a consent token issued by the exchange CM to a department CM; called "receipt" in the API and settings.
- **`kid`** — the signing key identifier stamped into the JWKS and every receipt; configured separately from the `.p12` file; must change on key rotation.
- **Demo key** — the PKCS#12 keystore bundled in the chart for out-of-the-box testing; its key material is public and must be replaced for production.
- **Partner Policy Cache TTL / Hard TTL** — `ttlSeconds` (normal reuse window) vs `hardTtlSeconds` (maximum reuse while Partner Management is down).
- **Assisted confirmation (consent scenario 0)** — a consent collected in person with the subject's national-ID login and uploaded signed form, with no staff approval step; allowed when the partner's PM policy sets `allow_assisted_confirmation`.
- **Exchange role** / **Department role** — the two modes of the `global.agriStackExchange.role` setting; `exchange` issues consent tokens, `department` accepts and validates them.
- **`exposeReceiptStatus`** (`partnerApi.exposeReceiptStatus`) — the chart value that opens the receipt-status endpoint on the partner-api's VirtualService, required when a department CM uses `receiptStatusCheck: always`.
- **`sanity.failOnError`** — an advanced values-only flag that makes the sanity Job exit 0 on failure (report-only); not exposed in Rancher because sanity is meant to gate.
- **`postgres-checker` init container** — a container that blocks the app container from starting until the Postgres database is reachable.

## Cross-references

- Consent Manager (the service being deployed)
- Partner Management (PM) — provides partner keys and policies; queried by the consent-manager at validate time
- Keycloak — identity provider provisioned by `keycloak-init` sub-chart; validates staff and beneficiary tokens
- eSignet — optional national-ID authentication provider for the Partner Consent Portal's subject-auth flow
- Istio — service mesh providing mTLS for in-cluster calls to the partner-api
- OpenG2P Helm repository (`openg2p/openg2p-helm`) — where the chart is published
- Rancher — the UI through which most chart configuration is exposed
- Master Data service — provides purpose and subject-ID-type lists to the Partner Consent Portal
- OpenAgriStack (OAS) — a deployment context referenced for Exchange and department setup examples; `FARMER_ID` as required subject identifier
- g2p-bridge — referenced as the convention the Consent Manager follows
- Commons PostgreSQL — the shared database the chart targets
- Commons S3 (garage) — object storage for consent evidence uploads

## Notes for synthesis

- The source states that the beneficiary API (`bene-api`) is off (`enabled: false`) with no explanation of its intended scope beyond the note that `/my/*` and origination endpoints are gated behind it. The entity page for the Consent Manager should flag this as an incomplete feature.
- Two distinct expiry mechanisms exist (the external CronJob and a lazy-expire-on-read in the hot path); the interaction between them (double-expiry safety, ordering guarantees) is not explained in this source.
- The source says `consentManagerApi.workers` defaults to `2` but notes "the image's own default is 4" — there is a discrepancy between the chart default and the image default; synthesis passes should note this if the entity page documents the worker count.
- `sanity.runE2e` (the older optional E2E tier) is mentioned only as a migration note for versions `≤ 0.0.0-develop.103`; it appears to be removed or deprecated in current versions.
- The `consentReceiptWithdrawalMethod` value contains a `{consent_id}` placeholder with a Unicode non-breaking space before `consent_id` in the source — this may be a GitBook artefact; the actual env var uses `{consent_id}` as a standard Python format placeholder.
