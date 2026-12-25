---
title: 'Consent Manager: Deployment'
type: source
slug: source-gitbook-consent-management-deployment-readme
sources:
  - gitbook/consent-management/deployment/README.md
related: []
tags:
  - consent-manager
  - deployment
  - helm
  - docker
  - keycloak
  - kubernetes
  - signing-key
  - partner-management
  - esignet
  - exchange
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 75fb2abff08fcae293505b750f5bc73f25914bfc2017b22d624e1fdf2afdd808
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/consent-management/deployment
---
## Origin

GitBook documentation page at `gitbook/consent-management/deployment/README.md`, part of the OpenG2P Consent Manager deployment guide.

## Summary

This page is the authoritative deployment reference for the OpenG2P Consent Manager. It describes a Docker image built from [`docker/consent-manager-api/Dockerfile`](https://github.com/OpenG2P/consent-manager/blob/develop/docker/consent-manager-api/Dockerfile) and a Helm chart at `deployment/charts/openg2p-consent-manager/` that runs up to three separate API Deployments from the same image (staff, partner, beneficiary audiences), selected by `CONSENT_MANAGER_API_AUDIENCE`. It documents every configurable group: Partner Management caching, PKCS#12 receipt-signing key management, Partner Consent Portal (with optional national-ID login via eSignet), Exchange role configuration for multi-CM deployments, horizontal scalability settings, Keycloak provisioning, database setup via `postgres-init`, and an in-cluster sanity suite that gates every install/upgrade as a Helm hook.

## Key claims

- The chart ships four Docker images: `consent-manager-api`, `consent-manager-ui`, `consent-manager-partner-portal`, and `consent-manager-sanity`, all published to Docker Hub by [`.github/workflows/build-publish.yml`](https://github.com/OpenG2P/consent-manager/blob/develop/.github/workflows/build-publish.yml).
- A single chart runs one Deployment per API audience (staff, partner, beneficiary) using the same image selected by `CONSENT_MANAGER_API_AUDIENCE`; the beneficiary API is off by default (`enabled: false`).
- The partner-api has no login; callers reach it over Istio mTLS in-cluster, and partner-signed consent objects are verified against Partner Management keys with `jti` replay protection; its VirtualService exposes only an allow-listed set of paths externally.
- `migrate` is idempotent (`CREATE TABLE IF NOT EXISTS`), making it safe for multiple replicas to start simultaneously.
- Receipt signing uses a PKCS#12 keystore mounted as a file; the key `kid` is a user-set label (not read from the `.p12`), must change on every key rotation, and defaults to `cm-2025-01`; the demo key ships in the chart and is public — must be replaced for production.
- Three signing key modes exist: `demo` (bundled, testing only), `existing` (pre-created Kubernetes Secret), and `inline` (base64 pasted into Helm values); all three result in the same mounted-file + password-secret pattern.
- Partner policy caching has four TTLs: `ttlSeconds` (60 s normal), `hardTtlSeconds` (21600 s while PM is down), `negativeTtlSeconds` (30 s for 404), `fetchTimeoutSeconds` (3 s); analogous settings exist for partner key caching.
- The HPA is CPU-only at 80%; memory-based autoscaling is deliberately off because a Python process's memory baseline would cause permanent scale-up.
- Expiry is handled by an external CronJob (default every 15 min) so it fires once per tick regardless of replica count; the hot path also lazily expires on read.
- Each pod runs 2 gunicorn workers under a CPU limit of 1; the OAS load test found that 4 workers under 1 CPU capped the partner-api.
- The sanity suite runs automatically as a `post-install,post-upgrade` Helm hook, checks `/ping`, JWKS, OpenAPI, and auth model (no token, no data created), and fails the Helm release on failure; `sanity.enabled: false` is a break-glass for when the sanity image itself cannot start.
- With `keycloak-init.enabled` (default true), the chart provisions a `consent-manager` confidential client, a `consent-manager-ui` public client, and two roles: `CONSENT_MANAGER_ADMIN` and `CONSENT_MANAGER_APPROVER`; these are intentionally separate so approvers and auditors can be different people.
- The Partner Consent Portal (`partnerPortal.enabled: false` by default) requires the partner Keycloak realm, evidence storage (S3), and optionally national-ID login via eSignet.
- Exchange roles (`global.agriStackExchange.role`: `exchange` or `department`) configure multi-CM consent token issuance and verification; the Exchange CM mints short-lived tokens; department CMs accept and optionally status-check them.
- The uninstall script [`deployment/scripts/uninstall-consent-manager.sh`](https://github.com/OpenG2P/consent-manager/blob/develop/deployment/scripts/uninstall-consent-manager.sh) also drops the Postgres database and role, which survive `helm uninstall`; `--dry-run` is recommended first.
- The IAM registration Job (`iamRegister`, on by default) makes the Consent Manager tile appear in the Staff Portal; it is idempotent (updates by name `consent-manager`).

## Terminology introduced

- **API audience** — the value of `CONSENT_MANAGER_API_AUDIENCE` that selects which Deployment a pod serves (`staff`, `partner`, `beneficiary`).
- **consent token / receipt** — a short-lived signed JWT the Exchange CM issues per registry/query; called "receipt" in the API and settings, "consent token" in prose.
- **Partner Consent Portal** — optional web UI for partner employees to collect in-person consent (create request, upload signed form, submit for staff approval).
- **signing key `kid`** — a user-set label configured separately from the `.p12`; stamped into every receipt and the JWKS; must change on key rotation.
- **`demo` / `existing` / `inline`** — the three `consentManagerApi.signingKey.mode` values controlling where the PKCS#12 key material comes from.
- **Exchange role / department role** — the two CM deployment modes in a multi-organisation data-sharing exchange (`global.agriStackExchange.role`).
- **hardTtlSeconds** — the duration Partner Management policy or key data is served from cache while PM is unreachable, before requests fail `policy_unavailable`.
- **`CONSENT_MANAGER_APPROVER`** — Keycloak role for the person who approves or rejects consent requests; the only role that can do so.
- **`CONSENT_MANAGER_ADMIN`** — Keycloak role for automation and audit (Access Log, service accounts); cannot approve consent requests.
- **sanity suite** — in-cluster smoke+contract test image (`consent-manager-sanity`) that runs as a Helm post-install/post-upgrade hook and gates the release.
- **assisted confirmation (scenario 0)** — a consent flow where partner staff take consent with the subject's national-ID login and no separate staff approval, allowed when the partner's PM policy has `allow_assisted_confirmation`.
- **`postgres-checker` init container** — waits for the DB before the app container starts.
- **`postgres-init`** — Helm dependency that creates the per-release database, user, and password Secret.
- **`keycloak-init`** — Helm dependency that provisions Keycloak clients and roles; run again as `partner-keycloak-init` for the partner realm.

## Cross-references

- Partner Management (PM) — provides partner keys and access policies; has its own caching TTL settings that interact with the CM's cache.
- Keycloak — provisioned by `keycloak-init`; used for staff and beneficiary auth; the partner realm is provisioned separately when `partnerPortal.enabled`.
- eSignet — optional national-ID login for the Partner Consent Portal subject; requires eSignet and optionally mock identity system in the namespace.
- Composite — provides consent templates to the Exchange CM via `http://composite-api/composite/v1/internal/consent-templates`; also acts as the token presenter (`agri-composite`).
- OpenAgriStack (OAS) / agrix exchange — the reference deployment using Exchange and department roles.
- Master Data service — provides purpose and subject ID type lists to the Partner Consent Portal.
- Istio — mTLS between in-cluster callers and the partner-api; VirtualService used for external routing.
- commons-services Postgres — shared PostgreSQL instance; `postgres-init` creates the per-release DB and user.
- commons-services S3 (garage) — default evidence storage for uploaded consent forms.
- Staff Portal — the tile registration via `iamRegister` Job makes the CM appear there.

## Notes for synthesis

- The beneficiary API (`bene-api`) is documented but off by default; its purpose (direct subject-facing `/my/*` endpoints) is mentioned but not elaborated — synthesis should flag this as a potentially under-documented feature.
- The document is very detailed on Rancher UI field names alongside Helm values — this dual labelling is intentional for operators who never touch YAML; the entity page should note this operator-first pattern.
- The claim that the Helm hook "fails the release" but does not roll back (because the hook fires post-upgrade) is an important operational caveat worth surfacing in an entity or playbook page.
- Partner key caching settings have no chart value of their own and must be set via `consentManagerApi.envVars` in Edit YAML — this is an asymmetry worth flagging.
- The `extraApis[]` merge pattern (each extra API states only its differences over `consentManagerApi`) is a non-obvious chart design choice relevant to anyone customising the deployment.
- The eSignet client registration is done by writing directly to the `esignet.client_detail` database table, not via an API (noted as "eSignet's client API needs a scope an install cannot obtain") — this is a noteworthy integration constraint.
- The document cross-references several sub-pages (design/partner-management-integration.md, design/consent-collection.md, design/exchange-consent-tokens.md, open-agri-stack/*) that contain additional detail; synthesis should ensure those are also ingested.

## Links in the source

- [backend/.env.example](https://github.com/OpenG2P/consent-manager/blob/develop/backend/.env.example)
- [files/cm_signing_demo.p12](https://github.com/OpenG2P/consent-manager/blob/develop/deployment/charts/openg2p-consent-manager/files/cm_signing_demo.p12)
- [deployment/scripts/setup-partner-realm.sh](https://github.com/OpenG2P/consent-manager/blob/develop/deployment/scripts/setup-partner-realm.sh)
