---
title: Consent Manager — Deployment
type: source
slug: source-gitbook-consent-management-deployment-readme
sources:
  - gitbook/consent-management/deployment/README.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-partner-management
  - entity-postgres-init
tags:
  - consent-management
  - deployment
  - helm
  - docker
  - keycloak
  - kubernetes
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 4d02bc2c0862707bcedf46762433f15a0ffd4681538d1621547f5bc923c317be
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/deployment'
---
## Origin

GitBook page at `consent-management/deployment/README.md` in the OpenG2P documentation repo.

## Summary

The Consent Manager ships as a single Docker image (`openg2p/openg2p-consent-manager`) and a Helm chart that runs one Deployment per API audience (staff, partner, beneficiary) from the same image, differentiated by the `CONSENT_MANAGER_API_AUDIENCE` env var. The chart depends on `postgres-init` and `keycloak-init` for shared-infrastructure provisioning. Receipt signing uses a PKCS#12 key mounted as a Kubernetes Secret volume; a bundled demo key is on by default and must be replaced for production. The service is stateless and designed for horizontal scale-out: expiry runs in a CronJob (not in-process), partner keys and policies are cached per pod, and `/validate` is idempotent. Every install/upgrade automatically runs a gated sanity suite (smoke + contract + optional full e2e) as a Helm post-install/post-upgrade Job.

## Key claims

- The Docker image startup sequence is: `migrate` (idempotent `CREATE TABLE IF NOT EXISTS`), then gunicorn + uvicorn workers — concurrent replica starts are safe.
- One Helm chart, one image; separate Deployments per audience: `<release>-api` (staff, Keycloak-auth), `<release>-partner-api` (partner, no Keycloak — trust via partner-signed consent object verified against Partner Management keys; transport is Istio mTLS), `<release>-bene-api` (beneficiary, scaffolded, `enabled: false` by default).
- Only the partner-api Deployment mounts the `.p12` signing key; `/.well-known/jwks.json` (public half only) is served from this audience.
- The HPA is opt-in (off by default), CPU-only at 80% target (1–10 replicas); memory-based autoscaling is deliberately excluded because a Python process baseline would cause it to scale up and never down.
- A CronJob runs `python -m openg2p_consent_manager.expire` on a schedule (default every 15 min); expiry does not run in-process.
- The signing key `kid` is a label configured separately (`global.consentSigningKid`, default `cm-2025-01`), not read from the `.p12`. Changing `kid` on every rotation lets old and new keys coexist in the JWKS.
- Three signing key source modes: `demo` (bundled, public, testing only), `existing` (reference a pre-created Secret), `inline` (base64 + password pasted into the form; chart creates the Secret). There is no on/off toggle for signing — receipts are always signed.
- The advanced flag `signingKey.enabled: false` falls back to an ephemeral per-pod key; it is not exposed in Rancher and exists only for throwaway local pods.
- `keycloak-init` provisions a confidential client `consent-manager` (service account enabled), the `CONSENT_MANAGER_ADMIN` client role, and role mappings for the `admin` user and the service account. The CM itself validates tokens via JWKS only; it never uses the client secret.
- Sanity gates the deploy: the Job is a Helm `post-install,post-upgrade` hook; a failing Job fails the Helm release. It does not revert the rollout — `helm upgrade --atomic` is required for auto-rollback, and Rancher does not do that by default.
- Sanity has two levels: smoke + contract (creates no data, always runs when sanity is enabled) and full e2e (opt-in default-on; requires Keycloak and Partner Management reachable at deploy time; should be turned off in production to avoid test data).
- The full e2e uses a bundled TEST key (public half seeded into Partner Management) to sign consent objects; it verifies the CM receipt against the live partner-api JWKS — it never needs the CM's own private key.
- The uninstall script `deployment/scripts/uninstall-consent-manager.sh` also drops the per-release Postgres database and role, which survive `helm uninstall`.
- Chart is published to `openg2p/openg2p-helm` via `.github/workflows/helm-publish.yml` and surfaces in the Rancher catalog via the `openg2p.org/add-to-rancher` annotation plus `questions.yaml` / `app-readme.md`.

## Terminology introduced

- `CONSENT_MANAGER_API_AUDIENCE` — env var that selects which API audience a pod serves (staff / partner / beneficiary).
- `consentManagerApi.signingKey.mode` — Helm value selecting the signing key source: `demo`, `existing`, or `inline`.
- `global.consentSigningKid` — Helm value / env var `CONSENT_MANAGER_CM_SIGNING_KID` setting the key ID stamped into JWKS and receipts; default `cm-2025-01`.
- `postgres-checker` — init container in each Deployment that waits for the DB to be ready before starting the app.
- `pm-seed` — a Job run by the full e2e to ensure a persistent test partner + key exist in Partner Management.
- `sanity.enabled` — Helm/Rancher flag controlling whether the sanity Job is created (gates the deploy when on).
- `sanity.runE2e` — Helm/Rancher flag controlling whether the full e2e level runs (default on; turn off for production).
- `sanity.failOnError` — advanced values-only flag (not in Rancher form) that makes the Job exit 0 on failure, converting the gate to report-only.

## Cross-references

- Partner Management — referenced as the system holding partner keys and as the dependency for the full e2e (partner registration, key seeding).
- Keycloak — IAM provider; `keycloak-init` provisions the client and roles; staff-api validates tokens via JWKS.
- Istio — transport-layer mTLS between registry/PEP and the partner-api.
- OpenG2P Helm repo (`openg2p/openg2p-helm`) — central chart repository and Rancher catalog source.
- g2p-bridge — cited as the sibling service whose Helm conventions (chart structure, uninstall script pattern) the Consent Manager mirrors.
- Commons PostgreSQL — the shared Postgres instance the chart targets; `postgres-init` creates a per-release DB/user.
- Rancher — referenced as the primary operator UI for installs, upgrades, and sanity-result inspection.

## Notes for synthesis

- The beneficiary API (`<release>-bene-api`) is described as "scaffolded, `enabled: false`" — it exists in the chart but is not production-ready. Entity synthesis should flag this as an incomplete surface.
- The source is explicit that the demo signing key is public and must be replaced for production, but gives no guidance on how the `.p12` itself should be generated — that gap may need a cross-reference to PKI tooling documentation.
- "Hot-path cache" for partner keys and policies is mentioned as per-pod with a short TTL, but the TTL value is not stated — an open question for the entity page.
- The `extraApis[]` merge-over-`consentManagerApi` pattern is described in prose but the exact Helm values structure is not shown; entity synthesis should point at the chart `values.yaml` rather than attempt to reproduce it.
